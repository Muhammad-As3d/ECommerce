using ECommerce.Infrastructure.Persistence.EntitiesConfigurations.Common;

namespace ECommerce.Infrastructure.Persistence.EntitiesConfigurations;

public class CategoryConfiguration : AuditableEntityConfiguration<Category>
{
    protected override void ConfigureEntity(EntityTypeBuilder<Category> builder)
    {
        builder.Property(c => c.NameEn).IsRequired().HasMaxLength(100);
        builder.Property(c => c.NameAr).IsRequired().HasMaxLength(100);
        builder.Property(c => c.DescriptionEn).HasMaxLength(500);
        builder.Property(c => c.DescriptionAr).HasMaxLength(500);

        builder.HasIndex(c => c.NameEn).IsUnique();
        builder.HasIndex(c => c.NameAr).IsUnique();
    }
}
