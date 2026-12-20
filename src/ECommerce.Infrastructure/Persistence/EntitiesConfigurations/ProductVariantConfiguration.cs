namespace ECommerce.Infrastructure.Persistence.EntitiesConfigurations;

public class ProductVariantConfiguration : AuditableEntityConfiguration<ProductVariant>
{
    protected override void ConfigureEntity(EntityTypeBuilder<ProductVariant> builder)
    {
        builder.ToTable("ProductVariants", table =>
        {
            table.HasCheckConstraint("CK_ProductVariants_Price", "[Price] >= 0");
            table.HasCheckConstraint("CK_ProductVariants_Stock", "[Stock] >= 0");
            table.HasCheckConstraint("CK_ProductVariants_Weight", "[WeightGrams] > 0");
        });

        builder.Property(x => x.Price).HasPrecision(10, 2);
        builder.Property(x => x.Sku).IsRequired().HasMaxLength(100);
        builder.HasIndex(x => x.Sku).IsUnique();

        builder.HasIndex(x => new { x.ProductId, x.RoastLevel, x.BlendType, x.WeightGrams })
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        builder.HasOne(x => x.Product)
            .WithMany(x => x.Variants)
            .HasForeignKey(x => x.ProductId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
