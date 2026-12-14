using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Cabra.Api.Constants;
using Cabra.Api.Entities;
using Cabra.Api.Services;

namespace Cabra.Api.Data;

public static class DbInitializer
{
    public static async Task InitializeAsync(IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
        var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();

        await context.Database.MigrateAsync();

        foreach (var role in new[] { AppRoles.Admin, AppRoles.Cliente })
        {
            if (!await roleManager.RoleExistsAsync(role))
                await roleManager.CreateAsync(new IdentityRole(role));
        }

        await SeedAdminAsync(userManager);

        var settings = scope.ServiceProvider.GetRequiredService<SiteSettingsService>();
        await settings.EnsureDefaultsAsync();

        await SeedDefaultHomeMediaAsync(context);
    }

    private static async Task SeedDefaultHomeMediaAsync(ApplicationDbContext context)
    {
        if (await context.HomeMedias.AnyAsync()) return;

        context.HomeMedias.Add(new HomeMedia
        {
            Platform = "tiktok",
            Title = "Cabra en TikTok",
            EmbedUrl = "https://www.tiktok.com/player/v1/7699568909506120980?embed_from=webapp_share&music_info=1&description=1&autoplay=0&muted=1",
            SortOrder = 0,
            IsActive = true
        });
        await context.SaveChangesAsync();
    }

    private static async Task SeedAdminAsync(UserManager<ApplicationUser> userManager)
    {
        const string adminEmail = "admin@cabra.com";
        var existing = await userManager.FindByEmailAsync(adminEmail);
        if (existing != null)
        {
            if (!await userManager.IsInRoleAsync(existing, AppRoles.Admin))
                await userManager.AddToRoleAsync(existing, AppRoles.Admin);
            return;
        }

        var admin = new ApplicationUser
        {
            UserName = adminEmail,
            Email = adminEmail,
            EmailConfirmed = true,
            FullName = "Administrador"
        };

        await userManager.CreateAsync(admin, "admin");
        await userManager.AddToRoleAsync(admin, AppRoles.Admin);
    }
}
