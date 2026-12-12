namespace ECommerce.Application.Features.Products.Commands.DeleteProductImages;

public record DeleteProductImagesCommand(
    Guid ProductId
) : IRequest<Result>;