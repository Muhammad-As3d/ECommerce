namespace ECommerce.Api.ViewModels.Cart;

public record CartItemRequest(
    Guid ProductVariantId,
    int Quantity
);

public record UpdateItemRequest(
    int Quantity
);