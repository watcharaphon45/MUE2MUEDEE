using Microsoft.EntityFrameworkCore;
using Mue2MueDee.Application.Common.Interfaces;
using Mue2MueDee.Application.DTOs;
using Mue2MueDee.Application.Services;
using Mue2MueDee.Domain.Entities;
using Mue2MueDee.Domain.Enums;
using Mue2MueDee.Infrastructure.Persistence;
using Xunit;

namespace Mue2MueDee.Application.Tests;

public class StorefrontAnalyticsTests
{
    private sealed class FixedTimeProvider(DateTimeOffset now) : TimeProvider
    {
        public DateTimeOffset Current { get; set; } = now;
        public override DateTimeOffset GetUtcNow() => Current;
    }

    private sealed class TestCurrentStore(Guid? storeId, StoreRole? role) : ICurrentStore
    {
        public Guid? StoreId => storeId;
        public StoreRole? Role => role;
        public string? StoreName => "Test Store";
        public string? StoreCode => "TEST";
        public bool HasStoreContext => storeId.HasValue;
    }

    private sealed class TestCurrentUser(bool isSuperAdmin = false) : ICurrentUser
    {
        public Guid? UserId => Guid.NewGuid();
        public string? Email => "test@mue2muedee.com";
        public string? Username => "tester";
        public bool IsAuthenticated => true;
        public bool IsSuperAdmin => isSuperAdmin;
    }

    private sealed class FakePasswordHasher : IPasswordHasher
    {
        public string HashPassword(string password) => $"HASH:{password}";
        public bool VerifyPassword(string password, string hash) => hash == $"HASH:{password}";
    }

    private static (ApplicationDbContext Context, Store StoreA, Store StoreB, InventoryItem ItemA1, InventoryItem ItemA2) CreateContext()
    {
        var dbName = Guid.NewGuid().ToString();
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(dbName)
            .Options;

        var ctx = new ApplicationDbContext(options, new TestCurrentStore(null, null), new TestCurrentUser());

        var storeA = new Store { Name = "Store A", Code = "STOREA", IsActive = true };
        var storeB = new Store { Name = "Store B", Code = "STOREB", IsActive = true };
        ctx.Stores.AddRange(storeA, storeB);

        var brand = new Brand { StoreId = storeA.Id, Name = "Sony" };
        var category = new Category { StoreId = storeA.Id, Name = "Camera" };
        var grade = new ConditionGrade { StoreId = storeA.Id, GradeCode = "A", GradeName = "Mint" };
        var product = new Product { StoreId = storeA.Id, Brand = brand, Category = category, ModelName = "A7 IV", ProductCode = "SONY-A7IV" };
        var itemA1 = new InventoryItem { StoreId = storeA.Id, Product = product, ConditionGrade = grade, Sku = "CAM-001", SerialNumber = "SN-001", SellingPrice = 65000m, Status = InventoryStatus.Available };
        var itemA2 = new InventoryItem { StoreId = storeA.Id, Product = product, ConditionGrade = grade, Sku = "CAM-002", SerialNumber = "SN-002", SellingPrice = 59000m, Status = InventoryStatus.Available };
        ctx.InventoryItems.AddRange(itemA1, itemA2);

        ctx.SaveChanges();
        return (ctx, storeA, storeB, itemA1, itemA2);
    }

