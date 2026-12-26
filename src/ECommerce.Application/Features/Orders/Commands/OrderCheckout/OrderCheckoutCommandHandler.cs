using ECommerce.Application.Specifications.CartSpecification;

namespace ECommerce.Application.Features.Orders.Commands.OrderCheckout;

internal sealed class OrderCheckoutCommandHandler(IUnitOfWork unitOfWork, ICurrentUser currentUser,
    IOrderPlacementService orderPlacement) : IRequestHandler<OrderCheckoutCommand, Result<OrderResponse>>
{
    public async Task<Result<OrderResponse>> Handle(OrderCheckoutCommand request, CancellationToken cancellationToken)
    {
        if (request.PaymentMethod is not (PaymentMethod.CashOnDelivery or PaymentMethod.Card))
            return OrderErrors.UnsupportedPaymentMethod;

        if (!string.IsNullOrWhiteSpace(request.CouponCode))
            return OrderErrors.CouponNotSupported;

        var cartItems = await GetCartItemsAsync(cancellationToken);
        if (cartItems.Count == 0)
            return CartErrors.Empty;

        var address = await GetAddressAsync(request.ShippingAddressId, cancellationToken);
        if (address is null)
            return AddressErrors.AddressNotFound;

        var result = await orderPlacement.PlaceAsync(
            cartItems,
            orderNumber => Order.Create(currentUser.Id, orderNumber, request.PaymentMethod, address.ToSnapshot(),
                shippingFee: OrderPricing.ShippingFee),
            cancellationToken);

        return result.IsSuccess ? Result.Success(result.Value.ToResponse()) : result.Error;
    }

    private Task<ShippingAddressInfo?> GetAddressAsync(Guid addressId, CancellationToken cancellationToken) =>
        unitOfWork.Repository<Address>().GetByPredicateProjectAsync(
            x => x.Id == addressId && x.UserId == currentUser.Id,
            x => new ShippingAddressInfo(x.FullName, x.PhoneNumber, x.Street, x.City, x.Governorate, x.Country, x.PostalCode),
            cancellationToken);

    private async Task<List<CartItemCheckoutInfo>> GetCartItemsAsync(CancellationToken cancellationToken)
    {
        var specification = new OrderItemsSpecification(currentUser.Id);
        var items = await unitOfWork.Repository<CartItem>().GetAllSpecProjectAsync<CartItemCheckoutInfo>(specification, cancellationToken);

        return items?.ToList() ?? [];
    }
}
