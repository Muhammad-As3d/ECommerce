namespace ECommerce.Application.Abstractions.Constants;

public static class FileSettings
{
    public static readonly string[] AllowedImagesExtensions = [".jpg", ".jpeg", ".png", ".webp", ".avif"];

    public const int MaxImageSizeInMB = 5;
    public const long MaxImageSizeInBytes = MaxImageSizeInMB * 1024 * 1024;
}
