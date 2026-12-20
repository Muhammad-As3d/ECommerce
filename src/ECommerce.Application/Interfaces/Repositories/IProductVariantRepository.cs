namespace ECommerce.Application.Interfaces.Repositories;

public interface IProductVariantRepository : IGenericRepository<ProductVariant>
{
    Task<bool> TryDecreaseStockAsync(Guid variantId, int quantity, CancellationToken cancellationToken = default);
    Task IncreaseStockAsync(Guid variantId, int quantity, CancellationToken cancellationToken = default);
    Task<List<VariantCheckoutInfo>> GetCheckoutInfoByIdsAsync(IEnumerable<Guid> ids, CancellationToken cancellationToken = default);
}
