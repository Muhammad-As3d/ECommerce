namespace ECommerce.Application.Features.Carts.Commands.AddCartItem;

public record AddCartItemCommand(
    Guid ProductVariantId,
    int Quantity
) : IRequest<Result<Guid>>;