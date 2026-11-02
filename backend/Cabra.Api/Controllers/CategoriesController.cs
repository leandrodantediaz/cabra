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
    public async Task<ActionResult<List<CategoryDto>>> GetAll()
    {
        var items = await db.Categories
            .Include(c => c.SubCategories)
            .OrderBy(c => c.Name)
            .Select(c => new CategoryDto(
                c.Id,
                c.Name,
                c.Slug,
                c.SubCategories.OrderBy(s => s.Name)
                    .Select(s => new SubCategoryDto(s.Id, s.CategoryId, s.Name, s.Slug))
                    .ToList()))
            .ToListAsync();

        return Ok(items);
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPost]
    public async Task<ActionResult<CategoryDto>> Create([FromBody] CategoryCreateUpdateDto dto)
    {
        var slug = SlugHelper.ToSlug(dto.Name);
        if (await db.Categories.AnyAsync(c => c.Slug == slug))
            return BadRequest(new { message = "Ya existe una categoría con ese nombre." });

        var category = new Category { Name = dto.Name.Trim(), Slug = slug };
        db.Categories.Add(category);
        await db.SaveChangesAsync();

        return Ok(new CategoryDto(category.Id, category.Name, category.Slug, []));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPut("{id:int}")]
    public async Task<ActionResult<CategoryDto>> Update(int id, [FromBody] CategoryCreateUpdateDto dto)
    {
        var category = await db.Categories.Include(c => c.SubCategories).FirstOrDefaultAsync(c => c.Id == id);
        if (category == null) return NotFound();

        var slug = SlugHelper.ToSlug(dto.Name);
        if (await db.Categories.AnyAsync(c => c.Slug == slug && c.Id != id))
            return BadRequest(new { message = "Ya existe una categoría con ese nombre." });

        category.Name = dto.Name.Trim();
        category.Slug = slug;
        await db.SaveChangesAsync();

        return Ok(MapCategory(category));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var category = await db.Categories.Include(c => c.SubCategories).ThenInclude(s => s.Products)
            .FirstOrDefaultAsync(c => c.Id == id);
        if (category == null) return NotFound();

        if (category.SubCategories.Any(s => s.Products.Count > 0))
            return BadRequest(new { message = "No se puede eliminar: hay productos en sus subcategorías." });

        if (category.SubCategories.Count > 0)
            return BadRequest(new { message = "Eliminá primero las subcategorías." });

        db.Categories.Remove(category);
        await db.SaveChangesAsync();
        return NoContent();
    }

    private static CategoryDto MapCategory(Category c) => new(
        c.Id, c.Name, c.Slug,
        c.SubCategories.OrderBy(s => s.Name)
            .Select(s => new SubCategoryDto(s.Id, s.CategoryId, s.Name, s.Slug)).ToList());
}
