using ECommerce.Application.Abstractions.Localization;
using ECommerce.Application.Contracts.Carts;
using ECommerce.Application.Contracts.Products;
using ECommerce.Domain.Enums;
using Microsoft.Data.SqlClient;

namespace ECommerce.Infrastructure.Implementations.Services;

internal sealed class OrderPlacementService(IUnitOfWork unitOfWork, IOrderNumberGenerator orderNumberGenerator,
    ICacheService cacheService) : IOrderPlacementService
{
    public async Task<Result<Order>> PlaceAsync(IReadOnlyCollection<CartItemCheckoutInfo> items,
        Func<string, Order> createOrder, CancellationToken cancellationToken = default)
    {
        if (items.Count == 0)
            return CartErrors.Empty;

        var variantRepository = (IProductVariantRepository)unitOfWork.Repository<ProductVariant>();
        var variantIds = items.Select(x => x.ProductVariantId).ToArray();
        var variants = (await variantRepository.GetCheckoutInfoByIdsAsync(variantIds, cancellationToken))
            .ToDictionary(x => x.Id);

        var availability = EnsureAvailable(items, variants);
        if (availability.IsFailure)
            return availability.Error;

        var orderNumber = await orderNumberGenerator.GenerateAsync(cancellationToken);
        var order = createOrder(orderNumber);

        AddItems(order, items, variants);

        if (order.PaymentMethod == PaymentMethod.CashOnDelivery)
            order.AddPayment(Payment.CreateCash(order.Id, order.TotalAmount, order.Currency));

        var saved = await SaveAsync(order, items, variantRepository, cancellationToken);
        if (saved.IsFailure)
            return saved.Error;

        await ClearProductCacheAsync(variants.Values, cancellationToken);

        return Result.Success(order);
    }

    private static Result EnsureAvailable(IEnumerable<CartItemCheckoutInfo> items,
        Dictionary<Guid, VariantCheckoutInfo> variants)
    {
        foreach (var item in items)
        {
            if (!variants.TryGetValue(item.ProductVariantId, out var variant) || !variant.IsAvailable)
                return OrderErrors.ProductNotAvailable;

            if (item.Quantity <= 0 || variant.Stock < item.Quantity)
                return CartErrors.InsufficientStock;
        }

        return Result.Success();
    }

    private static void AddItems(Order order, IEnumerable<CartItemCheckoutInfo> items,
        Dictionary<Guid, VariantCheckoutInfo> variants)
    {
        foreach (var item in items)
        {
            var variant = variants[item.ProductVariantId];

            order.AddItem(variant.ProductId, variant.Id, variant.NameEn, variant.NameAr,
                VariantLabel.En(variant.RoastLevel, variant.BlendType, variant.WeightGrams),
                VariantLabel.Ar(variant.RoastLevel, variant.BlendType, variant.WeightGrams),
                variant.Sku, variant.Price, item.Quantity);
        }
    }

    private async Task<Result> SaveAsync(Order order, IEnumerable<CartItemCheckoutInfo> items,
        IProductVariantRepository variantRepository, CancellationToken cancellationToken)
    {
        await unitOfWork.BeginTransactionAsync(cancellationToken);

        try
        {
            foreach (var item in items)
            {
                if (await variantRepository.TryDecreaseStockAsync(item.ProductVariantId, item.Quantity, cancellationToken))
                    continue;

                await unitOfWork.RollbackTransactionAsync(cancellationToken);
                return CartErrors.InsufficientStock;
            }

            await unitOfWork.Repository<Order>().AddAsync(order, cancellationToken);
            await unitOfWork.Repository<OrderStatusHistory>().AddAsync(
                OrderStatusHistory.Create(order.Id, null, order.Status, order.UserId, null), cancellationToken);

            // Guests keep their cart in the browser, so there is nothing to clear for them.
            if (order.UserId is not null)
                await unitOfWork.Repository<CartItem>()
                    .DeleteAsync(x => x.Cart.UserId == order.UserId, cancellationToken);

            await unitOfWork.SaveChangesAsync(cancellationToken);
            await unitOfWork.CommitTransactionAsync(cancellationToken);

            return Result.Success();
        }
        catch (DbUpdateException ex) when (IsDuplicateCheckout(ex))
        {
            await unitOfWork.RollbackTransactionAsync(cancellationToken);
            return OrderErrors.DuplicateCheckout;
        }
        catch
        {
            await unitOfWork.RollbackTransactionAsync(cancellationToken);
            throw;
        }
    }

    private async Task ClearProductCacheAsync(IEnumerable<VariantCheckoutInfo> variants, CancellationToken cancellationToken)
    {
        foreach (var key in variants.Select(x => x.ProductId).Distinct().SelectMany(ProductCacheKeys.AllLanguages))
            await cacheService.RemoveAsync(key, cancellationToken);
    }

    private static bool IsDuplicateCheckout(DbUpdateException exception) =>
        exception.InnerException is SqlException { Number: 2601 or 2627 } sqlException
        && sqlException.Message.Contains("IX_Orders_CheckoutKey");
}
