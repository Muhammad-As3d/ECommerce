namespace ECommerce.Application.Features.Products.Commands.CreateProduct;

internal class CreateProductCommandHandler(IUnitOfWork unitOfWork, IFileService fileService)
    : IRequestHandler<CreateProductCommand, Result<Guid>>
{
    private readonly IUnitOfWork _unitOfWork = unitOfWork;
    public async Task<Result<Guid>> Handle(CreateProductCommand request, CancellationToken cancellationToken)
    {
        var product = Product.Create(
             request.NameEn,
             request.NameAr,
             request.DescriptionEn,
             request.DescriptionAr,
             request.CategoryId
             );

        foreach (var variant in request.Variants)
            product.AddVariant(variant.RoastLevel, variant.BlendType, variant.WeightGrams, variant.Price, variant.Stock);

        var imagesPaths = await fileService.UploadManyImageAsync(request.Images, cancellationToken);

        product.AddImages(imagesPaths);

        await _unitOfWork.Repository<Product>().AddAsync(product, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(product.Id);
    }
}