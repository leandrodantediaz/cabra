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
    public async Task<ActionResult<List<SubCategoryDto>>> GetAll([FromQuery] int? categoryId)
    {
        var query = db.SubCategories.AsQueryable();
        if (categoryId.HasValue)
            query = query.Where(s => s.CategoryId == categoryId);

        var items = await query.OrderBy(s => s.Name)
            .Select(s => new SubCategoryDto(s.Id, s.CategoryId, s.Name, s.Slug))
            .ToListAsync();

        return Ok(items);
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPost]
    public async Task<ActionResult<SubCategoryDto>> Create([FromBody] SubCategoryCreateUpdateDto dto)
    {
        var category = await db.Categories.FindAsync(dto.CategoryId);
        if (category == null) return BadRequest(new { message = "Categoría no encontrada." });

        var slug = $"{category.Slug}-{SlugHelper.ToSlug(dto.Name)}";
        if (await db.SubCategories.AnyAsync(s => s.Slug == slug))
            return BadRequest(new { message = "Ya existe esa subcategoría." });

        var sub = new SubCategory
        {
            Name = dto.Name.Trim(),
            Slug = slug,
            CategoryId = dto.CategoryId
        };
        db.SubCategories.Add(sub);
        await db.SaveChangesAsync();

        return Ok(new SubCategoryDto(sub.Id, sub.CategoryId, sub.Name, sub.Slug));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPut("{id:int}")]
    public async Task<ActionResult<SubCategoryDto>> Update(int id, [FromBody] SubCategoryCreateUpdateDto dto)
    {
        var sub = await db.SubCategories.Include(s => s.Category).FirstOrDefaultAsync(s => s.Id == id);
        if (sub == null) return NotFound();

        var category = await db.Categories.FindAsync(dto.CategoryId);
        if (category == null) return BadRequest(new { message = "Categoría no encontrada." });

        var slug = $"{category.Slug}-{SlugHelper.ToSlug(dto.Name)}";
        if (await db.SubCategories.AnyAsync(s => s.Slug == slug && s.Id != id))
            return BadRequest(new { message = "Ya existe esa subcategoría." });

        sub.Name = dto.Name.Trim();
        sub.Slug = slug;
        sub.CategoryId = dto.CategoryId;
        await db.SaveChangesAsync();

        return Ok(new SubCategoryDto(sub.Id, sub.CategoryId, sub.Name, sub.Slug));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var sub = await db.SubCategories.Include(s => s.Products).FirstOrDefaultAsync(s => s.Id == id);
        if (sub == null) return NotFound();

        if (sub.Products.Count > 0)
            return BadRequest(new { message = "No se puede eliminar: hay productos asignados." });

        db.SubCategories.Remove(sub);
        await db.SaveChangesAsync();
        return NoContent();
    }
}
