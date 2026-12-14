namespace Cabra.Api.Entities;

public class HomeMedia
{
    public int Id { get; set; }
    /// <summary>tiktok | youtube | instagram</summary>
    public string Platform { get; set; } = "tiktok";
    public string Title { get; set; } = string.Empty;
    /// <summary>URL final del iframe src (player/embed).</summary>
    public string EmbedUrl { get; set; } = string.Empty;
    public int SortOrder { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
