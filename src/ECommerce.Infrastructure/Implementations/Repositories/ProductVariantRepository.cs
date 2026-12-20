using ECommerce.Application.Contracts.Products;
using MapsterMapper;

namespace ECommerce.Infrastructure.Implementations.Repositories;

internal class ProductVariantRepository(ApplicationDbContext context, IMapper mapper)
    : GenericRepository<ProductVariant>(context, mapper), IProductVariantRepository
{
    private readonly ApplicationDbContext _context = context;

    public async Task<bool> TryDecreaseStockAsync(Guid variantId, int quantity, CancellationToken cancellationToken = default)
    {
        var affected = await _context.ProductVariants
            .Where(v => v.Id == variantId && v.Stock >= quantity)
            .ExecuteUpdateAsync(s => s.SetProperty(v => v.Stock, v => v.Stock - quantity), cancellationToken);

        return affected > 0;
    }

    public async Task IncreaseStockAsync(Guid variantId, int quantity, CancellationToken cancellationToken = default)
    {
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(quantity);

        await _context.ProductVariants
            .Where(v => v.Id == variantId)
            .ExecuteUpdateAsync(s => s.SetProperty(v => v.Stock, v => v.Stock + quantity), cancellationToken);
    }

    public async Task<List<VariantCheckoutInfo>> GetCheckoutInfoByIdsAsync(IEnumerable<Guid> ids, CancellationToken cancellationToken = default) =>
        await _context.ProductVariants
            .Where(v => ids.Contains(v.Id))
            .Select(v => new VariantCheckoutInfo(
                v.Id,
                v.ProductId,
                v.Product.NameEn,
                v.Product.NameAr,
                v.RoastLevel,
                v.BlendType,
                v.WeightGrams,
                v.Sku,
                v.Price,
                v.Stock,
                !v.IsDeleted && !v.Product.IsDeleted && v.Product.IsActive))
            .ToListAsync(cancellationToken);
}