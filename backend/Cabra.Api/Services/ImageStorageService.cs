namespace Cabra.Api.Services;

public class ImageStorageService(IWebHostEnvironment env)
{
    public async Task<string> SaveImageAsync(IFormFile file, string folder)
    {
        var allowed = new[] { ".jpg", ".jpeg", ".png", ".webp" };
        var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!allowed.Contains(ext))
            throw new InvalidOperationException("Formato de imagen no permitido.");

        if (file.Length > 5 * 1024 * 1024)
            throw new InvalidOperationException("La imagen no puede superar 5 MB.");

        var uploadPath = Path.Combine(env.WebRootPath, "uploads", folder);
        Directory.CreateDirectory(uploadPath);
        var fileName = $"{Guid.NewGuid()}{ext}";
        var fullPath = Path.Combine(uploadPath, fileName);

        await using var stream = new FileStream(fullPath, FileMode.Create);
        await file.CopyToAsync(stream);

        return $"/uploads/{folder}/{fileName}";
    }

    public Task<string> SaveProductImageAsync(IFormFile file) =>
        SaveImageAsync(file, "products");

    public Task<string> SaveOfferImageAsync(IFormFile file) =>
        SaveImageAsync(file, "offers");

    public void DeleteIfExists(string? imageUrl)
    {
        if (string.IsNullOrEmpty(imageUrl)) return;
        var relative = imageUrl.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
        var fullPath = Path.Combine(env.WebRootPath, relative);
        if (File.Exists(fullPath)) File.Delete(fullPath);
    }
}
