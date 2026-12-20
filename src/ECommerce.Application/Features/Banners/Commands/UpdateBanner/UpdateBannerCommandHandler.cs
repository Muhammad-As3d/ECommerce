using Microsoft.AspNetCore.Http;

namespace ECommerce.Application.Features.Banners.Commands.UpdateBanner;

internal class UpdateBannerCommandHandler(IUnitOfWork unitOfWork, IFileService fileService)
    : IRequestHandler<UpdateBannerCommand, Result>
{
    public async Task<Result> Handle(UpdateBannerCommand request, CancellationToken cancellationToken)
    {
        var repo = unitOfWork.Repository<Banner>();

        var current = await repo.GetByPredicateProjectAsync(
            x => x.Id == request.Id && !x.IsDeleted,
            x => new { x.ImageUrlAr, x.ImageUrlEn, x.MobileImageUrlAr, x.MobileImageUrlEn },
            cancellationToken);

        if (current is null)
            return BannerErrors.NotFound(request.Id);

        var imageUrlAr = await UploadOrKeepAsync(request.ImageAr, current.ImageUrlAr, cancellationToken);
        var imageUrlEn = await UploadOrKeepAsync(request.ImageEn, current.ImageUrlEn, cancellationToken);
        var mobileImageUrlAr = await UploadOrKeepAsync(
            request.MobileImageAr, request.RemoveMobileImageAr ? null : current.MobileImageUrlAr, cancellationToken);
        var mobileImageUrlEn = await UploadOrKeepAsync(
            request.MobileImageEn, request.RemoveMobileImageEn ? null : current.MobileImageUrlEn, cancellationToken);

        var banner = Banner.CreateStub(request.Id);

        var changedProperties = banner.Update(
            request.TitleAr,
            request.TitleEn,
            request.SubtitleAr,
            request.SubtitleEn,
            imageUrlAr!,
            imageUrlEn!,
            mobileImageUrlAr,
            mobileImageUrlEn,
            request.Position,
            request.DisplayOrder,
            request.IsActive,
            request.StartsOn,
            request.EndsOn);

        repo.PartialUpdate(banner, changedProperties);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        // Only after the save: if it fails, the banner still needs its old pictures.
        string?[] before = [current.ImageUrlAr, current.ImageUrlEn, current.MobileImageUrlAr, current.MobileImageUrlEn];
        string?[] after = [imageUrlAr, imageUrlEn, mobileImageUrlAr, mobileImageUrlEn];

        await DeleteUnusedAsync(before.Except(after).OfType<string>().ToList());

        return Result.Success();
    }

    private async Task<string?> UploadOrKeepAsync(IFormFile? image, string? currentUrl, CancellationToken cancellationToken) =>
        image is null ? currentUrl : await fileService.UploadImageAsync(image, cancellationToken);

    private async Task DeleteUnusedAsync(List<string> imageUrls)
    {
        try
        {
            await fileService.DeleteImages(imageUrls);
        }
        catch (IOException)
        {
            // A customer may be downloading the old picture right now, and Windows locks the file.
            // The banner is already saved, so a leftover file must not turn into an error.
        }
    }
}
