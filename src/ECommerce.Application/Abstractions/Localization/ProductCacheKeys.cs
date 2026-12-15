namespace ECommerce.Application.Abstractions.Localization;

// The cached ProductResponse is already translated, so every language gets its own key.
public static class ProductCacheKeys
{
    public static string Get(Guid id) => $"product:{id}:{CurrentLanguage.Code}";

    public static string[] AllLanguages(Guid id) => [$"product:{id}:en", $"product:{id}:ar"];
}
