namespace ECommerce.Application.Contracts.Orders;

public record GuestCheckoutResponse(OrderResponse Order, string GuestToken);
