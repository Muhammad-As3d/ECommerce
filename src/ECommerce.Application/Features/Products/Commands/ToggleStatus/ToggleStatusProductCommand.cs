namespace ECommerce.Application.Features.Products.Commands.ToggleStatus;

public record ToggleStatusProductCommand(
    Guid Id
) : IRequest<Result>;