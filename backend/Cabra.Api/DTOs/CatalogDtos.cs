namespace Cabra.Api.DTOs;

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
    bool IsActive);

public record ProductCreateUpdateDto(
    string Name,
    string Code,
    string? Color,
    string? Description,
    decimal Price,
    int Stock,
    List<int> AvailableSizes,
    bool IsActive);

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
