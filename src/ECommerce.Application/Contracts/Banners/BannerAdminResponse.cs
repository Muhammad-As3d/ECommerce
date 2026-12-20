namespace ECommerce.Application.Contracts.Banners;

// Both languages + the status, for the dashboard list.
public record BannerAdminResponse(
    Guid Id,
    string TitleEn,
    string TitleAr,
    string ImageUrlEn,
    string ImageUrlAr,
    BannerPosition Position,
    int DisplayOrder,
    bool IsActive,
    DateTimeOffset? StartsOn,
    DateTimeOffset? EndsOn
);
