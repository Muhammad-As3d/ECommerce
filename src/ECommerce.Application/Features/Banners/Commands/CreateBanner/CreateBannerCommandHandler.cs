using Microsoft.AspNetCore.Http;

namespace ECommerce.Application.Features.Banners.Commands.CreateBanner;

internal class CreateBannerCommandHandler(IUnitOfWork unitOfWork, IFileService fileService)
    : IRequestHandler<CreateBannerCommand, Result<Guid>>
{
    public async Task<Result<Guid>> Handle(CreateBannerCommand request, CancellationToken cancellationToken)
    {
        var imageUrlAr = await fileService.UploadImageAsync(request.ImageAr, cancellationToken);
        var imageUrlEn = await fileService.UploadImageAsync(request.ImageEn, cancellationToken);
        var mobileImageUrlAr = await UploadOptionalAsync(request.MobileImageAr, cancellationToken);
        var mobileImageUrlEn = await UploadOptionalAsync(request.MobileImageEn, cancellationToken);

        var banner = Banner.Create(
            request.TitleAr,
            request.TitleEn,
            request.SubtitleAr,
            request.SubtitleEn,
            imageUrlAr,
            imageUrlEn,
            mobileImageUrlAr,
            mobileImageUrlEn,
            request.Position,
            request.DisplayOrder,
            request.IsActive,
            request.StartsOn,
            request.EndsOn);

        await unitOfWork.Repository<Banner>().AddAsync(banner, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(banner.Id);
    }

    private async Task<string?> UploadOptionalAsync(IFormFile? image, CancellationToken cancellationToken) =>
        image is null ? null : await fileService.UploadImageAsync(image, cancellationToken);
}
