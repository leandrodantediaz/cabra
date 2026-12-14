using Cabra.Api.DTOs;
using Cabra.Api.Entities;

namespace Cabra.Api.Services;

public static class ProductMapper
{
    public static List<int> ParseSizes(string? raw) =>
        string.IsNullOrWhiteSpace(raw)
            ? []
            : raw.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                .Select(s => int.TryParse(s, out var n) ? n : (int?)null)
                .Where(n => n.HasValue)
                .Select(n => n!.Value)
                .Distinct()
                .OrderBy(n => n)
                .ToList();

    public static string SerializeSizes(IEnumerable<int>? sizes) =>
        sizes == null
            ? string.Empty
            : string.Join(",", sizes.Where(s => s > 0).Distinct().OrderBy(s => s));

    public static ProductDto ToDto(Product p) => new(
        p.Id,
        p.Name,
        p.Code,
        p.Color,
        p.Description,
        p.Price,
        p.Stock,
        ParseSizes(p.AvailableSizes),
        p.ImageUrl,
        p.ImageUrl2,
        p.ImageUrl3,
        p.ImageUrl4,
        p.ImageUrl5,
        p.IsActive,
        p.SubCategoryId,
        p.SubCategory?.Name,
        p.SubCategory?.Slug,
        p.SubCategory?.CategoryId,
        p.SubCategory?.Category?.Name,
        p.SubCategory?.Category?.Slug);
}
