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
        [FromQuery] string? category,
        [FromQuery] string? subCategory,
        [FromQuery] string? search,
        [FromQuery] bool? onSale,
        [FromQuery] string? sort,
        [FromQuery] bool includeInactive = false)
    {
        var query = db.Products.AsQueryable();

        if (!includeInactive)
            query = query.Where(p => p.IsActive);

        if (!string.IsNullOrWhiteSpace(category))
            query = query.Where(p => p.SubCategory.Category.Slug == category);

        if (!string.IsNullOrWhiteSpace(subCategory))
            query = query.Where(p => p.SubCategory.Slug == subCategory);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(p =>
                p.Name.ToLower().Contains(term) ||
                p.Code.ToLower().Contains(term));
        }

        if (onSale == true)
            query = query.Where(p => p.HasOffer && p.OfferPercent > 0);

        query = sort?.ToLower() switch
        {
            "offer" or "offerdesc" => query.OrderByDescending(p => p.OfferPercent),
            "priceasc" => query.OrderBy(p => p.Price),
            "pricedesc" => query.OrderByDescending(p => p.Price),
            _ => query.OrderByDescending(p => p.CreatedAt)
        };

        var products = await query.WithIncludes().ToListAsync();
        return Ok(products.Select(ProductMapper.ToDto).ToList());
    }

    [HttpGet("offers")]
    public async Task<ActionResult<List<ProductDto>>> GetOffers()
    {
        var products = await db.Products
            .Where(p => p.IsActive && p.HasOffer && p.OfferPercent > 0)
            .OrderByDescending(p => p.OfferPercent)
            .WithIncludes()
            .ToListAsync();

        return Ok(products.Select(ProductMapper.ToDto).ToList());
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ProductDto>> GetById(int id)
    {
        var product = await db.Products.WithIncludes().FirstOrDefaultAsync(p => p.Id == id);
        if (product == null || (!product.IsActive && !User.IsInRole(AppRoles.Admin)))
            return NotFound();

        return Ok(ProductMapper.ToDto(product));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPost]
    public async Task<ActionResult<ProductDto>> Create([FromBody] ProductCreateUpdateDto dto)
    {
        if (!await db.SubCategories.AnyAsync(s => s.Id == dto.SubCategoryId))
            return BadRequest(new { message = "Subcategoría no encontrada." });

        var product = MapFromDto(new Product(), dto);
        db.Products.Add(product);
        await db.SaveChangesAsync();

        await db.Entry(product).Reference(p => p.SubCategory).LoadAsync();
        await db.Entry(product.SubCategory).Reference(s => s.Category).LoadAsync();

        return Ok(ProductMapper.ToDto(product));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPut("{id:int}")]
    public async Task<ActionResult<ProductDto>> Update(int id, [FromBody] ProductCreateUpdateDto dto)
    {
        var product = await db.Products.WithIncludes().FirstOrDefaultAsync(p => p.Id == id);
        if (product == null) return NotFound();

        if (!await db.SubCategories.AnyAsync(s => s.Id == dto.SubCategoryId))
            return BadRequest(new { message = "Subcategoría no encontrada." });

        MapFromDto(product, dto);
        await db.SaveChangesAsync();

        await db.Entry(product).Reference(p => p.SubCategory).LoadAsync();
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
        if (slot is < 1 or > 3)
            return BadRequest(new { message = "El slot de imagen debe ser 1, 2 o 3." });

        var product = await db.Products.WithIncludes().FirstOrDefaultAsync(p => p.Id == id);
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
        _ => product.ImageUrl
    };

    private static void SetImageUrl(Product product, int slot, string url)
    {
        switch (slot)
        {
            case 2: product.ImageUrl2 = url; break;
            case 3: product.ImageUrl3 = url; break;
            default: product.ImageUrl = url; break;
        }
    }

    private void DeleteProductImages(Product product)
    {
        imageStorage.DeleteIfExists(product.ImageUrl);
        imageStorage.DeleteIfExists(product.ImageUrl2);
        imageStorage.DeleteIfExists(product.ImageUrl3);
    }

    private static Product MapFromDto(Product product, ProductCreateUpdateDto dto)
    {
        product.Name = dto.Name.Trim();
        product.Code = dto.Code.Trim();
        product.Price = dto.Price;
        product.Stock = dto.Stock;
        product.Color1 = string.IsNullOrWhiteSpace(dto.Color1) ? null : dto.Color1.Trim();
        product.Color2 = string.IsNullOrWhiteSpace(dto.Color2) ? null : dto.Color2.Trim();
        product.Color3 = string.IsNullOrWhiteSpace(dto.Color3) ? null : dto.Color3.Trim();
        product.Color4 = string.IsNullOrWhiteSpace(dto.Color4) ? null : dto.Color4.Trim();
        product.HasOffer = dto.HasOffer;
        product.OfferPercent = dto.HasOffer ? dto.OfferPercent : 0;
        product.IsActive = dto.IsActive;
        product.SubCategoryId = dto.SubCategoryId;
        return product;
    }
}
