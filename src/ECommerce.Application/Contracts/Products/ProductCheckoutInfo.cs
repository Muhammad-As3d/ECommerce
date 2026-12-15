namespace ECommerce.Application.Contracts.Products;

public sealed record ProductCheckoutInfo(
    Guid Id,
    string NameEn,
    string NameAr,
    string Sku,
    decimal Price,
    int Stock,
    bool IsDeleted,
    bool IsActive);