using Microsoft.EntityFrameworkCore;
using Cabra.Api.DTOs;
using Cabra.Api.Entities;

namespace Cabra.Api.Services;

public static class ProductMapper
{
    public static ProductDto ToDto(Product p) => new(
        p.Id,
        p.Name,
        p.Code,
        p.Price,
        p.FinalPrice,
        p.Stock,
        p.ImageUrl,
        p.ImageUrl2,
        p.ImageUrl3,
        p.Color1,
        p.Color2,
        p.Color3,
        p.Color4,
        p.HasOffer,
        p.OfferPercent,
        p.IsActive,
        p.SubCategoryId,
        p.SubCategory.Name,
        p.SubCategory.Slug,
        p.SubCategory.CategoryId,
        p.SubCategory.Category.Name,
        p.SubCategory.Category.Slug);

    public static IQueryable<Product> WithIncludes(this IQueryable<Product> query) =>
        query.Include(p => p.SubCategory).ThenInclude(s => s.Category);
}
