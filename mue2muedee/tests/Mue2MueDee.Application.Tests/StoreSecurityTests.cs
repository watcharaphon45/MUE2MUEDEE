using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;
using Mue2MueDee.Application.Common.Exceptions;
using Mue2MueDee.Application.DTOs;
using Mue2MueDee.Application.Services;
using Mue2MueDee.Domain.Entities;
using Mue2MueDee.Domain.Enums;
using Mue2MueDee.Infrastructure;
using Mue2MueDee.Infrastructure.Persistence;
using Mue2MueDee.Infrastructure.Security;

namespace Mue2MueDee.Application.Tests;

public class StoreSecurityTests
{
    [Fact]
    public async Task RegistrationRejectsDuplicateStoreCodeAndReportsConfiguredTokenExpiry()
    {
        var store = new TestCurrentStore();
        var user = new TestCurrentUser();
        using var context = CreateContext(store, user);
        context.Stores.Add(new Store { Code = "TAKEN", Name = "Existing" });
        context.SaveChanges();
        var tokens = new JwtTokenService(new ConfigurationBuilder().AddInMemoryCollection(
            new Dictionary<string, string?>
            {
                ["Jwt:SecretKey"] = "UnitTestingOnlyJwtSigningSecretKey_32BytesMin!",
                ["Jwt:ExpiryMinutes"] = "30"
            }).Build());
        var service = new AuthService(context, new PasswordHasher(), tokens, user, store);
        var request = new RegisterRequest("new@example.test", "newuser", "test-password", "New Owner", null, "New shop", "TAKEN");
        var error = await Assert.ThrowsAsync<AppException>(() => service.RegisterStoreWithOwnerAsync(request));
        Assert.Equal(409, error.StatusCode);
        Assert.Empty(context.Users);
        var result = await service.RegisterStoreWithOwnerAsync(request with { StoreCode = "NEW" });
        Assert.InRange((result.ExpiresAt - DateTimeOffset.UtcNow).TotalMinutes, 29.9, 30.1);
    }

    [Fact]
    public void SuperAdminWithStoreRole_RetainsOwnerPermissionsInCurrentStore()
    {
        var accessor = new Microsoft.AspNetCore.Http.HttpContextAccessor
        {
            HttpContext = new Microsoft.AspNetCore.Http.DefaultHttpContext
            {
                User = new System.Security.Claims.ClaimsPrincipal(new System.Security.Claims.ClaimsIdentity(
                [
                    new(System.Security.Claims.ClaimTypes.Role, "SUPERADMIN"),
                    new(System.Security.Claims.ClaimTypes.Role, "OWNER")
                ], "test"))
            }
        };
        Assert.Equal(StoreRole.Owner, new Mue2MueDee.Infrastructure.Identity.CurrentStore(accessor).Role);
    }

    [Fact]
    public async Task AdminCannotCreateOwnerMembership()
    {
        var store = new TestCurrentStore { Role = StoreRole.Admin };
        var currentUser = new TestCurrentUser();
        using var context = CreateContext(store, currentUser);
        var service = new StoreService(context, store, currentUser, new PasswordHasher());

        var error = await Assert.ThrowsAsync<AppException>(() => service.AddUserToStoreAsync(
            new AddUserToStoreRequest("owner@test.com", "Owner", null, "temporary", StoreRole.Owner)));

        Assert.Equal(403, error.StatusCode);
        Assert.Empty(context.UserStores);
        Assert.Empty(context.Users);
    }

