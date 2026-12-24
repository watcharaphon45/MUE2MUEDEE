using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Mue2MueDee.Application.Common.Interfaces;
using Mue2MueDee.Application.Services;
using Mue2MueDee.Domain.Entities;
using Mue2MueDee.Domain.Enums;

namespace Mue2MueDee.Infrastructure.Persistence;

public class DbInitializer
{
    public static async Task SeedAsync(
        ApplicationDbContext context,
        IPasswordHasher passwordHasher,
        ILogger logger,
        bool isDevelopment = false,
        IConfiguration? configuration = null)
    {
        try
        {
            if (context.Database.IsRelational())
            {
                await context.Database.MigrateAsync();
            }

            var enableDemoSeed = isDevelopment &&
                (configuration == null || !string.Equals(configuration["SeedDemoData"], "false", StringComparison.OrdinalIgnoreCase));

            if (enableDemoSeed && !await context.Stores.AnyAsync())
            {
                logger.LogInformation("Seeding initial development store and demo users...");

                var defaultStore = new Store
                {
                    Name = "ABC Camera — ร้านกล้องและเลนส์มือสอง",
                    Code = "ABCCAM",
                    Phone = "081-234-5678",
                    Email = "contact@abccamera.com",
                    Address = "123 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กรุงเทพฯ 10110",
                    TaxId = "0105550000000",
                    Facebook = "https://facebook.com/abccamera",
                    Line = "@abccamera",
                    PrimaryColor = "#4f46e5",
                    LogoUrl = "/logo.png",
                    IsActive = true
                };

                var defaultOwner = new User
                {
                    Email = "owner@abccamera.com",
                    Username = "owner",
                    FullName = "คุณเจ้าของร้าน มือสองมือดี",
                    PhoneNumber = "081-234-5678",
                    PasswordHash = passwordHasher.HashPassword("Admin1234!"),
                    IsActive = true,
                    IsSuperAdmin = true
                };

                var defaultStaff = new User
                {
                    Email = "staff@abccamera.com",
                    Username = "staff",
                    FullName = "พนักงานหน้าร้าน",
                    PhoneNumber = "089-876-5432",
                    PasswordHash = passwordHasher.HashPassword("Staff1234!"),
                    IsActive = true,
                    IsSuperAdmin = false
                };

                var defaultSuperAdmin = new User
                {
                    Email = "superadmin@mue2muedee.com",
                    Username = "superadmin",
                    FullName = "ผู้ดูแลระบบสูงสุด (Super Admin)",
                    PhoneNumber = "080-000-0000",
                    PasswordHash = passwordHasher.HashPassword("Admin1234!"),
                    IsActive = true,
                    IsSuperAdmin = true
                };

                var ownerUserStore = new UserStore
                {
                    User = defaultOwner,
                    Store = defaultStore,
                    Role = StoreRole.Owner,
                    IsActive = true
                };

                var staffUserStore = new UserStore
                {
                    User = defaultStaff,
                    Store = defaultStore,
                    Role = StoreRole.Staff,
                    IsActive = true
                };

                var superAdminUserStore = new UserStore
                {
                    User = defaultSuperAdmin,
                    Store = defaultStore,
                    Role = StoreRole.Owner,
                    IsActive = true
                };

                context.Stores.Add(defaultStore);
                context.Users.AddRange(defaultOwner, defaultStaff, defaultSuperAdmin);
                context.UserStores.AddRange(ownerUserStore, staffUserStore, superAdminUserStore);

                await context.SaveChangesAsync();
                logger.LogInformation("Development demo store and users seeded successfully.");
            }

            await BootstrapSuperAdminAsync(context, passwordHasher, logger, configuration);

            // Seed default sticker templates for stores that do not have any yet
            var stores = await context.Stores.ToListAsync();
            foreach (var st in stores)
            {
                var hasTemplates = await context.StickerTemplates.IgnoreQueryFilters().AnyAsync(t => t.StoreId == st.Id);
                if (!hasTemplates)
                {
                    logger.LogInformation("Seeding default sticker templates for store: {StoreName}", st.Name);
                    context.StickerTemplates.AddRange(StickerTemplateService.CreateDefaultTemplates(st.Id, st.Name, st.LogoUrl));
                }
            }
            await context.SaveChangesAsync();
        }
        catch (InvalidOperationException)
        {
            throw;
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "An error occurred while migrating or seeding the database.");
        }
    }

    private static async Task BootstrapSuperAdminAsync(
        ApplicationDbContext context,
        IPasswordHasher passwordHasher,
        ILogger logger,
        IConfiguration? configuration)
    {
        var bootstrapEmail = configuration?["BootstrapSuperAdmin:Email"]?.Trim();
        var bootstrapPassword = configuration?["BootstrapSuperAdmin:Password"];

        if (string.IsNullOrWhiteSpace(bootstrapEmail) && string.IsNullOrWhiteSpace(bootstrapPassword))
        {
            return;
        }

        if (string.IsNullOrWhiteSpace(bootstrapEmail) ||
            string.IsNullOrWhiteSpace(bootstrapPassword) ||
            bootstrapPassword.Length < 12 ||
            bootstrapPassword is "Admin1234!" or "Staff1234!")
        {
            throw new InvalidOperationException(
                "BootstrapSuperAdmin ต้องระบุทั้ง Email และ Password ที่คาดเดายากความยาวอย่างน้อย 12 ตัวอักษร");
        }

        if (await context.Users.AnyAsync(u => u.IsSuperAdmin && u.IsActive))
        {
            return;
        }

        var normalizedEmail = bootstrapEmail.ToLowerInvariant();
        var existingUser = await context.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == normalizedEmail);

        if (existingUser != null)
        {
            existingUser.IsSuperAdmin = true;
            existingUser.IsActive = true;
            existingUser.PasswordHash = passwordHasher.HashPassword(bootstrapPassword);
            logger.LogInformation("Bootstrapped existing user {Email} as SuperAdmin.", normalizedEmail);
        }
        else
        {
            var requestedUsername = configuration?["BootstrapSuperAdmin:Username"]?.Trim();
            var baseUsername = string.IsNullOrWhiteSpace(requestedUsername)
                ? normalizedEmail.Split('@')[0]
                : requestedUsername.ToLowerInvariant();
            var username = baseUsername;
            var suffix = 1;
            while (await context.Users.AnyAsync(u => u.Username.ToLower() == username.ToLower()))
            {
                username = $"{baseUsername}{suffix++}";
            }

            var fullName = configuration?["BootstrapSuperAdmin:FullName"]?.Trim();
            if (string.IsNullOrWhiteSpace(fullName))
            {
                fullName = "Platform Administrator";
            }

            context.Users.Add(new User
            {
                Email = normalizedEmail,
                Username = username,
                FullName = fullName,
                PasswordHash = passwordHasher.HashPassword(bootstrapPassword),
                IsActive = true,
                IsSuperAdmin = true
            });
            logger.LogInformation("Created bootstrap SuperAdmin user {Email}.", normalizedEmail);
        }

        await context.SaveChangesAsync();
    }
}
