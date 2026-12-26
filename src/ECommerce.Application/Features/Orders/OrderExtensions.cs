namespace ECommerce.Application.Features.Orders;

internal static class OrderPricing
{
    public const decimal ShippingFee = 50m;
}

internal static class OrderExtensions
{
    public static ShippingAddressSnapshot ToSnapshot(this ShippingAddressInfo address) =>
        ShippingAddressSnapshot.Create(address.FullName, address.PhoneNumber, address.Street, address.City,
            address.Governorate, address.Country, address.PostalCode);

    public static OrderResponse ToResponse(this Order order)
    {
        var payment = order.Payments.FirstOrDefault();

        return new OrderResponse(order.Id, order.OrderNumber, order.Status.ToString(), order.TotalAmount, order.Currency,
            payment is null
                ? null
                : new PaymentResponse(payment.Id, payment.Method.ToString(), payment.Status.ToString(), null,
                    payment.Amount, payment.Currency));
    }
}
