using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Mue2MueDee.Application.Common.Interfaces;
using Mue2MueDee.Application.DTOs;
using Mue2MueDee.Domain.Entities;
using Mue2MueDee.Domain.Enums;

namespace Mue2MueDee.Application.Services;

public interface ICatalogService
{
    Task<PublicStoreInfoDto> GetStoreInfoByCodeAsync(string storeCode, CancellationToken ct = default);
    Task<PublicCatalogResponse> GetCatalogByStoreCodeAsync(string storeCode, CatalogQueryParameters parameters, CancellationToken ct = default);
    Task<PublicCatalogItemDto> GetCatalogItemDetailAsync(string storeCode, Guid itemId, CancellationToken ct = default);
    Task<TrackStorefrontVisitResult> TrackVisitAsync(
        string storeCode,
        TrackStorefrontVisitRequest request,
        string? clientIp,
        string? userAgent,
        string? requestHost,
        CancellationToken ct = default);
}

public class CatalogService : ICatalogService
{
    private static readonly TimeSpan BusinessOffset = TimeSpan.FromHours(7);
    private static readonly string[] BotUserAgentTokens =
    [
        "bot", "crawler", "spider", "headless", "lighthouse", "slurp",
        "bingpreview", "facebookexternalhit", "curl/", "wget/", "python-requests", "uptime"
    ];

    private readonly IApplicationDbContext _context;
    private readonly TimeProvider _timeProvider;

    public CatalogService(IApplicationDbContext context, TimeProvider? timeProvider = null)
    {
        _context = context;
        _timeProvider = timeProvider ?? TimeProvider.System;
    }

    public async Task<PublicStoreInfoDto> GetStoreInfoByCodeAsync(string storeCode, CancellationToken ct = default)
    {
        var normalizedCode = storeCode.Trim().ToUpper();

        var store = await _context.Stores
            .AsNoTracking()
            .Include(s => s.UserStores)
                .ThenInclude(us => us.User)
            .FirstOrDefaultAsync(s => s.Code.ToUpper() == normalizedCode && s.IsActive, ct);

        if (store == null)
        {
            throw new KeyNotFoundException($"ไม่พบร้านค้ารหัส '{storeCode}' หรือร้านค้านี้ยังไม่เปิดให้บริการ");
        }

        return MapStoreToPublicDto(store);
    }

