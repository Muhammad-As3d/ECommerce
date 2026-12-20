using Microsoft.AspNetCore.Http;

namespace ECommerce.Application.Features.Products.Commands.CreateProduct;

public record CreateProductCommand(
    Guid CategoryId,
    string NameEn,
    string NameAr,
    string DescriptionEn,
    string DescriptionAr,
    List<ProductVariantRequest> Variants,
    List<IFormFile> Images
    ) : IRequest<Result<Guid>>;