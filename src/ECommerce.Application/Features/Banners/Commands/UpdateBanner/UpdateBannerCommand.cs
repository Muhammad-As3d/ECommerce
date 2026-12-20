using ECommerce.Application.Features.Banners.Common;
using Microsoft.AspNetCore.Http;

namespace ECommerce.Application.Features.Banners.Commands.UpdateBanner;

// A null picture means "keep the current one".
// The mobile pictures are optional, so RemoveMobileImage* is how the admin takes one away.
public record UpdateBannerCommand(
    Guid Id,
    string TitleAr,
    string TitleEn,
    string? SubtitleAr,
    string? SubtitleEn,
    IFormFile? ImageAr,
    IFormFile? ImageEn,
    IFormFile? MobileImageAr,
    IFormFile? MobileImageEn,
    bool RemoveMobileImageAr,
    bool RemoveMobileImageEn,
    BannerPosition Position,
    int DisplayOrder,
    bool IsActive,
    DateTimeOffset? StartsOn,
    DateTimeOffset? EndsOn
) : IRequest<Result>, IBannerDetails;
