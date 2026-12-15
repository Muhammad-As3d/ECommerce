namespace ECommerce.Application.Features.Products.Commands.UpdateProduct;

public record UpdateProductCommand(
    Guid CategoryId,
    Guid Id,
    string NameEn,
    string NameAr,
    string DescriptionEn,
    string DescriptionAr,
    int Stock,
    int ModelYear,
    decimal Price
) : IRequest<Result>;
