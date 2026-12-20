namespace ECommerce.Application.Features.Products.Commands.DeleteProductVariant;

public record DeleteProductVariantCommand(Guid ProductId, Guid VariantId) : IRequest<Result>;

internal class DeleteProductVariantCommandHandler(IUnitOfWork unitOfWork, ICacheService cacheService)
    : IRequestHandler<DeleteProductVariantCommand, Result>
{
    public async Task<Result> Handle(DeleteProductVariantCommand request, CancellationToken cancellationToken)
    {
        var repository = unitOfWork.Repository<ProductVariant>();

        var exists = await repository.AnyAsync(x =>
            x.Id == request.VariantId && x.ProductId == request.ProductId && !x.IsDeleted, cancellationToken);

        if (!exists)
            return ProductErrors.VariantNotFound(request.VariantId);

        var hasOthers = await repository.AnyAsync(x =>
            x.ProductId == request.ProductId && x.Id != request.VariantId && !x.IsDeleted, cancellationToken);

        if (!hasOthers)
            return ProductErrors.LastVariant;

        // Soft delete: old orders still point to this row.
        await repository.SoftDeleteAsync(request.VariantId, cancellationToken);

        foreach (var key in ProductCacheKeys.AllLanguages(request.ProductId))
            await cacheService.RemoveAsync(key, cancellationToken);

        return Result.Success();
    }
}
