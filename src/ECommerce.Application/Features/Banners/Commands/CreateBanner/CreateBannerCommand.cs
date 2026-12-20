using ECommerce.Application.Features.Banners.Common;
using Microsoft.AspNetCore.Http;

namespace ECommerce.Application.Features.Banners.Commands.CreateBanner;

public record CreateBannerCommand(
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
    DateTimeOffset? EndsOn
) : IRequest<Result<Guid>>, IBannerDetails;
