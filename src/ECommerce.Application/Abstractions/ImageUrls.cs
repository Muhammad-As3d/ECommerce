namespace ECommerce.Application.Abstractions;

public static class ImageUrls
{
    private static string _baseUrl = string.Empty;

    public static void Configure(string? baseUrl) => _baseUrl = baseUrl?.TrimEnd('/') ?? string.Empty;

    public static string ToPublicImageUrl(string? imagePath)
    {
        if (string.IsNullOrWhiteSpace(imagePath))
            return string.Empty;

        var path = imagePath.Replace('\\', '/');
        var fileName = path[(path.LastIndexOf('/') + 1)..];

        return $"{_baseUrl}/Images/{fileName}";
    }
}