    public async Task<PublicCatalogResponse> GetCatalogByStoreCodeAsync(string storeCode, CatalogQueryParameters parameters, CancellationToken ct = default)
    {
        var normalizedCode = storeCode.Trim().ToUpper();

        var store = await _context.Stores
            .AsNoTracking()
            .Include(s => s.UserStores)
                .ThenInclude(us => us.User)
            .FirstOrDefaultAsync(s => s.Code.ToUpper() == normalizedCode && s.IsActive, ct);

        if (store == null)
        {
            throw new KeyNotFoundException($"ไม่พบร้านค้ารหัส '{storeCode}' หรือร้านค้านี้ยังไม่เปิดให้บริการ");
        }

        var storeDto = MapStoreToPublicDto(store);

        // Base query for available inventory items in this store (ignoring global tenant filter so anyone can browse public catalog)
        var query = _context.InventoryItems
            .IgnoreQueryFilters()
            .AsNoTracking()
            .Include(i => i.Product)
                .ThenInclude(p => p.Brand)
            .Include(i => i.Product)
                .ThenInclude(p => p.Category)
            .Include(i => i.ConditionGrade)
            .Where(i => !i.IsDeleted && i.StoreId == store.Id && i.Status == InventoryStatus.Available);

        // Fetch filter metadata before applying individual filters (so customer sees available brands/categories)
        var allAvailableItems = await query.Select(i => new
        {
            BrandId = i.Product.BrandId,
            BrandName = i.Product.Brand.Name,
            CategoryId = i.Product.CategoryId,
            CategoryName = i.Product.Category.Name,
            GradeId = i.ConditionGradeId,
            GradeCode = i.ConditionGrade.GradeCode,
            GradeName = i.ConditionGrade.GradeName
        }).ToListAsync(ct);

        var filterMeta = new PublicCatalogFilterMetaDto(
            Brands: allAvailableItems
                .Select(x => new CatalogFilterOptionDto(x.BrandId, x.BrandName))
                .DistinctBy(x => x.Id)
                .OrderBy(x => x.Name)
                .ToList(),
            Categories: allAvailableItems
                .Select(x => new CatalogFilterOptionDto(x.CategoryId, x.CategoryName))
                .DistinctBy(x => x.Id)
                .OrderBy(x => x.Name)
                .ToList(),
            ConditionGrades: allAvailableItems
                .Select(x => new CatalogFilterOptionDto(x.GradeId, x.GradeName, x.GradeCode))
                .DistinctBy(x => x.Id)
                .OrderBy(x => x.Code)
                .ToList(),
            TotalAvailableItems: allAvailableItems.Count
        );

        // Apply filters
        if (!string.IsNullOrWhiteSpace(parameters.Search))
        {
            var searchLower = parameters.Search.Trim().ToLower();
            query = query.Where(i =>
                i.Product.ModelName.ToLower().Contains(searchLower) ||
                i.Product.Brand.Name.ToLower().Contains(searchLower) ||
                i.Product.ProductCode.ToLower().Contains(searchLower) ||
                i.Sku.ToLower().Contains(searchLower)
            );
        }

        if (parameters.BrandId.HasValue)
        {
            query = query.Where(i => i.Product.BrandId == parameters.BrandId.Value);
        }

        if (parameters.CategoryId.HasValue)
        {
            query = query.Where(i => i.Product.CategoryId == parameters.CategoryId.Value);
        }

        if (parameters.ConditionGradeId.HasValue)
        {
            query = query.Where(i => i.ConditionGradeId == parameters.ConditionGradeId.Value);
        }

        if (parameters.MinPrice.HasValue)
        {
            query = query.Where(i => i.SellingPrice >= parameters.MinPrice.Value);
        }

        if (parameters.MaxPrice.HasValue)
        {
            query = query.Where(i => i.SellingPrice <= parameters.MaxPrice.Value);
        }

        // Apply sorting
        query = parameters.SortBy?.ToLower() switch
        {
            "price_asc" => query.OrderBy(i => i.SellingPrice),
            "price_desc" => query.OrderByDescending(i => i.SellingPrice),
            "model" => query.OrderBy(i => i.Product.ModelName),
            _ => query.OrderByDescending(i => i.ReceivedAt).ThenByDescending(i => i.CreatedAt)
        };

        var totalCount = await query.CountAsync(ct);
        var page = Math.Max(1, parameters.Page);
        var pageSize = Math.Clamp(parameters.PageSize, 1, 100);
        var totalPages = (int)Math.Ceiling(totalCount / (double)pageSize);

        var pagedItems = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(i => new PublicCatalogItemDto(
                i.Id,
                i.Sku,
                i.Product.ModelName,
                i.Product.Brand.Name,
                i.Product.Category.Name,
                i.ConditionGrade.GradeName,
                i.ConditionGrade.GradeCode,
                i.SellingPrice,
                i.ShutterCount,
                i.Accessories,
                i.Defects,
                null, // Inventory notes are private to the store.
                i.Images.OrderBy(img => img.SortOrder).Select(img => img.Url).FirstOrDefault() ?? i.Product.ImageUrl,
                i.ReceivedAt,
                i.Images.OrderBy(img => img.SortOrder).Select(img => img.Url).ToList()
            ))
            .ToListAsync(ct);

        return new PublicCatalogResponse(
            Store: storeDto,
            Items: pagedItems,
            FilterMeta: filterMeta,
            TotalCount: totalCount,
            CurrentPage: page,
            TotalPages: totalPages
        );
    }

    public async Task<PublicCatalogItemDto> GetCatalogItemDetailAsync(string storeCode, Guid itemId, CancellationToken ct = default)
    {
        var normalizedCode = storeCode.Trim().ToUpper();

        var store = await _context.Stores
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.Code.ToUpper() == normalizedCode && s.IsActive, ct);

        if (store == null)
        {
            throw new KeyNotFoundException($"ไม่พบร้านค้ารหัส '{storeCode}'");
        }

