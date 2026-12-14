namespace Cabra.Api.DTOs;

public record SubCategoryDto(int Id, int CategoryId, string Name, string Slug, int SortOrder, bool IsActive);

public record CategoryDto(int Id, string Name, string Slug, int SortOrder, bool IsActive, List<SubCategoryDto> SubCategories);

public record CategoryCreateUpdateDto(string Name, int SortOrder = 0, bool IsActive = true);

public record SubCategoryCreateUpdateDto(string Name, int CategoryId, int SortOrder = 0, bool IsActive = true);

public record ProductDto(
    int Id,
    string Name,
    string Code,
    string? Color,
    string? Description,
    decimal Price,
    int Stock,
    List<int> AvailableSizes,
    string? ImageUrl,
    string? ImageUrl2,
    string? ImageUrl3,
    string? ImageUrl4,
    string? ImageUrl5,
    bool IsActive,
    int? SubCategoryId,
    string? SubCategoryName,
    string? SubCategorySlug,
    int? CategoryId,
    string? CategoryName,
    string? CategorySlug);

public record ProductCreateUpdateDto(
    string Name,
    string Code,
    string? Color,
    string? Description,
    decimal Price,
    int Stock,
    List<int> AvailableSizes,
    bool IsActive,
    int? SubCategoryId);

public record OfferDto(
    int Id,
    string Title,
    string Description,
    string? ImageUrl,
    bool IsActive,
    DateTime CreatedAt);

public record OfferCreateUpdateDto(
    string Title,
    string Description,
    bool IsActive);

public record ContactMessageDto(
    int Id,
    string Name,
    string Email,
    string? Phone,
    string Message,
    bool IsRead,
    DateTime CreatedAt);

public record ContactCreateDto(
    string Name,
    string Email,
    string? Phone,
    string Message);

public record HomeMediaDto(
    int Id,
    string Platform,
    string Title,
    string EmbedUrl,
    int SortOrder,
    bool IsActive,
    DateTime CreatedAt);

public record HomeMediaCreateUpdateDto(
    string Platform,
    string Title,
    string UrlOrEmbed,
    int SortOrder = 0,
    bool IsActive = true);

public record SiteSettingsDto(
    string WhatsAppNumber,
    string WhatsAppDisplay,
    string InstagramUrl,
    string TikTokUrl,
    string FacebookUrl,
    string MapsUrl,
    string MapsEmbed,
    string MapsLabel);

public record SiteSettingsUpdateDto(
    string WhatsAppNumber,
    string WhatsAppDisplay,
    string InstagramUrl,
    string TikTokUrl,
    string FacebookUrl,
    string MapsUrl,
    string MapsEmbed,
    string MapsLabel);
