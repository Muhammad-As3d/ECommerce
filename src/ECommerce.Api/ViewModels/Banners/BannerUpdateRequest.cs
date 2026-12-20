using ECommerce.Domain.Enums;

namespace ECommerce.Api.ViewModels.Banners;

// Same as BannerRequest, but a picture that is not sent stays as it is.
public record BannerUpdateRequest(
    string TitleAr,
    string TitleEn,
    string? SubtitleAr,
    string? SubtitleEn,
    IFormFile? ImageAr,
    IFormFile? ImageEn,
    IFormFile? MobileImageAr,
    IFormFile? MobileImageEn,
    BannerPosition Position,
    int DisplayOrder,
    bool IsActive,
    DateTimeOffset? StartsOn,
    DateTimeOffset? EndsOn,
    bool RemoveMobileImageAr = false,
    bool RemoveMobileImageEn = false);