        var item = await _context.InventoryItems
            .IgnoreQueryFilters()
            .AsNoTracking()
            .Include(i => i.Product)
                .ThenInclude(p => p.Brand)
            .Include(i => i.Product)
                .ThenInclude(p => p.Category)
            .Include(i => i.ConditionGrade)
            .Include(i => i.Images)
            .FirstOrDefaultAsync(i =>
                i.Id == itemId &&
                i.StoreId == store.Id &&
                i.Status == InventoryStatus.Available &&
                !i.IsDeleted, ct);

        if (item == null)
        {
            throw new KeyNotFoundException("ไม่พบสินค้าที่ต้องการ หรือสินค้านี้ถูกจำหน่ายออกไปแล้ว");
        }

        var imageUrls = item.Images.OrderBy(img => img.SortOrder).Select(img => img.Url).ToList();

        return new PublicCatalogItemDto(
            item.Id,
            item.Sku,
            item.Product.ModelName,
            item.Product.Brand.Name,
            item.Product.Category.Name,
            item.ConditionGrade.GradeName,
            item.ConditionGrade.GradeCode,
            item.SellingPrice,
            item.ShutterCount,
            item.Accessories,
            item.Defects,
            null, // Inventory notes are private to the store.
            imageUrls.FirstOrDefault() ?? item.Product.ImageUrl,
            item.ReceivedAt,
            imageUrls
        );
    }

    public async Task<TrackStorefrontVisitResult> TrackVisitAsync(
        string storeCode,
        TrackStorefrontVisitRequest request,
        string? clientIp,
        string? userAgent,
        string? requestHost,
        CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(storeCode) || !Enum.IsDefined(request.EventType))
            return new TrackStorefrontVisitResult(false);

        if (IsBotUserAgent(userAgent))
            return new TrackStorefrontVisitResult(false);

        var normalizedCode = storeCode.Trim().ToUpper();
        var store = await _context.Stores
            .AsNoTracking()
            .Where(s => s.Code.ToUpper() == normalizedCode && s.IsActive)
            .Select(s => new { s.Id })
            .FirstOrDefaultAsync(ct);

        if (store == null)
            return new TrackStorefrontVisitResult(false);

        if (request.InventoryItemId.HasValue)
        {
            var itemExists = await _context.InventoryItems
                .IgnoreQueryFilters()
                .AsNoTracking()
                .AnyAsync(i => i.Id == request.InventoryItemId.Value && i.StoreId == store.Id && !i.IsDeleted, ct);
            if (!itemExists)
                return new TrackStorefrontVisitResult(false);
        }
        else if (request.EventType == StorefrontEventType.ItemView)
        {
            return new TrackStorefrontVisitResult(false);
        }

        var now = _timeProvider.GetUtcNow();
        var businessNow = now.ToOffset(BusinessOffset);
        var visitorHash = ComputeVisitorHash(store.Id, businessNow, clientIp, userAgent);
        var contactChannel = NormalizeContactChannel(request.ContactChannel);
        var referrerSource = NormalizeReferrerSource(request.Referrer, requestHost);

        var debounceWindow = request.EventType == StorefrontEventType.ContactClick
            ? TimeSpan.FromMinutes(5)
            : TimeSpan.FromMinutes(15);
        var debounceCutoff = now - debounceWindow;

        var isDuplicate = request.EventType switch
        {
            StorefrontEventType.StoreView => await _context.StorefrontVisits
                .IgnoreQueryFilters()
                .AsNoTracking()
                .AnyAsync(v =>
                    v.StoreId == store.Id &&
                    v.EventType == StorefrontEventType.StoreView &&
                    v.VisitorHash == visitorHash &&
                    v.VisitedAt >= debounceCutoff, ct),
            StorefrontEventType.ItemView => await _context.StorefrontVisits
                .IgnoreQueryFilters()
                .AsNoTracking()
                .AnyAsync(v =>
                    v.StoreId == store.Id &&
                    v.EventType == StorefrontEventType.ItemView &&
                    v.InventoryItemId == request.InventoryItemId &&
                    v.VisitorHash == visitorHash &&
                    v.VisitedAt >= debounceCutoff, ct),
            StorefrontEventType.ContactClick => await _context.StorefrontVisits
                .IgnoreQueryFilters()
                .AsNoTracking()
                .AnyAsync(v =>
                    v.StoreId == store.Id &&
                    v.EventType == StorefrontEventType.ContactClick &&
                    v.ContactChannel == contactChannel &&
                    v.InventoryItemId == request.InventoryItemId &&
                    v.VisitorHash == visitorHash &&
                    v.VisitedAt >= debounceCutoff, ct),
            _ => true
        };

        if (isDuplicate)
            return new TrackStorefrontVisitResult(false);

        var visit = new StorefrontVisit
        {
            StoreId = store.Id,
            InventoryItemId = request.InventoryItemId,
            EventType = request.EventType,
            VisitorHash = visitorHash,
            ReferrerSource = referrerSource,
            ContactChannel = contactChannel,
            VisitedAt = now
        };

        _context.StorefrontVisits.Add(visit);
        await _context.SaveChangesAsync(ct);

        return new TrackStorefrontVisitResult(true);
    }

    private static bool IsBotUserAgent(string? userAgent)
    {
        if (string.IsNullOrWhiteSpace(userAgent)) return false;
        var lower = userAgent.ToLowerInvariant();
        return BotUserAgentTokens.Any(lower.Contains);
    }

    private static string ComputeVisitorHash(Guid storeId, DateTimeOffset businessNow, string? clientIp, string? userAgent)
    {
        var raw = $"{storeId:N}:{businessNow:yyyy-MM-dd}:{clientIp ?? "unknown"}:{userAgent ?? "unknown"}";
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(raw));
        return Convert.ToHexStringLower(bytes);
    }

    private static string? NormalizeContactChannel(string? channel)
    {
        if (string.IsNullOrWhiteSpace(channel)) return null;
        var trimmed = channel.Trim();
        return trimmed.Length > 50 ? trimmed[..50] : trimmed;
    }

    private static string NormalizeReferrerSource(string? referrer, string? requestHost)
    {
        if (string.IsNullOrWhiteSpace(referrer) || !Uri.TryCreate(referrer.Trim(), UriKind.Absolute, out var uri))
            return "เข้าชมโดยตรง (Direct)";

        var host = uri.Host.ToLowerInvariant();
        if (host.StartsWith("www.")) host = host[4..];

        if (!string.IsNullOrWhiteSpace(requestHost))
        {
            var reqHost = requestHost.ToLowerInvariant();
            if (reqHost.StartsWith("www.")) reqHost = reqHost[4..];
            if (host == reqHost) return "เข้าชมโดยตรง (Direct)";
        }

        if (host.Contains("facebook.com") || host.Contains("fb.com") || host.Contains("fb.me"))
            return "Facebook";
        if (host.Contains("line.me") || host.Contains("lin.ee"))
            return "LINE";
        if (host.Contains("google."))
            return "Google";
        if (host.Contains("instagram.com"))
            return "Instagram";
        if (host.Contains("tiktok.com"))
            return "TikTok";
        if (host.Contains("youtube.com") || host.Contains("youtu.be"))
            return "YouTube";

        return host.Length > 100 ? host[..100] : host;
    }

    private static PublicStoreInfoDto MapStoreToPublicDto(Store store)
    {
        var ownerUs = store.UserStores.FirstOrDefault(us => us.Role == StoreRole.Owner && us.IsActive);
        var owner = ownerUs?.User;

        return new PublicStoreInfoDto(
            Id: store.Id,
            Name: store.Name,
            Code: store.Code,
            LogoUrl: store.LogoUrl,
            PrimaryColor: string.IsNullOrWhiteSpace(store.PrimaryColor) ? "#4f46e5" : store.PrimaryColor,
            Address: store.Address,
            Phone: !string.IsNullOrWhiteSpace(store.Phone) ? store.Phone : owner?.PhoneNumber,
            Email: !string.IsNullOrWhiteSpace(store.Email) ? store.Email : owner?.Email,
            Facebook: store.Facebook,
            Line: store.Line,
            Website: store.Website,
            OwnerName: owner?.FullName,
            OwnerPhone: owner?.PhoneNumber
        );
    }
}
