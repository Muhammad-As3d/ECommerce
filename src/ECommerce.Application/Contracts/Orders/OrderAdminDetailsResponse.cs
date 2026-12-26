namespace ECommerce.Application.Contracts.Orders;

public record OrderAdminDetailsResponse(
    Guid Id,
    string OrderNumber,
    OrderStatus Status,
    DateTime CreatedOn,
    string? UserId,
    string? GuestEmail,
    PaymentMethod PaymentMethod,
    PaymentStatus PaymentStatus,
    string Currency,
    decimal SubTotal,
    decimal DiscountAmount,
    decimal ShippingFee,
    decimal TaxAmount,
    decimal TotalAmount,
    ShippingAddressResponse ShippingAddress,
    string? ShippingProvider,
    string? TrackingNumber,
    DateTimeOffset? EstimatedDeliveryFrom,
    DateTimeOffset? EstimatedDeliveryTo,
    string? CancellationReason,
    DateTimeOffset? CancelledAt,
    IEnumerable<OrderItemAdminResponse> Items);

public record OrderItemAdminResponse(
    Guid Id,
    string ProductName,
    string? Variant,
    string? Sku,
    string? ImageUrl,
    decimal UnitPrice,
    int Quantity,
    decimal TotalPrice);
