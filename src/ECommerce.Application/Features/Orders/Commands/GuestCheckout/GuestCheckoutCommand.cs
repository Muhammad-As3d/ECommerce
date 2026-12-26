namespace ECommerce.Application.Features.Orders.Commands.GuestCheckout;

public record GuestCheckoutCommand(
    Guid CheckoutKey,
    string Email,
    ShippingAddressInfo Address,
    PaymentMethod PaymentMethod,
    List<CartItemCheckoutInfo> Items
) : IRequest<Result<GuestCheckoutResponse>>;