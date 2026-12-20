namespace ECommerce.Application.Contracts.Products;

public sealed record VariantCheckoutInfo(
    Guid Id,
    Guid ProductId,
    string NameEn,
    string NameAr,
    RoastLevel? RoastLevel,
    BlendType? BlendType,
    int WeightGrams,
    string Sku,
    decimal Price,
    int Stock,
    bool IsAvailable);