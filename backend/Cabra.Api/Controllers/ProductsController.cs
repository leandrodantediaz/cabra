using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Cabra.Api.Constants;
using Cabra.Api.Data;
using Cabra.Api.DTOs;
using Cabra.Api.Entities;
using Cabra.Api.Services;

namespace Cabra.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController(
    ApplicationDbContext db,
    ImageStorageService imageStorage) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<ProductDto>>> GetAll(
        [FromQuery] string? search,
        [FromQuery] string? sort,
        [FromQuery] string? category,
        [FromQuery] string? subcategory,
        [FromQuery] bool includeInactive = false)
    {
        var query = db.Products
            .Include(p => p.SubCategory)!
            .ThenInclude(s => s!.Category)
            .AsQueryable();

        if (!includeInactive)
            query = query.Where(p => p.IsActive);

        if (!string.IsNullOrWhiteSpace(category))
        {
            var cat = category.Trim().ToLower();
            query = query.Where(p =>
                p.SubCategory != null &&
                p.SubCategory.Category != null &&
                p.SubCategory.Category.IsActive &&
                (p.SubCategory.Category.Slug == cat || p.SubCategory.Category.Name.ToLower() == cat));
        }

        if (!string.IsNullOrWhiteSpace(subcategory))
        {
            var sub = subcategory.Trim().ToLower();
            query = query.Where(p =>
                p.SubCategory != null &&
                p.SubCategory.IsActive &&
                (p.SubCategory.Slug == sub || p.SubCategory.Name.ToLower() == sub));
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(p =>
                p.Name.ToLower().Contains(term) ||
                p.Code.ToLower().Contains(term) ||
                (p.Color != null && p.Color.ToLower().Contains(term)));
        }

        query = sort?.ToLower() switch
        {
            "priceasc" => query.OrderBy(p => p.Price),
            "pricedesc" => query.OrderByDescending(p => p.Price),
            _ => query.OrderByDescending(p => p.CreatedAt)
        };

        var products = await query.ToListAsync();
        return Ok(products.Select(ProductMapper.ToDto).ToList());
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ProductDto>> GetById(int id)
    {
        var product = await db.Products
            .Include(p => p.SubCategory)!
            .ThenInclude(s => s!.Category)
            .FirstOrDefaultAsync(p => p.Id == id);
        if (product == null || (!product.IsActive && !User.IsInRole(AppRoles.Admin)))
            return NotFound();

        return Ok(ProductMapper.ToDto(product));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPost]
    public async Task<ActionResult<ProductDto>> Create([FromBody] ProductCreateUpdateDto dto)
    {
        if (dto.SubCategoryId.HasValue)
        {
            var exists = await db.SubCategories.AnyAsync(s => s.Id == dto.SubCategoryId.Value);
            if (!exists) return BadRequest(new { message = "La subcategoría no existe." });
        }

        var product = MapFromDto(new Product(), dto);
        db.Products.Add(product);
        await db.SaveChangesAsync();

        await db.Entry(product).Reference(p => p.SubCategory).LoadAsync();
        if (product.SubCategory != null)
            await db.Entry(product.SubCategory).Reference(s => s.Category).LoadAsync();

        return Ok(ProductMapper.ToDto(product));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPut("{id:int}")]
    public async Task<ActionResult<ProductDto>> Update(int id, [FromBody] ProductCreateUpdateDto dto)
    {
        var product = await db.Products
            .Include(p => p.SubCategory)!
            .ThenInclude(s => s!.Category)
            .FirstOrDefaultAsync(p => p.Id == id);
        if (product == null) return NotFound();

        if (dto.SubCategoryId.HasValue)
        {
            var exists = await db.SubCategories.AnyAsync(s => s.Id == dto.SubCategoryId.Value);
            if (!exists) return BadRequest(new { message = "La subcategoría no existe." });
        }

        MapFromDto(product, dto);
        await db.SaveChangesAsync();

        await db.Entry(product).Reference(p => p.SubCategory).LoadAsync();
        if (product.SubCategory != null)
            await db.Entry(product.SubCategory).Reference(s => s.Category).LoadAsync();

        return Ok(ProductMapper.ToDto(product));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var product = await db.Products.FindAsync(id);
        if (product == null) return NotFound();

        DeleteProductImages(product);
        db.Products.Remove(product);
        await db.SaveChangesAsync();
        return NoContent();
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPost("{id:int}/image")]
    [RequestSizeLimit(5 * 1024 * 1024)]
    public async Task<ActionResult<ProductDto>> UploadImage(int id, IFormFile file, [FromQuery] int slot = 1)
    {
        if (slot is < 1 or > 5)
            return BadRequest(new { message = "El slot de imagen debe ser entre 1 y 5." });

        var product = await db.Products
            .Include(p => p.SubCategory)!
            .ThenInclude(s => s!.Category)
            .FirstOrDefaultAsync(p => p.Id == id);
        if (product == null) return NotFound();

        var current = GetImageUrl(product, slot);
        imageStorage.DeleteIfExists(current);
        var saved = await imageStorage.SaveProductImageAsync(file);
        SetImageUrl(product, slot, saved);
        await db.SaveChangesAsync();

        return Ok(ProductMapper.ToDto(product));
    }

    private static string? GetImageUrl(Product product, int slot) => slot switch
    {
        2 => product.ImageUrl2,
        3 => product.ImageUrl3,
        4 => product.ImageUrl4,
        5 => product.ImageUrl5,
        _ => product.ImageUrl
    };

    private static void SetImageUrl(Product product, int slot, string url)
    {
        switch (slot)
        {
            case 2: product.ImageUrl2 = url; break;
            case 3: product.ImageUrl3 = url; break;
            case 4: product.ImageUrl4 = url; break;
            case 5: product.ImageUrl5 = url; break;
            default: product.ImageUrl = url; break;
        }
    }

    private void DeleteProductImages(Product product)
    {
        imageStorage.DeleteIfExists(product.ImageUrl);
        imageStorage.DeleteIfExists(product.ImageUrl2);
        imageStorage.DeleteIfExists(product.ImageUrl3);
        imageStorage.DeleteIfExists(product.ImageUrl4);
        imageStorage.DeleteIfExists(product.ImageUrl5);
    }

    private static Product MapFromDto(Product product, ProductCreateUpdateDto dto)
    {
        product.Name = dto.Name.Trim();
        product.Code = dto.Code.Trim();
        product.Color = string.IsNullOrWhiteSpace(dto.Color) ? null : dto.Color.Trim();
        product.Description = string.IsNullOrWhiteSpace(dto.Description) ? null : dto.Description.Trim();
        product.Price = dto.Price;
        product.Stock = dto.Stock;
        product.AvailableSizes = ProductMapper.SerializeSizes(dto.AvailableSizes);
        product.IsActive = dto.IsActive;
        product.SubCategoryId = dto.SubCategoryId is > 0 ? dto.SubCategoryId : null;
        return product;
    }
}
