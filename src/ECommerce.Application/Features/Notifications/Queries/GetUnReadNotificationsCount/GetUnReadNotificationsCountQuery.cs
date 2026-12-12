using ECommerce.Application.Contracts.Notifications;

namespace ECommerce.Application.Features.Notifications.Queries.GetUnReadNotificationsCount;

public record GetUnReadNotificationsCountQuery() : IRequest<UnReadCountResponse>;