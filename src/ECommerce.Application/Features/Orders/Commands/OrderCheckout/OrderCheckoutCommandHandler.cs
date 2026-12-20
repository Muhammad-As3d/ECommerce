using ECommerce.Application.Specifications.CartSpecification;

namespace ECommerce.Application.Features.Orders.Commands.OrderCheckout;

internal sealed class OrderCheckoutCommandHandler(IUnitOfWork unitOfWork, ICurrentUser currentUser,
    IOrderNumberGenerator orderNumberGenerator, ICacheService cacheService)
    : IRequestHandler<OrderCheckoutCommand, Result<OrderResponse>>
{
    private const string Currency = "EGP";
    private const decimal ShippingFee = 50m;

    public async Task<Result<OrderResponse>> Handle(OrderCheckoutCommand request, CancellationToken cancellationToken)
    {
        if (request.PaymentMethod is not (PaymentMethod.CashOnDelivery or PaymentMethod.Card))
            return OrderErrors.UnsupportedPaymentMethod;

        if (!string.IsNullOrWhiteSpace(request.CouponCode))
            return OrderErrors.CouponNotSupported;

        var cartItems = await GetCartItemsAsync(cancellationToken);

        if (cartItems.Count == 0)
            return CartErrors.Empty;

        var addressInfo = await unitOfWork
            .Repository<Address>()
            .GetByPredicateProjectAsync(x => x.Id == request.ShippingAddressId && x.UserId == currentUser.Id,
            x => new ShippingAddressInfo(
                x.FullName,
                x.PhoneNumber,
                x.Street,
                x.City,
                x.Governorate,
                x.Country,
                x.PostalCode
            ), cancellationToken);

        if (addressInfo is null)
            return AddressErrors.AddressNotFound;

        var variantRepository = (IProductVariantRepository)unitOfWork.Repository<ProductVariant>();
        var variantIds = cartItems.Select(x => x.ProductVariantId).ToArray();
        var variantsInfo = await variantRepository.GetCheckoutInfoByIdsAsync(variantIds, cancellationToken);
        var variantsById = variantsInfo.ToDictionary(x => x.Id);

        foreach (var item in cartItems)
        {
            if (!variantsById.TryGetValue(item.ProductVariantId, out var variant) || !variant.IsAvailable)
                return OrderErrors.ProductNotAvailable;

            if (item.Quantity <= 0 || variant.Stock < item.Quantity)
                return CartErrors.InsufficientStock;
        }

        var shippingAddress = ShippingAddressSnapshot.Create(
            addressInfo.FullName,
            addressInfo.PhoneNumber,
            addressInfo.Street,
            addressInfo.City,
            addressInfo.Governorate,
            addressInfo.Country,
            addressInfo.PostalCode);

        var orderNumber = await orderNumberGenerator.GenerateAsync(cancellationToken);
        var order = Order.Create(currentUser.Id, orderNumber, request.PaymentMethod, shippingAddress, Currency, shippingFee: ShippingFee);

        foreach (var item in cartItems)
        {
            var variant = variantsById[item.ProductVariantId];

            order.AddItem(
                variant.ProductId,
                variant.Id,
                variant.NameEn,
                variant.NameAr,
                VariantLabel.En(variant.RoastLevel, variant.BlendType, variant.WeightGrams),
                VariantLabel.Ar(variant.RoastLevel, variant.BlendType, variant.WeightGrams),
                variant.Sku,
                variant.Price,
                item.Quantity);
        }

        // Card payments are created later via POST /payments (Paymob intention).
        Payment? payment = null;

        if (order.PaymentMethod == PaymentMethod.CashOnDelivery)
        {
            payment = Payment.CreateCash(order.Id, order.TotalAmount, order.Currency);
            order.AddPayment(payment);
        }

        await unitOfWork.BeginTransactionAsync(cancellationToken);

        try
        {
            foreach (var item in cartItems)
            {
                var decreased = await variantRepository.TryDecreaseStockAsync(item.ProductVariantId, item.Quantity, cancellationToken);

                if (!decreased)
                {
                    await unitOfWork.RollbackTransactionAsync(cancellationToken);
                    return CartErrors.InsufficientStock;
                }
            }

            await unitOfWork.Repository<Order>().AddAsync(order, cancellationToken);

            var initialHistory = OrderStatusHistory.Create(
                order.Id,
                null,
                order.Status,
                currentUser.Id,
                null);

            await unitOfWork.Repository<OrderStatusHistory>().AddAsync(initialHistory, cancellationToken);
            await unitOfWork.Repository<CartItem>().DeleteAsync(x => x.Cart.UserId == currentUser.Id, cancellationToken);

            await unitOfWork.SaveChangesAsync(cancellationToken);
            await unitOfWork.CommitTransactionAsync(cancellationToken);
        }
        catch
        {
            await unitOfWork.RollbackTransactionAsync(cancellationToken);
            throw;
        }

        // GET products/{id} is cached with its stock, so it must be read again after a sale.
        foreach (var key in variantsInfo.Select(x => x.ProductId).Distinct().SelectMany(ProductCacheKeys.AllLanguages))
            await cacheService.RemoveAsync(key, cancellationToken);

        return Result.Success(new OrderResponse(
            order.Id,
            order.OrderNumber,
            order.Status.ToString(),
            order.TotalAmount,
            order.Currency,
            payment is null
                ? null
                : new PaymentResponse
                (payment.Id,
                payment.Method.ToString(),
                payment.Status.ToString(),
                null, payment.Amount,
                payment.Currency)));
    }

    private async Task<List<CartItemCheckoutInfo>> GetCartItemsAsync(CancellationToken cancellationToken)
    {
        var specification = new OrderItemsSpecification(currentUser.Id);
        var items = await unitOfWork.Repository<CartItem>().GetAllSpecProjectAsync<CartItemCheckoutInfo>(specification, cancellationToken);

        return items?.ToList() ?? [];
    }
}
