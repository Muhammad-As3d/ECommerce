namespace ECommerce.Application.Interfaces.Services;

public interface IOrderPlacementService
{
    Task<Result<Order>> PlaceAsync(IReadOnlyCollection<CartItemCheckoutInfo> items,
        Func<string, Order> createOrder, CancellationToken cancellationToken = default);
}
