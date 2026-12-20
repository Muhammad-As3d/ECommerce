namespace ECommerce.Application.Features.Products.Commands.AddProductVariant;

public record AddProductVariantCommand(Guid ProductId, ProductVariantRequest Variant) : IRequest<Result<Guid>>;

internal class AddProductVariantCommandHandler(IUnitOfWork unitOfWork, ICacheService cacheService)
    : IRequestHandler<AddProductVariantCommand, Result<Guid>>
{
    public async Task<Result<Guid>> Handle(AddProductVariantCommand request, CancellationToken cancellationToken)
    {
        var (roast, blend, weight, price, stock) = request.Variant;
        var repository = unitOfWork.Repository<ProductVariant>();

        if (!await unitOfWork.Repository<Product>().AnyAsync(x => x.Id == request.ProductId, cancellationToken))
            return ProductErrors.NotFound(request.ProductId);

        var alreadyExists = await repository.AnyAsync(x =>
            x.ProductId == request.ProductId && !x.IsDeleted &&
            x.RoastLevel == roast && x.BlendType == blend && x.WeightGrams == weight, cancellationToken);

        if (alreadyExists)
            return ProductErrors.VariantAlreadyExists;

        var variant = ProductVariant.Create(request.ProductId, roast, blend, weight, price, stock);

        await repository.AddAsync(variant, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        foreach (var key in ProductCacheKeys.AllLanguages(request.ProductId))
            await cacheService.RemoveAsync(key, cancellationToken);

        return Result.Success(variant.Id);
    }
}
