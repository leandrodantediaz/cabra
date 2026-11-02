namespace Cabra.Api.DTOs;

public record SubCategoryDto(int Id, int CategoryId, string Name, string Slug);

public record CategoryDto(int Id, string Name, string Slug, List<SubCategoryDto> SubCategories);

public record CategoryCreateUpdateDto(string Name);

public record SubCategoryCreateUpdateDto(string Name, int CategoryId);

public record ProductDto(
    int Id,
    string Name,
    string Code,
    decimal Price,
    decimal FinalPrice,
    int Stock,
    string? ImageUrl,
    string? ImageUrl2,
    string? ImageUrl3,
    string? Color1,
    string? Color2,
    string? Color3,
    string? Color4,
    bool HasOffer,
    decimal OfferPercent,
    bool IsActive,
    int SubCategoryId,
    string SubCategoryName,
    string SubCategorySlug,
    int CategoryId,
    string CategoryName,
    string CategorySlug);

public record ProductCreateUpdateDto(
    string Name,
    string Code,
    decimal Price,
    int Stock,
    string? Color1,
    string? Color2,
    string? Color3,
    string? Color4,
    bool HasOffer,
    decimal OfferPercent,
    bool IsActive,
    int SubCategoryId);
