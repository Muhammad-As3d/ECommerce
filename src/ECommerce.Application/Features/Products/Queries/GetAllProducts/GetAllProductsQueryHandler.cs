using ECommerce.Application.Specifications.ProductSpecifications;

namespace ECommerce.Application.Features.Products.Queries.GetAllProducts;

public class GetAllProductsQueryHandler(IUnitOfWork unitOfWork) : IRequestHandler<GetAllProductsQuery, PaginatedList<ProductResponse>>
{
    public async Task<PaginatedList<ProductResponse>> Handle(GetAllProductsQuery request, CancellationToken cancellationToken)
    {
        var spec = new ProductSpecification(spec: request.Spec);

        var response = await unitOfWork
            .Repository<Product>()
            .GetAllPaginatedProjectSpecAsync<ProductResponse>(spec, request.Spec.PageNumber, request.Spec.PageSize, cancellationToken);

        return response;
    }
}