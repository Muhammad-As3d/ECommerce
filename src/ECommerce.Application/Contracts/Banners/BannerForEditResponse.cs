namespace ECommerce.Application.Contracts.Banners;

// Everything the edit form needs. The mobile pictures stay null when there are none.
public record BannerForEditResponse(
    Guid Id,
    string TitleAr,
    string TitleEn,
    string? SubtitleAr,
    string? SubtitleEn,
    string ImageUrlAr,
    string ImageUrlEn,
    string? MobileImageUrlAr,
    string? MobileImageUrlEn,
    BannerPosition Position,
    int DisplayOrder,
    bool IsActive,
    DateTimeOffset? StartsOn,
    DateTimeOffset? EndsOn
);
