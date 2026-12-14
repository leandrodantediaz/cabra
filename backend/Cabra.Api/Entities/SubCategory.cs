namespace Cabra.Api.Entities;

public class SubCategory
{
    public int Id { get; set; }
    public int CategoryId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public int SortOrder { get; set; }
    public bool IsActive { get; set; } = true;
    public Category Category { get; set; } = null!;
    public List<Product> Products { get; set; } = [];
}