    [Fact]
    public async Task TrackVisit_RecordsStoreViewItemViewAndContactClick_AndDebouncesDuplicates()
    {
        var (ctx, storeA, _, itemA1, _) = CreateContext();
        var time = new FixedTimeProvider(new DateTimeOffset(2026, 12, 22, 3, 0, 0, TimeSpan.Zero));
        var catalog = new CatalogService(ctx, time);

        // First StoreView records
        Assert.True((await catalog.TrackVisitAsync("STOREA", new TrackStorefrontVisitRequest(StorefrontEventType.StoreView), "1.2.3.4", "Mozilla/5.0", "shop.test")).Recorded);
        // Immediate duplicate StoreView is debounced (15 min)
        time.Current = time.Current.AddMinutes(5);
        Assert.False((await catalog.TrackVisitAsync("STOREA", new TrackStorefrontVisitRequest(StorefrontEventType.StoreView), "1.2.3.4", "Mozilla/5.0", "shop.test")).Recorded);
        // After 16 minutes it records again
        time.Current = time.Current.AddMinutes(11);
        Assert.True((await catalog.TrackVisitAsync("STOREA", new TrackStorefrontVisitRequest(StorefrontEventType.StoreView), "1.2.3.4", "Mozilla/5.0", "shop.test")).Recorded);

        // ItemView debounce (15 min)
        Assert.True((await catalog.TrackVisitAsync("STOREA", new TrackStorefrontVisitRequest(StorefrontEventType.ItemView, itemA1.Id), "1.2.3.4", "Mozilla/5.0", "shop.test")).Recorded);
        Assert.False((await catalog.TrackVisitAsync("STOREA", new TrackStorefrontVisitRequest(StorefrontEventType.ItemView, itemA1.Id), "1.2.3.4", "Mozilla/5.0", "shop.test")).Recorded);

        // ContactClick debounce (5 min)
        Assert.True((await catalog.TrackVisitAsync("STOREA", new TrackStorefrontVisitRequest(StorefrontEventType.ContactClick, itemA1.Id, ContactChannel: "Inquiry"), "1.2.3.4", "Mozilla/5.0", "shop.test")).Recorded);
        Assert.False((await catalog.TrackVisitAsync("STOREA", new TrackStorefrontVisitRequest(StorefrontEventType.ContactClick, itemA1.Id, ContactChannel: "Inquiry"), "1.2.3.4", "Mozilla/5.0", "shop.test")).Recorded);
        time.Current = time.Current.AddMinutes(6);
        Assert.True((await catalog.TrackVisitAsync("STOREA", new TrackStorefrontVisitRequest(StorefrontEventType.ContactClick, itemA1.Id, ContactChannel: "Inquiry"), "1.2.3.4", "Mozilla/5.0", "shop.test")).Recorded);

        // Visit events must NOT pollute AuditLogs
        Assert.Empty(await ctx.AuditLogs.ToListAsync());
    }

    [Fact]
    public async Task TrackVisit_IgnoresBots_AndNormalizesReferrers()
    {
        var (ctx, _, _, _, _) = CreateContext();
        var time = new FixedTimeProvider(new DateTimeOffset(2026, 12, 22, 3, 0, 0, TimeSpan.Zero));
        var catalog = new CatalogService(ctx, time);

        Assert.False((await catalog.TrackVisitAsync("STOREA", new TrackStorefrontVisitRequest(StorefrontEventType.StoreView), "1.2.3.4", "Googlebot/2.1", "shop.test")).Recorded);

        Assert.True((await catalog.TrackVisitAsync("STOREA", new TrackStorefrontVisitRequest(StorefrontEventType.StoreView, Referrer: "https://m.facebook.com/post/123"), "1.1.1.1", "Mozilla/5.0", "shop.test")).Recorded);
        Assert.True((await catalog.TrackVisitAsync("STOREA", new TrackStorefrontVisitRequest(StorefrontEventType.StoreView, Referrer: "https://liff.line.me/123"), "2.2.2.2", "Mozilla/5.0", "shop.test")).Recorded);
        Assert.True((await catalog.TrackVisitAsync("STOREA", new TrackStorefrontVisitRequest(StorefrontEventType.StoreView, Referrer: null), "3.3.3.3", "Mozilla/5.0", "shop.test")).Recorded);

        var sources = await ctx.StorefrontVisits.Select(v => v.ReferrerSource).ToListAsync();
        Assert.Contains("Facebook", sources);
        Assert.Contains("LINE", sources);
        Assert.Contains("เข้าชมโดยตรง (Direct)", sources);
    }

