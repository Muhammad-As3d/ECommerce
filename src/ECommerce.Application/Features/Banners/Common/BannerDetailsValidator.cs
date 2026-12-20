namespace ECommerce.Application.Features.Banners.Common;

// The fields that follow the same rules in create and update.
public interface IBannerDetails
{
    string TitleAr { get; }
    string TitleEn { get; }
    string? SubtitleAr { get; }
    string? SubtitleEn { get; }
    BannerPosition Position { get; }
    int DisplayOrder { get; }
    DateTimeOffset? StartsOn { get; }
    DateTimeOffset? EndsOn { get; }
}

// Used with Include(...). Pictures are not here: required in create, optional in update.
public class BannerDetailsValidator : AbstractValidator<IBannerDetails>
{
    public BannerDetailsValidator(IStringLocalizer localizer)
    {
        RuleFor(x => x.TitleAr).NotEmpty().Length(10, 150);
        RuleFor(x => x.TitleEn).NotEmpty().Length(10, 150);
        RuleFor(x => x.SubtitleAr).Length(10, 200);
        RuleFor(x => x.SubtitleEn).Length(10, 200);

        RuleFor(x => x.Position).IsInEnum();
        RuleFor(x => x.DisplayOrder).GreaterThanOrEqualTo(0);

        RuleFor(x => x.EndsOn)
            .GreaterThan(x => x.StartsOn)
            .WithErrorCode("Validation.InvalidBannerDates")
            .WithMessage(_ => localizer["Validation.InvalidBannerDates"].Value)
            .When(x => x.StartsOn is not null && x.EndsOn is not null);
    }
}
