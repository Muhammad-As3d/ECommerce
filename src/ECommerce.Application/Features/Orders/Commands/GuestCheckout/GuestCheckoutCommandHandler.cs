using ECommerce.Application.Abstractions.Security;

namespace ECommerce.Application.Features.Orders.Commands.GuestCheckout;

internal class GuestCheckoutCommandHandler(
    IUnitOfWork unitOfWork,
    IOrderPlacementService orderPlacement) : IRequestHandler<GuestCheckoutCommand, Result<GuestCheckoutResponse>>
{
    public async Task<Result<GuestCheckoutResponse>> Handle(GuestCheckoutCommand request, CancellationToken cancellationToken)
    {
        if (request.PaymentMethod is not (PaymentMethod.CashOnDelivery or PaymentMethod.Card))
            return OrderErrors.UnsupportedPaymentMethod;

        if (await unitOfWork.Repository<Order>().AnyAsync(x => x.CheckoutKey == request.CheckoutKey, cancellationToken))
            return OrderErrors.DuplicateCheckout;

        var token = GuestToken.Generate();

        var result = await orderPlacement.PlaceAsync(
            request.Items,
            orderNumber => Order.CreateForGuest(request.Email, GuestToken.Hash(token), orderNumber,
                request.PaymentMethod, request.Address.ToSnapshot(), OrderPricing.ShippingFee, request.CheckoutKey), cancellationToken);

        if (result.IsFailure)
            return result.Error;

        var order = result.Value;
        //await guestNotifier.OrderPlacedAsync(order.GuestEmail!, order.Id, order.OrderNumber, token);

        return Result.Success(new GuestCheckoutResponse(order.ToResponse(), token));
    }
}