    [Fact]
    public async Task GetStorefrontAnalytics_EnforcesTenantIsolation_AndComputesUniqueVisitorsAndTopItems()
    {
        var (ctx, storeA, storeB, itemA1, itemA2) = CreateContext();
        var time = new FixedTimeProvider(new DateTimeOffset(2026, 12, 22, 3, 0, 0, TimeSpan.Zero));
        var catalog = new CatalogService(ctx, time);

        await catalog.TrackVisitAsync("STOREA", new TrackStorefrontVisitRequest(StorefrontEventType.StoreView, Referrer: "https://facebook.com"), "10.0.0.1", "UA1", "shop.test");
        await catalog.TrackVisitAsync("STOREA", new TrackStorefrontVisitRequest(StorefrontEventType.StoreView, Referrer: "https://google.com"), "10.0.0.2", "UA2", "shop.test");
        await catalog.TrackVisitAsync("STOREA", new TrackStorefrontVisitRequest(StorefrontEventType.ItemView, itemA1.Id), "10.0.0.1", "UA1", "shop.test");
        await catalog.TrackVisitAsync("STOREA", new TrackStorefrontVisitRequest(StorefrontEventType.ItemView, itemA1.Id), "10.0.0.2", "UA2", "shop.test");
        await catalog.TrackVisitAsync("STOREA", new TrackStorefrontVisitRequest(StorefrontEventType.ContactClick, itemA1.Id, ContactChannel: "Inquiry"), "10.0.0.1", "UA1", "shop.test");
        await catalog.TrackVisitAsync("STOREA", new TrackStorefrontVisitRequest(StorefrontEventType.ItemView, itemA2.Id), "10.0.0.1", "UA1", "shop.test");

        // Store B traffic must not leak into Store A analytics
        await catalog.TrackVisitAsync("STOREB", new TrackStorefrontVisitRequest(StorefrontEventType.StoreView), "10.0.0.9", "UA9", "shop.test");

        var storeContext = new TestCurrentStore(storeA.Id, StoreRole.Owner);
        var analytics = new AnalyticsService(ctx, storeContext, new PricingService(ctx, storeContext, new TestCurrentUser()), time);

        var report = await analytics.GetStorefrontAnalyticsAsync();
        Assert.Equal(2, report.Summary.TodayViews);
        Assert.Equal(2, report.Summary.TodayUniqueVisitors);
        Assert.Equal(2, report.Summary.TotalViews);
        Assert.Equal(3, report.Summary.PeriodItemViews);
        Assert.Equal(1, report.Summary.PeriodContactClicks);
        Assert.Equal(2, report.TopViewedItems.Count);
        Assert.Equal(itemA1.Id, report.TopViewedItems[0].InventoryItemId);
        Assert.Equal(2, report.TopViewedItems[0].ViewCount);
        Assert.Equal(2, report.TopViewedItems[0].UniqueViewers);
        Assert.Equal(1, report.TopViewedItems[0].ContactClicks);

        var dashboard = await analytics.GetDashboardMetricsAsync();
        Assert.Equal(2, dashboard.StorefrontViewsToday);
        Assert.Equal(2, dashboard.StorefrontViewsLast30Days);
        Assert.Equal(2, dashboard.StorefrontUniqueVisitorsLast30Days);
    }

    [Fact]
    public async Task SuperAdmin_ReturnsStorefrontViewCountsPerStoreAndGlobalStats()
    {
        var (ctx, storeA, storeB, _, _) = CreateContext();
        var time = new FixedTimeProvider(new DateTimeOffset(2026, 12, 22, 3, 0, 0, TimeSpan.Zero));
        var catalog = new CatalogService(ctx, time);

        await catalog.TrackVisitAsync("STOREA", new TrackStorefrontVisitRequest(StorefrontEventType.StoreView), "10.0.0.1", "UA1", "shop.test");
        await catalog.TrackVisitAsync("STOREA", new TrackStorefrontVisitRequest(StorefrontEventType.StoreView), "10.0.0.2", "UA2", "shop.test");
        await catalog.TrackVisitAsync("STOREB", new TrackStorefrontVisitRequest(StorefrontEventType.StoreView), "10.0.0.3", "UA3", "shop.test");

        var superAdmin = new SuperAdminService(ctx, new FakePasswordHasher(), new TestCurrentUser(isSuperAdmin: true), time);
        var stores = await superAdmin.GetStoresAsync();
        var stats = await superAdmin.GetStatsAsync();

        Assert.Equal(3, stats.TotalStorefrontViewsLast30Days);
        Assert.Equal(3, stats.TotalStorefrontViews);
        Assert.Equal(2, stores.Single(s => s.Id == storeA.Id).StorefrontViewsLast30Days);
        Assert.Equal(2, stores.Single(s => s.Id == storeA.Id).StorefrontUniqueVisitorsLast30Days);
        Assert.Equal(1, stores.Single(s => s.Id == storeB.Id).StorefrontViewsLast30Days);
    }
}
