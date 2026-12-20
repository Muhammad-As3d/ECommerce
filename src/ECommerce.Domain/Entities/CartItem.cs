using ECommerce.Domain.Entities.Common;

namespace ECommerce.Domain.Entities;

public class CartItem : BaseEntity
{
    public Guid CartId { get; set; }
    public Guid ProductVariantId { get; set; }
    public int Quantity { get; set; }
    public decimal UnitPriceSnapshot { get; set; }

    public Cart Cart { get; set; } = default!;
    public ProductVariant ProductVariant { get; set; } = default!;

    private CartItem() { }

    public static CartItem CreateStub(Guid id) => new() { Id = id };

    public static CartItem Create(Guid cartId, Guid productVariantId, int quantity, decimal unitPriceSnapshot) =>
        new()
        {
            CartId = cartId,
            ProductVariantId = productVariantId,
            Quantity = quantity,
            UnitPriceSnapshot = unitPriceSnapshot
        };

    public IReadOnlyCollection<string> UpdateQuantity(int quantity)
    {
        Quantity = quantity;

        return [nameof(Quantity)];
    }
}
