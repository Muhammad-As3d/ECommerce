namespace ECommerce.Application.Features.Products.Commands.UpdateProductVariant;

public record UpdateProductVariantCommand(Guid ProductId, Guid VariantId, ProductVariantRequest Variant) : IRequest<Result>;

internal class UpdateProductVariantCommandHandler(IUnitOfWork unitOfWork, ICacheService cacheService)
    : IRequestHandler<UpdateProductVariantCommand, Result>
{
    public async Task<Result> Handle(UpdateProductVariantCommand request, CancellationToken cancellationToken)
    {
        var (roast, blend, weight, price, stock) = request.Variant;
        var repository = unitOfWork.Repository<ProductVariant>();

        var exists = await repository.AnyAsync(x =>
            x.Id == request.VariantId && x.ProductId == request.ProductId && !x.IsDeleted, cancellationToken);

        if (!exists)
            return ProductErrors.VariantNotFound(request.VariantId);

        var duplicated = await repository.AnyAsync(x =>
            x.ProductId == request.ProductId && x.Id != request.VariantId && !x.IsDeleted &&
            x.RoastLevel == roast && x.BlendType == blend && x.WeightGrams == weight, cancellationToken);

        if (duplicated)
            return ProductErrors.VariantAlreadyExists;

        var variant = ProductVariant.CreateStub(request.VariantId);
        repository.PartialUpdate(variant, variant.Update(roast, blend, weight, price, stock));

        await unitOfWork.SaveChangesAsync(cancellationToken);

        foreach (var key in ProductCacheKeys.AllLanguages(request.ProductId))
            await cacheService.RemoveAsync(key, cancellationToken);

        return Result.Success();
    }
}
