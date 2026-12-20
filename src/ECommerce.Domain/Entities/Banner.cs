using ECommerce.Domain.Entities.Common;
using ECommerce.Domain.Enums;

namespace ECommerce.Domain.Entities;

public class Banner : AuditableEntity
{
    public string TitleAr { get; set; } = string.Empty;
    public string TitleEn { get; set; } = string.Empty;
    public string? SubtitleAr { get; set; }
    public string? SubtitleEn { get; set; }
    public string ImageUrlAr { get; set; } = string.Empty;
    public string ImageUrlEn { get; set; } = string.Empty;
    public string? MobileImageUrlAr { get; set; }
    public string? MobileImageUrlEn { get; set; }
    public BannerPosition Position { get; set; }
    public int DisplayOrder { get; set; }
    public bool IsActive { get; set; }
    public DateTimeOffset? StartsOn { get; set; }
    public DateTimeOffset? EndsOn { get; set; }

    private Banner() { }

    public static Banner CreateStub(Guid id) => new() { Id = id };

    public static Banner Create(string titleAr, string titleEn, string? subtitleAr, string? subtitleEn,
        string imageUrlAr, string imageUrlEn, string? mobileImageUrlAr, string? mobileImageUrlEn,
        BannerPosition position, int displayOrder, bool isActive, DateTimeOffset? startsOn, DateTimeOffset? endsOn) =>
        new()
        {
            TitleAr = titleAr,
            TitleEn = titleEn,
            SubtitleAr = subtitleAr,
            SubtitleEn = subtitleEn,
            ImageUrlAr = imageUrlAr,
            ImageUrlEn = imageUrlEn,
            MobileImageUrlAr = mobileImageUrlAr,
            MobileImageUrlEn = mobileImageUrlEn,
            Position = position,
            DisplayOrder = displayOrder,
            IsActive = isActive,
            StartsOn = startsOn,
            EndsOn = endsOn
        };

    public IReadOnlyCollection<string> Update(string titleAr, string titleEn, string? subtitleAr, string? subtitleEn,
        string imageUrlAr, string imageUrlEn, string? mobileImageUrlAr, string? mobileImageUrlEn,
        BannerPosition position, int displayOrder, bool isActive, DateTimeOffset? startsOn, DateTimeOffset? endsOn)
    {
        TitleAr = titleAr;
        TitleEn = titleEn;
        SubtitleAr = subtitleAr;
        SubtitleEn = subtitleEn;
        ImageUrlAr = imageUrlAr;
        ImageUrlEn = imageUrlEn;
        MobileImageUrlAr = mobileImageUrlAr;
        MobileImageUrlEn = mobileImageUrlEn;
        Position = position;
        DisplayOrder = displayOrder;
        IsActive = isActive;
        StartsOn = startsOn;
        EndsOn = endsOn;

        return
        [
            nameof(TitleAr), nameof(TitleEn), nameof(SubtitleAr), nameof(SubtitleEn),
            nameof(ImageUrlAr), nameof(ImageUrlEn), nameof(MobileImageUrlAr), nameof(MobileImageUrlEn),
            nameof(Position), nameof(DisplayOrder), nameof(IsActive), nameof(StartsOn), nameof(EndsOn)
        ];
    }

    public IReadOnlyCollection<string> SetActive(bool isActive)
    {
        IsActive = isActive;

        return [nameof(IsActive)];
    }
}
