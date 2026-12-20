using ECommerce.Application.Abstractions.Validators;
using ECommerce.Application.Features.Banners.Common;

namespace ECommerce.Application.Features.Banners.Commands.UpdateBanner;

public class UpdateBannerCommandValidator : AbstractValidator<UpdateBannerCommand>
{
    public UpdateBannerCommandValidator(IStringLocalizer localizer)
    {
        Include(new BannerDetailsValidator(localizer));

        // SetValidator skips null, so a picture that was not changed passes.
        var imageValidator = new ImageFileValidator(localizer);

        RuleFor(x => x.ImageAr).SetValidator(imageValidator!);
        RuleFor(x => x.ImageEn).SetValidator(imageValidator!);
        RuleFor(x => x.MobileImageAr).SetValidator(imageValidator!);
        RuleFor(x => x.MobileImageEn).SetValidator(imageValidator!);
    }
}
