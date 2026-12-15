using Microsoft.Extensions.Caching.Distributed;

namespace ECommerce.Application.Features.Products.Commands.UpdateProduct;

public class UpdateProductCommandHandler(IUnitOfWork unitOfWork, IDistributedCache distributedCache)
    : IRequestHandler<UpdateProductCommand, Result>
{
    public async Task<Result> Handle(UpdateProductCommand request, CancellationToken cancellationToken)
    {
        foreach (var cacheKey in ProductCacheKeys.AllLanguages(request.Id))
            await distributedCache.RemoveAsync(cacheKey, cancellationToken);

        var repo = unitOfWork.Repository<Product>();

        var productIsExist = await repo.AnyAsync(x => x.Id == request.Id && x.CategoryId == request.CategoryId, cancellationToken);

        if (!productIsExist)
            return ProductErrors.NotFound(request.Id);

        var categoryIsExist = await unitOfWork.Repository<Category>().AnyAsync(x => x.Id == request.CategoryId, cancellationToken);

        if (!categoryIsExist)
            return CategoryErrors.NotFound(request.CategoryId);

        var product = Product.CreateStub(request.Id);
        var changedProperties = product.Update(
            request.NameEn,
            request.NameAr,
            request.DescriptionEn,
            request.DescriptionAr,
            request.Stock,
            request.ModelYear,
            request.Price);

        repo.PartialUpdate(product, changedProperties);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}
