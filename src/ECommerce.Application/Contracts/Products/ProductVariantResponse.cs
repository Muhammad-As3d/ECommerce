namespace ECommerce.Application.Contracts.Products;

public record ProductVariantResponse(
    Guid Id,
    RoastLevel? RoastLevel,
    BlendType? BlendType,
    int WeightGrams,
    decimal Price,
    int Stock,
    string Sku
);