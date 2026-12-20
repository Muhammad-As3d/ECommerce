using ECommerce.Domain.Entities.Common;

namespace ECommerce.Domain.Entities;

public sealed class OrderItem : BaseEntity
{
    public Guid OrderId { get; private set; }
    public Guid? ProductId { get; private set; }
    public Guid? ProductVariantId { get; private set; }

    public string ProductNameEnSnapshot { get; private set; } = string.Empty;
    public string ProductNameArSnapshot { get; private set; } = string.Empty;
    public string? SkuSnapshot { get; private set; }
    public string? VariantAttributesEnSnapshot { get; private set; }
    public string? VariantAttributesArSnapshot { get; private set; }

    public decimal UnitPriceSnapshot { get; private set; }
    public decimal DiscountSnapshot { get; private set; }
    public decimal TaxSnapshot { get; private set; }

    public int Quantity { get; private set; }

    public decimal LineTotal => (UnitPriceSnapshot * Quantity) - DiscountSnapshot + TaxSnapshot;

    public Order Order { get; private set; } = null!;
    public Product? Product { get; private set; }
    public ProductVariant? ProductVariant { get; private set; }

    private OrderItem() { }

    internal static OrderItem Create(Guid orderId, Guid productId, Guid productVariantId,
        string productNameEn, string productNameAr, string variantEn, string variantAr,
        string? sku, decimal unitPrice, int quantity) =>
        new()
        {
            OrderId = orderId,
            ProductId = productId,
            ProductVariantId = productVariantId,
            ProductNameEnSnapshot = productNameEn,
            ProductNameArSnapshot = productNameAr,
            VariantAttributesEnSnapshot = variantEn,
            VariantAttributesArSnapshot = variantAr,
            SkuSnapshot = sku,
            UnitPriceSnapshot = unitPrice,
            Quantity = quantity
        };
}
