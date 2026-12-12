namespace ECommerce.Application.Features.Products.Queries.GetProduct;

public record GetProductByIdQuery(
    Guid Id
)
: IRequest<Result<ProductResponse>>;