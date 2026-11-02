namespace Cabra.Api.Entities;

public class SubCategory
{
    public int Id { get; set; }
    public int CategoryId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public Category Category { get; set; } = null!;
    public ICollection<Product> Products { get; set; } = [];
}
