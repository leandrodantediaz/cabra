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
public class SubCategoriesController(ApplicationDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<SubCategoryDto>>> GetAll(
        [FromQuery] int? categoryId,
        [FromQuery] bool includeInactive = false)
    {
        var query = db.SubCategories.AsQueryable();
        if (categoryId.HasValue)
            query = query.Where(s => s.CategoryId == categoryId.Value);
        if (!includeInactive)
            query = query.Where(s => s.IsActive);

        var items = await query
            .OrderBy(s => s.SortOrder)
            .ThenBy(s => s.Name)
            .ToListAsync();

        return Ok(items.Select(Map).ToList());
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPost]
    public async Task<ActionResult<SubCategoryDto>> Create([FromBody] SubCategoryCreateUpdateDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Name))
            return BadRequest(new { message = "El nombre es obligatorio." });

        var categoryExists = await db.Categories.AnyAsync(c => c.Id == dto.CategoryId);
        if (!categoryExists)
            return BadRequest(new { message = "La categoría no existe." });

        var slug = await UniqueSlugAsync(SlugHelper.ToSlug(dto.Name));
        var item = new SubCategory
        {
            Name = dto.Name.Trim(),
            Slug = slug,
            CategoryId = dto.CategoryId,
            SortOrder = dto.SortOrder,
            IsActive = dto.IsActive
        };
        db.SubCategories.Add(item);
        await db.SaveChangesAsync();
        return Ok(Map(item));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPut("{id:int}")]
    public async Task<ActionResult<SubCategoryDto>> Update(int id, [FromBody] SubCategoryCreateUpdateDto dto)
    {
        var item = await db.SubCategories.FirstOrDefaultAsync(s => s.Id == id);
        if (item == null) return NotFound();

        if (string.IsNullOrWhiteSpace(dto.Name))
            return BadRequest(new { message = "El nombre es obligatorio." });

        var categoryExists = await db.Categories.AnyAsync(c => c.Id == dto.CategoryId);
        if (!categoryExists)
            return BadRequest(new { message = "La categoría no existe." });

        item.Name = dto.Name.Trim();
        item.Slug = await UniqueSlugAsync(SlugHelper.ToSlug(dto.Name), id);
        item.CategoryId = dto.CategoryId;
        item.SortOrder = dto.SortOrder;
        item.IsActive = dto.IsActive;
        await db.SaveChangesAsync();
        return Ok(Map(item));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var item = await db.SubCategories.FirstOrDefaultAsync(s => s.Id == id);
        if (item == null) return NotFound();

        var products = await db.Products.Where(p => p.SubCategoryId == id).ToListAsync();
        foreach (var p in products)
            p.SubCategoryId = null;

        db.SubCategories.Remove(item);
        await db.SaveChangesAsync();
        return NoContent();
    }

    private async Task<string> UniqueSlugAsync(string baseSlug, int? excludeId = null)
    {
        var slug = string.IsNullOrWhiteSpace(baseSlug) ? "subcategoria" : baseSlug;
        var candidate = slug;
        var i = 2;
        while (await db.SubCategories.AnyAsync(s => s.Slug == candidate && (!excludeId.HasValue || s.Id != excludeId.Value)))
        {
            candidate = $"{slug}-{i}";
            i++;
        }
        return candidate;
    }

    private static SubCategoryDto Map(SubCategory s) =>
        new(s.Id, s.CategoryId, s.Name, s.Slug, s.SortOrder, s.IsActive);
}
