namespace ECommerce.Application.Features.Banners.Commands.ToggleStatus;

public record ToggleStatusBannerCommand(Guid Id) : IRequest<Result>;
