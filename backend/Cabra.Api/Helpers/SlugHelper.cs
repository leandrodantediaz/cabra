using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;

namespace Cabra.Api.Helpers;

public static partial class SlugHelper
{
    public static string ToSlug(string text)
    {
        if (string.IsNullOrWhiteSpace(text)) return string.Empty;

        var normalized = text.Normalize(NormalizationForm.FormD);
        var sb = new StringBuilder();
        foreach (var c in normalized)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(c) != UnicodeCategory.NonSpacingMark)
                sb.Append(c);
        }

        var slug = sb.ToString().Normalize(NormalizationForm.FormC).ToLowerInvariant();
        slug = MyRegex().Replace(slug, "-");
        slug = Regex.Replace(slug, @"[^a-z0-9\-]", "");
        slug = Regex.Replace(slug, @"-+", "-").Trim('-');
        return slug;
    }

    [GeneratedRegex(@"\s+")]
    private static partial Regex MyRegex();
}
