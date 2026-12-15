using ECommerce.Application.Specifications.ProductSpecifications;
using Microsoft.Extensions.Caching.Distributed;

namespace ECommerce.Application.Features.Products.Commands.DeleteProductImages;

public class DeleteProductImagesCommandHandler(IUnitOfWork unitOfWork, IFileService fileService, IDistributedCache distributedCache)
    : IRequestHandler<DeleteProductImagesCommand, Result>
{

    public async Task<Result> Handle(DeleteProductImagesCommand request, CancellationToken cancellationToken)
    {
        foreach (var cacheKey in ProductCacheKeys.AllLanguages(request.ProductId))
            await distributedCache.RemoveAsync(cacheKey, cancellationToken);

        var repo = unitOfWork.Repository<ProductImage>();

        var spec = new ProductImageSpecification(request.ProductId);

        var images = await repo
            .GetAllSpecProjectAsync<ProductImageResponse>(spec, cancellationToken);

        if (images is null || !images.Any())
            return ProductErrors.NotfoundProductImages;

        foreach (var image in images)
            await repo.DeleteAsync(x => x.Id == image.Id, cancellationToken);

        var urls = images.Select(x => x.Url).ToList();
        await fileService.DeleteImages(urls);

        return Result.Success();
    }
}