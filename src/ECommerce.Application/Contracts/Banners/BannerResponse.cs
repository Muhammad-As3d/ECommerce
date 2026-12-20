namespace ECommerce.Application.Contracts.Banners;

public record BannerResponse(
    Guid Id,
    string Title,
    string? Subtitle,
    string ImageUrl,
    string MobileImageUrl,
    BannerPosition Position,
    int DisplayOrder
);
