using System.Text.RegularExpressions;

namespace Cabra.Api.Services;

public static class MediaEmbedHelper
{
    public static string NormalizePlatform(string? platform)
    {
        var p = (platform ?? "").Trim().ToLowerInvariant();
        return p switch
        {
            "youtube" or "yt" => "youtube",
            "instagram" or "ig" => "instagram",
            _ => "tiktok"
        };
    }

    public static string? ToEmbedUrl(string platform, string? input)
    {
        if (string.IsNullOrWhiteSpace(input)) return null;
        var raw = input.Trim();

        // If they pasted a full iframe, extract src
        var iframeSrc = Regex.Match(raw, "src\\s*=\\s*\"([^\"]+)\"", RegexOptions.IgnoreCase);
        if (iframeSrc.Success) raw = iframeSrc.Groups[1].Value;

        return platform switch
        {
            "youtube" => ToYouTubeEmbed(raw),
            "instagram" => ToInstagramEmbed(raw),
            _ => ToTikTokEmbed(raw)
        };
    }

    private static string? ToYouTubeEmbed(string raw)
    {
        if (raw.Contains("youtube.com/embed/", StringComparison.OrdinalIgnoreCase))
            return raw.Split('?')[0];

        var watch = Regex.Match(raw, @"[?&]v=([a-zA-Z0-9_-]{6,})");
        if (watch.Success) return $"https://www.youtube.com/embed/{watch.Groups[1].Value}";

        var shortUrl = Regex.Match(raw, @"youtu\.be/([a-zA-Z0-9_-]{6,})");
        if (shortUrl.Success) return $"https://www.youtube.com/embed/{shortUrl.Groups[1].Value}";

        var shorts = Regex.Match(raw, @"youtube\.com/shorts/([a-zA-Z0-9_-]{6,})");
        if (shorts.Success) return $"https://www.youtube.com/embed/{shorts.Groups[1].Value}";

        return null;
    }

    private static string? ToTikTokEmbed(string raw)
    {
        if (raw.Contains("tiktok.com/player/v1/", StringComparison.OrdinalIgnoreCase))
            return raw;

        var id = Regex.Match(raw, @"tiktok\.com/.*/video/(\d+)");
        if (!id.Success) id = Regex.Match(raw, @"/video/(\d+)");
        if (!id.Success) return null;

        return $"https://www.tiktok.com/player/v1/{id.Groups[1].Value}?embed_from=webapp_share&music_info=1&description=1&autoplay=0&muted=1";
    }

    private static string? ToInstagramEmbed(string raw)
    {
        if (raw.Contains("/embed", StringComparison.OrdinalIgnoreCase))
            return raw.TrimEnd('/') + (raw.Contains('?') ? "" : "");

        var post = Regex.Match(raw, @"instagram\.com/(p|reel|tv)/([A-Za-z0-9_-]+)");
        if (!post.Success) return null;
        return $"https://www.instagram.com/{post.Groups[1].Value}/{post.Groups[2].Value}/embed";
    }
}
