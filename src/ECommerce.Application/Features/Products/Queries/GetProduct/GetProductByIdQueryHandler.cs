using ECommerce.Application.Specifications.ProductSpecifications;

namespace ECommerce.Application.Features.Products.Queries.GetProduct;

public class GetProductByIdQueryHandler(IUnitOfWork unitOfWork, ICacheService cacheService)
    : IRequestHandler<GetProductByIdQuery, Result<ProductResponse>>
{
    private const string CacheKeyPrefix = "product";
    public async Task<Result<ProductResponse>> Handle(GetProductByIdQuery request, CancellationToken cancellationToken)
    {
        var cacheKey = $"{CacheKeyPrefix}:{request.Id}";

        var cachedProduct = await cacheService.GetAsync<ProductResponse>(cacheKey, cancellationToken);

        if (cachedProduct is not null)
            return Result.Success(cachedProduct);

        var spec = new GetProductByIdSpecification(request.Id);

        var product = await unitOfWork
                .Repository<Product>()
                .GetBySpecProjectAsync<ProductResponse>(spec, cancellationToken);

        if (product is null)
            return ProductErrors.NotFound(request.Id);

        await cacheService.SetAsync(cacheKey, product, cancellationToken: cancellationToken);

        return Result.Success(product);
    }
}