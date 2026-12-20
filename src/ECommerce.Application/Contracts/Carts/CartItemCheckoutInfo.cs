namespace ECommerce.Application.Contracts.Carts;

public sealed record CartItemCheckoutInfo(
    Guid ProductVariantId,
    int Quantity);
