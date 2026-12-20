namespace ECommerce.Application.Contracts.Products;

public record ProductVariantRequest(
    RoastLevel? RoastLevel,
    BlendType? BlendType,
    int WeightGrams,
    decimal Price,
    int Stock
);
