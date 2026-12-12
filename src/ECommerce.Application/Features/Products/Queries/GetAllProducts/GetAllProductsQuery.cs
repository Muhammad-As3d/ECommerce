namespace ECommerce.Application.Features.Products.Queries.GetAllProducts;

public record GetAllProductsQuery(
    FiltersRequest Spec
)
: IRequest<PaginatedList<ProductResponse>>;
