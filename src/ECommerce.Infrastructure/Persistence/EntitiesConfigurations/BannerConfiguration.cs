namespace ECommerce.Infrastructure.Persistence.EntitiesConfigurations;

public class BannerConfiguration : AuditableEntityConfiguration<Banner>
{
    protected override void ConfigureEntity(EntityTypeBuilder<Banner> builder)
    {
        builder.Property(b => b.TitleEn).IsRequired().HasMaxLength(150);
        builder.Property(b => b.TitleAr).IsRequired().HasMaxLength(150);
        builder.Property(b => b.ImageUrlAr).IsRequired().HasMaxLength(500);
        builder.Property(b => b.ImageUrlEn).IsRequired().HasMaxLength(500);
        builder.Property(b => b.MobileImageUrlAr).HasMaxLength(500);
        builder.Property(b => b.MobileImageUrlEn).HasMaxLength(500);
        builder.Property(b => b.SubtitleAr).HasMaxLength(500);
        builder.Property(b => b.SubtitleEn).HasMaxLength(500);

        builder.HasIndex(b => new { b.Position, b.DisplayOrder });

        builder.ToTable("Banners", t => t.HasCheckConstraint(
            "CK_Banners_Dates",
            "[StartsOn] IS NULL OR [EndsOn] IS NULL OR [EndsOn] > [StartsOn]"));
    }
}
