using ECommerce.Api.ViewModels.Cart;
using ECommerce.Domain.Enums;

namespace ECommerce.Api.ViewModels.Orders;

public record GuestOrderRequest(
    Guid CheckoutKey,
    string Email,
    GuestAddressRequest Address,
    PaymentMethod PaymentMethod,
    List<CartItemRequest> Items
);

public record GuestAddressRequest(
    string FullName, string PhoneNumber, string Street, string City,
    string Governorate, string Country, string? PostalCode
);