    [Theory]
    [InlineData(StoreRole.Staff, true)]
    [InlineData(StoreRole.Owner, false)]
    public async Task CannotRemoveLastActiveOwner(StoreRole role, bool active)
    {
        var store = new TestCurrentStore();
        var currentUser = new TestCurrentUser();
        using var context = CreateContext(store, currentUser);
        var owner = new User();
        currentUser.UserId = owner.Id;
        var storeEntity = new Store();
        store.StoreId = storeEntity.Id;
        context.UserStores.Add(new UserStore
        {
            Store = storeEntity, User = owner,
            Role = StoreRole.Owner, IsActive = true
        });
        context.SaveChanges();
        var service = new StoreService(context, store, currentUser, new PasswordHasher());

        var error = await Assert.ThrowsAsync<AppException>(() => service.UpdateUserStoreRoleAsync(
            owner.Id, new UpdateUserStoreRoleRequest(role, active)));

        Assert.Equal(400, error.StatusCode);
        Assert.Equal(StoreRole.Owner, (await context.UserStores.SingleAsync()).Role);
    }

    [Fact]
    public async Task DisabledUserCannotRefreshToken()
    {
        var store = new TestCurrentStore();
        var currentUser = new TestCurrentUser();
        using var context = CreateContext(store, currentUser);
        context.RefreshTokens.Add(new RefreshToken
        {
            User = new User { IsActive = false },
            TokenHash = AuthService.HashRefreshToken("test-refresh"),
            ExpiresAt = DateTimeOffset.UtcNow.AddDays(1)
        });
        context.SaveChanges();
        var jwtConfig = new ConfigurationBuilder().AddInMemoryCollection(
            new Dictionary<string, string?> { ["Jwt:SecretKey"] = "UnitTestingOnlyJwtSigningSecretKey_32BytesMin!" }).Build();
        var service = new AuthService(context, new PasswordHasher(),
            new JwtTokenService(jwtConfig), currentUser, store);

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() => service.RefreshTokenAsync(
            new RefreshTokenRequest("test-refresh")));
        Assert.Single(context.RefreshTokens);
    }

    [Fact]
    public void JwtTokenService_RejectsMissingOrShortSecretKey()
    {
        var emptyConfig = new ConfigurationBuilder().Build();
        var shortConfig = new ConfigurationBuilder().AddInMemoryCollection(
            new Dictionary<string, string?> { ["Jwt:SecretKey"] = "short-key" }).Build();

        var user = new User { Email = "a@b.com", Username = "ab", FullName = "AB" };

        Assert.Throws<InvalidOperationException>(() =>
            new JwtTokenService(emptyConfig).GenerateAccessToken(user, null, null));
        Assert.Throws<InvalidOperationException>(() =>
            new JwtTokenService(shortConfig).GenerateAccessToken(user, null, null));
    }

    [Fact]
    public void JwtSecretValidator_RejectsKnownDevSecretsInProduction()
    {
        const string devSecret = "LocalDevelopmentOnlyJwtSigningKey_DoNotUseInProduction_2026!";

        Assert.Equal(devSecret, JwtSecretValidator.Validate(devSecret, isProduction: false));
        Assert.Throws<InvalidOperationException>(() =>
            JwtSecretValidator.Validate(devSecret, isProduction: true));
        Assert.Throws<InvalidOperationException>(() =>
            JwtSecretValidator.Validate("Mue2MueDeeSuperSecretSecurityKey2026!@#$%^&*()_+DefaultKeyForDevOnly", isProduction: true));
    }

    [Fact]
    public void AddInfrastructure_RejectsMissingDefaultConnectionString()
    {
        var services = new ServiceCollection();
        var emptyConfig = new ConfigurationBuilder().Build();

        Assert.Throws<InvalidOperationException>(() => services.AddInfrastructure(emptyConfig));
    }

    [Fact]
    public async Task DbInitializer_DoesNotSeedDemoAccountsOrPromoteOwnerInProduction()
    {
        var store = new TestCurrentStore();
        var currentUser = new TestCurrentUser();
        var hasher = new PasswordHasher();

        using (var emptyDb = CreateContext(store, currentUser))
        {
            await DbInitializer.SeedAsync(emptyDb, hasher, NullLogger.Instance, isDevelopment: false);

            Assert.Empty(emptyDb.Stores);
            Assert.Empty(emptyDb.Users);
            Assert.Empty(emptyDb.UserStores);
        }

        using (var existingDb = CreateContext(store, currentUser))
        {
            var existingStore = new Store { Name = "Real Shop", Code = "REAL", IsActive = true };
            var existingOwner = new User
            {
                Username = "owner",
                Email = "realowner@shop.test",
                FullName = "Real Owner",
                PasswordHash = hasher.HashPassword("StrongRealPass123!"),
                IsActive = true,
                IsSuperAdmin = false
            };
            existingDb.Stores.Add(existingStore);
            existingDb.Users.Add(existingOwner);
            existingDb.UserStores.Add(new UserStore
            {
                Store = existingStore,
                User = existingOwner,
                Role = StoreRole.Owner,
                IsActive = true
            });
            await existingDb.SaveChangesAsync();

            await DbInitializer.SeedAsync(existingDb, hasher, NullLogger.Instance, isDevelopment: false);

            var reloadedOwner = await existingDb.Users.SingleAsync(u => u.Id == existingOwner.Id);
            Assert.False(reloadedOwner.IsSuperAdmin);
            Assert.Single(existingDb.Users);
            Assert.NotEmpty(existingDb.StickerTemplates.IgnoreQueryFilters());
        }
    }

    [Fact]
    public async Task DbInitializer_BootstrapsSuperAdminFromConfigOnce_AndRejectsWeakPassword()
    {
        var store = new TestCurrentStore();
        var currentUser = new TestCurrentUser();
        var hasher = new PasswordHasher();

        using (var weakDb = CreateContext(store, currentUser))
        {
            var weakConfig = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["BootstrapSuperAdmin:Email"] = "root@mue2muedee.com",
                ["BootstrapSuperAdmin:Password"] = "Admin1234!"
            }).Build();

            await Assert.ThrowsAsync<InvalidOperationException>(() =>
                DbInitializer.SeedAsync(weakDb, hasher, NullLogger.Instance, isDevelopment: false, weakConfig));
        }

        using (var db = CreateContext(store, currentUser))
        {
            var validConfig = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["BootstrapSuperAdmin:Email"] = "root@mue2muedee.com",
                ["BootstrapSuperAdmin:Password"] = "VeryStrongPlatformPass_2026!"
            }).Build();

            await DbInitializer.SeedAsync(db, hasher, NullLogger.Instance, isDevelopment: false, validConfig);
            await DbInitializer.SeedAsync(db, hasher, NullLogger.Instance, isDevelopment: false, validConfig);

            var superAdmins = await db.Users.Where(u => u.IsSuperAdmin).ToListAsync();
            Assert.Single(superAdmins);
            Assert.Equal("root@mue2muedee.com", superAdmins[0].Email);
        }
    }

    [Fact]
    public async Task StaffRole_CannotSeeCostOrProfitInInventoryAndSalesServices()
    {
        var store = new TestCurrentStore { Role = StoreRole.Staff };
        var currentUser = new TestCurrentUser();
        using var context = CreateContext(store, currentUser);

        var storeId = store.StoreId!.Value;
        var product = new Product
        {
            StoreId = storeId,
            ModelName = "A7 IV",
            ProductCode = "A7M4",
            Brand = new Brand { StoreId = storeId, Name = "Sony" },
            Category = new Category { StoreId = storeId, Name = "Camera", Type = CategoryType.Camera }
        };
        var grade = new ConditionGrade { StoreId = storeId, GradeCode = "A", GradeName = "Good" };
        var item = new InventoryItem
        {
            StoreId = storeId,
            Sku = "CAM-001",
            Product = product,
            ConditionGrade = grade,
            SerialNumber = "SN-STAFF-HIDE",
            Status = InventoryStatus.Sold,
            PurchaseCost = 20000m,
            ActualCost = 22000m,
            SellingPrice = 30000m
        };
        var receiveMove = new StockMovement
        {
            StoreId = storeId,
            InventoryItem = item,
            MovementType = StockMovementType.Receive,
            Quantity = 1,
            ReferenceNumber = "PO-001",
            Notes = "รับสินค้าเข้าสตอกจากใบรับซื้อ PO-001 (ราคาซื้อตกลง ฿20,000.00, ต้นทุนจริง ฿22,000.00)"
        };
        var costMove = new StockMovement
        {
            StoreId = storeId,
            InventoryItem = item,
            MovementType = StockMovementType.CostAdjustment,
            Quantity = 0,
            Notes = "บันทึกต้นทุนเพิ่มเติม: ค่าซ่อม ฿2,000.00"
        };
        var sale = new SaleOrder
        {
            StoreId = storeId,
            SaleNumber = "SO-001",
            Status = SaleStatus.Completed,
            TotalAmount = 30000m,
            NetAmount = 30000m,
            TotalCost = 22000m,
            TotalGrossProfit = 8000m,
            TotalMarginPercentage = 26.67m,
            CreatedBy = "staff"
        };
        sale.Items.Add(new SaleItem
        {
            StoreId = storeId,
            InventoryItem = item,
            Product = product,
            ProductModelName = "A7 IV",
            Sku = "CAM-001",
            SerialNumber = "SN-STAFF-HIDE",
            ConditionGradeCode = "A",
            ActualCost = 22000m,
            UnitPrice = 30000m,
            SubTotal = 30000m,
            GrossProfit = 8000m,
            MarginPercentage = 26.67m
        });

        context.InventoryItems.Add(item);
        context.StockMovements.AddRange(receiveMove, costMove);
        context.SaleOrders.Add(sale);
        await context.SaveChangesAsync();

        var invService = new InventoryService(context, store, currentUser);
        var saleService = new SaleService(context, store, currentUser);

        // Staff role: cost/profit masked, CostAdjustment hidden, Receive note redacted
        var staffItem = await invService.GetInventoryItemByIdAsync(item.Id);
        Assert.Equal(0m, staffItem.PurchaseCost);
        Assert.Equal(0m, staffItem.ActualCost);
        Assert.Equal(0m, staffItem.ExpectedProfit);
        Assert.Equal(0m, staffItem.ExpectedMarginPercent);
        Assert.Equal(30000m, staffItem.SellingPrice);

        var staffMoves = await invService.GetStockMovementsAsync(item.Id);
        Assert.Single(staffMoves);
        Assert.DoesNotContain("20,000", staffMoves[0].Notes);
        Assert.DoesNotContain("22,000", staffMoves[0].Notes);

        var staffSale = await saleService.GetSaleByIdAsync(sale.Id);
        Assert.Equal(30000m, staffSale.NetAmount);
        Assert.Equal(0m, staffSale.TotalCost);
        Assert.Equal(0m, staffSale.TotalGrossProfit);
        Assert.Equal(0m, staffSale.Items[0].ActualCost);
        Assert.Equal(0m, staffSale.Items[0].GrossProfit);

        var staffTrace = await saleService.GetSerialTraceAsync("SN-STAFF-HIDE");
        Assert.Equal(0m, staffTrace.PurchaseCost);
        Assert.Equal(0m, staffTrace.ActualCost);
        Assert.Null(staffTrace.GrossProfit);
        Assert.Null(staffTrace.MarginPercentage);
        Assert.Single(staffTrace.Movements);
        Assert.DoesNotContain("20,000", staffTrace.Movements[0].Notes);

        // Owner role: full financial visibility
        store.Role = StoreRole.Owner;
        var ownerItem = await invService.GetInventoryItemByIdAsync(item.Id);
        Assert.Equal(20000m, ownerItem.PurchaseCost);
        Assert.Equal(22000m, ownerItem.ActualCost);
        Assert.Equal(8000m, ownerItem.ExpectedProfit);
        Assert.Equal(2, (await invService.GetStockMovementsAsync(item.Id)).Count);
        var ownerTrace = await saleService.GetSerialTraceAsync("SN-STAFF-HIDE");
        Assert.Equal(22000m, ownerTrace.ActualCost);
        Assert.Equal(8000m, ownerTrace.GrossProfit);
    }

    [Fact]
    public async Task AuthService_StoresHashedRefreshToken_NotPlaintext()
    {
        var store = new TestCurrentStore();
        var currentUser = new TestCurrentUser();
        using var context = CreateContext(store, currentUser);
        var hasher = new PasswordHasher();
        var user = new User
        {
            Username = "hash_user",
            Email = "hash_user@example.test",
            FullName = "Hash User",
            PasswordHash = hasher.HashPassword("StrongPassword123!"),
            IsActive = true
        };
        var shop = new Store { Name = "Hash Shop", Code = "HASH" };
        context.Users.Add(user);
        context.Stores.Add(shop);
        context.UserStores.Add(new UserStore { User = user, Store = shop, Role = StoreRole.Owner, IsActive = true });
        await context.SaveChangesAsync();

        var jwtConfig = new ConfigurationBuilder().AddInMemoryCollection(
            new Dictionary<string, string?> { ["Jwt:SecretKey"] = "UnitTestingOnlyJwtSigningSecretKey_32BytesMin!" }).Build();
        var service = new AuthService(context, hasher, new JwtTokenService(jwtConfig), currentUser, store);

        var login = await service.LoginAsync(new LoginRequest("hash_user", "StrongPassword123!"));
        var storedToken = await context.RefreshTokens.SingleAsync();
        Assert.NotEqual(login.RefreshToken, storedToken.TokenHash);
        Assert.Equal(AuthService.HashRefreshToken(login.RefreshToken), storedToken.TokenHash);

        var refreshed = await service.RefreshTokenAsync(new RefreshTokenRequest(login.RefreshToken));
        Assert.NotEqual(login.RefreshToken, refreshed.RefreshToken);

        await service.RevokeTokenAsync(refreshed.RefreshToken);
        var rotatedRecord = await context.RefreshTokens.SingleAsync(t => t.TokenHash == AuthService.HashRefreshToken(refreshed.RefreshToken));
        Assert.NotNull(rotatedRecord.RevokedAt);
    }

    [Fact]
    public async Task AuthService_RespectsConfiguredRefreshTokenExpiryHours()
    {
        var store = new TestCurrentStore();
        var currentUser = new TestCurrentUser();
        using var context = CreateContext(store, currentUser);
        var hasher = new PasswordHasher();
        var user = new User
        {
            Username = "rt_user",
            Email = "rt_user@example.test",
            FullName = "RT User",
            PasswordHash = hasher.HashPassword("StrongPassword123!"),
            IsActive = true
        };
        var shop = new Store { Name = "RT Shop", Code = "RTSHOP" };
        context.Users.Add(user);
        context.Stores.Add(shop);
        context.UserStores.Add(new UserStore { User = user, Store = shop, Role = StoreRole.Owner, IsActive = true });
        await context.SaveChangesAsync();

        var jwtConfig = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["Jwt:SecretKey"] = "UnitTestingOnlyJwtSigningSecretKey_32BytesMin!",
            ["Jwt:RefreshTokenExpiryHours"] = "8"
        }).Build();
        var service = new AuthService(context, hasher, new JwtTokenService(jwtConfig), currentUser, store);

        await service.LoginAsync(new LoginRequest("rt_user", "StrongPassword123!"));
        var stored = await context.RefreshTokens.SingleAsync();
        Assert.InRange((stored.ExpiresAt - DateTimeOffset.UtcNow).TotalHours, 7.9, 8.1);
    }

    private static ApplicationDbContext CreateContext(TestCurrentStore store, TestCurrentUser user) =>
        new(new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options, store, user);
}
