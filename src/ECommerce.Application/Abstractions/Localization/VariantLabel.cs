namespace ECommerce.Application.Abstractions.Localization;

// "Medium - Spiced - 250 g"  /  "وسط - محوج - 250 جم"
public static class VariantLabel
{
    public static string Current(RoastLevel? roast, BlendType? blend, int weightGrams) =>
        CurrentLanguage.IsArabic ? Ar(roast, blend, weightGrams) : En(roast, blend, weightGrams);

    public static string En(RoastLevel? roast, BlendType? blend, int weightGrams) =>
        Join(roast?.ToString(), blend?.ToString(), $"{weightGrams} g");

    public static string Ar(RoastLevel? roast, BlendType? blend, int weightGrams) =>
        Join(
            roast switch
            {
                RoastLevel.Light => "فاتح",
                RoastLevel.Medium => "وسط",
                RoastLevel.Dark => "غامق",
                _ => null
            },
            blend switch
            {
                BlendType.Plain => "سادة",
                BlendType.Spiced => "محوج",
                _ => null
            },
            $"{weightGrams} جم");

    private static string Join(params string?[] parts) =>
        string.Join(" - ", parts.Where(x => x is not null));
}
