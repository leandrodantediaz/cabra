using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Cabra.Api.Constants;
using Cabra.Api.Data;
using Cabra.Api.DTOs;
using Cabra.Api.Entities;
using Cabra.Api.Helpers;

namespace Cabra.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CategoriesController(ApplicationDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<CategoryDto>>> GetAll([FromQuery] bool includeInactive = false)
    {
        var query = db.Categories
            .Include(c => c.SubCategories)
            .AsQueryable();

        if (!includeInactive)
            query = query.Where(c => c.IsActive);

        var categories = await query
            .OrderBy(c => c.SortOrder)
            .ThenBy(c => c.Name)
            .ToListAsync();

        return Ok(categories.Select(c => Map(c, includeInactive)).ToList());
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPost]
    public async Task<ActionResult<CategoryDto>> Create([FromBody] CategoryCreateUpdateDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Name))
            return BadRequest(new { message = "El nombre es obligatorio." });

        var slug = await UniqueCategorySlugAsync(SlugHelper.ToSlug(dto.Name));
        var category = new Category
        {
            Name = dto.Name.Trim(),
            Slug = slug,
            SortOrder = dto.SortOrder,
            IsActive = dto.IsActive
        };
        db.Categories.Add(category);
        await db.SaveChangesAsync();
        return Ok(Map(category, true));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPut("{id:int}")]
    public async Task<ActionResult<CategoryDto>> Update(int id, [FromBody] CategoryCreateUpdateDto dto)
    {
        var category = await db.Categories
            .Include(c => c.SubCategories)
            .FirstOrDefaultAsync(c => c.Id == id);
        if (category == null) return NotFound();

        if (string.IsNullOrWhiteSpace(dto.Name))
            return BadRequest(new { message = "El nombre es obligatorio." });

        category.Name = dto.Name.Trim();
        category.Slug = await UniqueCategorySlugAsync(SlugHelper.ToSlug(dto.Name), id);
        category.SortOrder = dto.SortOrder;
        category.IsActive = dto.IsActive;
        await db.SaveChangesAsync();
        return Ok(Map(category, true));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var category = await db.Categories
            .Include(c => c.SubCategories)
            .FirstOrDefaultAsync(c => c.Id == id);
        if (category == null) return NotFound();

        var subIds = category.SubCategories.Select(s => s.Id).ToList();
        if (subIds.Count > 0)
        {
            var products = await db.Products.Where(p => p.SubCategoryId != null && subIds.Contains(p.SubCategoryId.Value)).ToListAsync();
            foreach (var p in products)
                p.SubCategoryId = null;
            db.SubCategories.RemoveRange(category.SubCategories);
        }

        db.Categories.Remove(category);
        await db.SaveChangesAsync();
        return NoContent();
    }

    private async Task<string> UniqueCategorySlugAsync(string baseSlug, int? excludeId = null)
    {
        var slug = string.IsNullOrWhiteSpace(baseSlug) ? "categoria" : baseSlug;
        var candidate = slug;
        var i = 2;
        while (await db.Categories.AnyAsync(c => c.Slug == candidate && (!excludeId.HasValue || c.Id != excludeId.Value)))
        {
            candidate = $"{slug}-{i}";
            i++;
        }
        return candidate;
    }

    private static CategoryDto Map(Category c, bool includeInactive) => new(
        c.Id,
        c.Name,
        c.Slug,
        c.SortOrder,
        c.IsActive,
        c.SubCategories
            .Where(s => includeInactive || s.IsActive)
            .OrderBy(s => s.SortOrder)
            .ThenBy(s => s.Name)
            .Select(s => new SubCategoryDto(s.Id, s.CategoryId, s.Name, s.Slug, s.SortOrder, s.IsActive))
            .ToList());
}
