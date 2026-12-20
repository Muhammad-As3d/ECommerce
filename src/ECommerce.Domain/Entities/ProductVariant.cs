using ECommerce.Domain.Entities.Common;
using ECommerce.Domain.Enums;

namespace ECommerce.Domain.Entities;

public sealed class ProductVariant : AuditableEntity
{
    public Guid ProductId { get; private set; }
    public RoastLevel? RoastLevel { get; private set; }  
    public BlendType? BlendType { get; private set; }
    public int WeightGrams { get; private set; }
    public decimal Price { get; private set; }
    public int Stock { get; private set; }
    public string Sku { get; private set; } = string.Empty;

    public Product Product { get; private set; } = null!;

    private ProductVariant() { }

    public static ProductVariant CreateStub(Guid id) => new() { Id = id };

    public static ProductVariant Create(Guid productId, RoastLevel? roastLevel, BlendType? blendType,
        int weightGrams, decimal price, int stock) =>
        new()
        {
            ProductId = productId,
            RoastLevel = roastLevel,
            BlendType = blendType,
            WeightGrams = weightGrams,
            Price = price,
            Stock = stock,
            Sku = $"SKU-{Guid.NewGuid():N}"[..16].ToUpperInvariant()
        };

    public IReadOnlyCollection<string> Update(RoastLevel? roastLevel, BlendType? blendType,
        int weightGrams, decimal price, int stock)
    {
        RoastLevel = roastLevel;
        BlendType = blendType;
        WeightGrams = weightGrams;
        Price = price;
        Stock = stock;

        return [nameof(RoastLevel), nameof(BlendType), nameof(WeightGrams), nameof(Price), nameof(Stock)];
    }
}