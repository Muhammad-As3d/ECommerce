using Microsoft.AspNetCore.Http;

namespace ECommerce.Application.Features.Products.Commands.CreateProductImage;

public record CreateProductImagesCommand(
    Guid ProductId,
    List<IFormFile> Images
) : IRequest<Result>;
