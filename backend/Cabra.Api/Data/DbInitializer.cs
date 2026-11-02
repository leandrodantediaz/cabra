using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Cabra.Api.Constants;
using Cabra.Api.Entities;
using Cabra.Api.Helpers;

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

        await SeedCategoriesAsync(context);
        await SeedAdminAsync(userManager);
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

    private static async Task SeedCategoriesAsync(ApplicationDbContext context)
    {
        if (await context.Categories.AnyAsync()) return;

        // Categorías iniciales editables desde el panel admin
        var data = new (string Category, string[] Subs)[]
        {
            ("Colección", new[] { "Novedades", "Destacados" }),
            ("Ropa", new[] { "Remeras", "Pantalones", "Abrigos" }),
            ("Accesorios", new[] { "Bolsos", "Cinturones", "Otros" })
        };

        foreach (var (catName, subs) in data)
        {
            var catSlug = SlugHelper.ToSlug(catName);
            var category = new Category { Name = catName, Slug = catSlug };

            foreach (var subName in subs)
            {
                var subSlug = $"{catSlug}-{SlugHelper.ToSlug(subName)}";
                category.SubCategories.Add(new SubCategory
                {
                    Name = subName,
                    Slug = subSlug
                });
            }

            context.Categories.Add(category);
        }

        await context.SaveChangesAsync();
    }
}
