using Microsoft.EntityFrameworkCore;
using Cabra.Api.Data;
using Cabra.Api.DTOs;
using Cabra.Api.Entities;

namespace Cabra.Api.Services;

public static class SiteSettingKeys
{
    public const string WhatsAppNumber = "WhatsAppNumber";
    public const string WhatsAppDisplay = "WhatsAppDisplay";
    public const string InstagramUrl = "InstagramUrl";
    public const string TikTokUrl = "TikTokUrl";
    public const string FacebookUrl = "FacebookUrl";
    public const string MapsUrl = "MapsUrl";
    public const string MapsEmbed = "MapsEmbed";
    public const string MapsLabel = "MapsLabel";
}

public class SiteSettingsService(ApplicationDbContext db)
{
    public static readonly Dictionary<string, string> Defaults = new()
    {
        [SiteSettingKeys.WhatsAppNumber] = "5491121651188",
        [SiteSettingKeys.WhatsAppDisplay] = "+54 9 11 2165-1188",
        [SiteSettingKeys.InstagramUrl] = "https://www.instagram.com/cabra.argentina/",
        [SiteSettingKeys.TikTokUrl] = "https://www.tiktok.com/@cabra.argentina",
        [SiteSettingKeys.FacebookUrl] = "",
        [SiteSettingKeys.MapsUrl] = "https://maps.app.goo.gl/yT9LSbKFtcYTqPzp8",
        [SiteSettingKeys.MapsEmbed] = "https://maps.google.com/maps?q=-34.6931444,-58.380095&hl=es&z=16&output=embed",
        [SiteSettingKeys.MapsLabel] = "Elizalde 535, Gerli",
    };

    public async Task EnsureDefaultsAsync()
    {
        var existing = await db.SiteSettings.Select(s => s.Key).ToListAsync();
        foreach (var (key, value) in Defaults)
        {
            if (existing.Contains(key)) continue;
            db.SiteSettings.Add(new SiteSetting { Key = key, Value = value });
        }
        await db.SaveChangesAsync();
    }

    public async Task<SiteSettingsDto> GetAsync()
    {
        await EnsureDefaultsAsync();
        var map = await db.SiteSettings.ToDictionaryAsync(s => s.Key, s => s.Value);
        string Get(string key) => map.TryGetValue(key, out var v) ? v : Defaults.GetValueOrDefault(key, "");

        return new SiteSettingsDto(
            Get(SiteSettingKeys.WhatsAppNumber),
            Get(SiteSettingKeys.WhatsAppDisplay),
            Get(SiteSettingKeys.InstagramUrl),
            Get(SiteSettingKeys.TikTokUrl),
            Get(SiteSettingKeys.FacebookUrl),
            Get(SiteSettingKeys.MapsUrl),
            Get(SiteSettingKeys.MapsEmbed),
            Get(SiteSettingKeys.MapsLabel));
    }

    public async Task<SiteSettingsDto> UpdateAsync(SiteSettingsUpdateDto dto)
    {
        await EnsureDefaultsAsync();
        var updates = new Dictionary<string, string>
        {
            [SiteSettingKeys.WhatsAppNumber] = NormalizeWhatsApp(dto.WhatsAppNumber),
            [SiteSettingKeys.WhatsAppDisplay] = dto.WhatsAppDisplay?.Trim() ?? "",
            [SiteSettingKeys.InstagramUrl] = dto.InstagramUrl?.Trim() ?? "",
            [SiteSettingKeys.TikTokUrl] = dto.TikTokUrl?.Trim() ?? "",
            [SiteSettingKeys.FacebookUrl] = dto.FacebookUrl?.Trim() ?? "",
            [SiteSettingKeys.MapsUrl] = dto.MapsUrl?.Trim() ?? "",
            [SiteSettingKeys.MapsEmbed] = dto.MapsEmbed?.Trim() ?? "",
            [SiteSettingKeys.MapsLabel] = dto.MapsLabel?.Trim() ?? "",
        };

        var settings = await db.SiteSettings.ToListAsync();
        foreach (var (key, value) in updates)
        {
            var row = settings.FirstOrDefault(s => s.Key == key);
            if (row == null)
                db.SiteSettings.Add(new SiteSetting { Key = key, Value = value });
            else
                row.Value = value;
        }

        await db.SaveChangesAsync();
        return await GetAsync();
    }

    private static string NormalizeWhatsApp(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw)) return "";
        var digits = new string(raw.Where(char.IsDigit).ToArray());
        return digits;
    }
}
