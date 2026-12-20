using ECommerce.Application.Abstractions.Validators;
using ECommerce.Application.Features.Banners.Common;

namespace ECommerce.Application.Features.Banners.Commands.CreateBanner;

public class CreateBannerCommandValidator : AbstractValidator<CreateBannerCommand>
{
    public CreateBannerCommandValidator(IStringLocalizer localizer)
    {
        Include(new BannerDetailsValidator(localizer));

        var imageValidator = new ImageFileValidator(localizer);

        RuleFor(x => x.ImageAr).NotNull().SetValidator(imageValidator);
        RuleFor(x => x.ImageEn).NotNull().SetValidator(imageValidator);
        RuleFor(x => x.MobileImageAr).SetValidator(imageValidator!);
        RuleFor(x => x.MobileImageEn).SetValidator(imageValidator!);
    }
}
