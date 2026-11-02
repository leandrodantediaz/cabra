namespace Cabra.Api.Entities;

public class Product
{
    public int Id { get; set; }
    public int SubCategoryId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int Stock { get; set; }
    public string? ImageUrl { get; set; }
    public string? ImageUrl2 { get; set; }
    public string? ImageUrl3 { get; set; }
    public string? Color1 { get; set; }
    public string? Color2 { get; set; }
    public string? Color3 { get; set; }
    public string? Color4 { get; set; }
    public bool HasOffer { get; set; }
    public decimal OfferPercent { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public SubCategory SubCategory { get; set; } = null!;

    public decimal FinalPrice => HasOffer && OfferPercent > 0
        ? Math.Round(Price * (1 - OfferPercent / 100m), 2)
        : Price;
}
