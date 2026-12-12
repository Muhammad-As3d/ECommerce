using Microsoft.Extensions.Caching.Distributed;

namespace ECommerce.Application.Features.Products.Commands.ToggleStatus;

internal class ToggleStatusProductCommandHandler(IUnitOfWork unitOfWork, IDistributedCache distributedCache)
    : IRequestHandler<ToggleStatusProductCommand, Result>
{
    private const string CacheKeyPrefix = "product";

    public async Task<Result> Handle(ToggleStatusProductCommand request, CancellationToken cancellationToken)
    {
        var cacheKey = $"{CacheKeyPrefix}:{request.Id}";

        await distributedCache.RemoveAsync(cacheKey, cancellationToken);

        var affectedRows = await unitOfWork
            .Repository<Product>()
            .ToggleStatusAsync(request.Id, cancellationToken);

        return affectedRows == 0
            ? ProductErrors.NotFound(request.Id)
            : Result.Success();
    }
}
