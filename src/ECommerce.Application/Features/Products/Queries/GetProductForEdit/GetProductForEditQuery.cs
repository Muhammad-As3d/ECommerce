using ECommerce.Application.Specifications.ProductSpecifications;

namespace ECommerce.Application.Features.Products.Queries.GetProductForEdit;

public record GetProductForEditQuery(Guid Id) : IRequest<Result<ProductAdminResponse>>;

public class GetProductForEditQueryHandler(IUnitOfWork unitOfWork)
    : IRequestHandler<GetProductForEditQuery, Result<ProductAdminResponse>>
{
    public async Task<Result<ProductAdminResponse>> Handle(GetProductForEditQuery request, CancellationToken cancellationToken)
    {
        var product = await unitOfWork
            .Repository<Product>()
            .GetBySpecProjectAsync<ProductAdminResponse>(new GetProductByIdSpecification(request.Id, includeDisabled: true), cancellationToken);

        return product is null
            ? ProductErrors.NotFound(request.Id)
            : Result.Success(product);
    }
}
