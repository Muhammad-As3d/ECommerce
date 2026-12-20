namespace ECommerce.Infrastructure.Persistence.EntitiesConfigurations;

public class CartItemConfiguration : IEntityTypeConfiguration<CartItem>
{
    public void Configure(EntityTypeBuilder<CartItem> builder)
    {
        builder.ToTable("CartItems");

        builder.Property(ci => ci.UnitPriceSnapshot).HasPrecision(18, 2);

        builder.HasIndex(x => new { x.CartId, x.ProductVariantId }).IsUnique();

        builder.HasOne(ci => ci.ProductVariant)
           .WithMany()
           .HasForeignKey(ci => ci.ProductVariantId)
           .OnDelete(DeleteBehavior.Restrict);
    }
}