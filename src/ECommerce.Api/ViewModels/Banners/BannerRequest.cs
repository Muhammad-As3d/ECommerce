using ECommerce.Domain.Enums;

namespace ECommerce.Api.ViewModels.Banners;

public record BannerRequest(
    string TitleAr,
    string TitleEn,
    string? SubtitleAr,
    string? SubtitleEn,
    IFormFile ImageAr,
    IFormFile ImageEn,
    IFormFile? MobileImageAr,
    IFormFile? MobileImageEn,
    BannerPosition Position,
    int DisplayOrder,
    bool IsActive,
    DateTimeOffset? StartsOn,
    DateTimeOffset? EndsOn);
