using ECommerce.Application.Contracts.Notifications;

namespace ECommerce.Application.Features.Notifications.Queries.GetUnReadNotificationsCount;

internal class GetUnReadNotificationsCountQueryHandler(IUnitOfWork unitOfWork, ICurrentUser currentUser)
    : IRequestHandler<GetUnReadNotificationsCountQuery, UnReadCountResponse>
{
    public async Task<UnReadCountResponse> Handle(GetUnReadNotificationsCountQuery request, CancellationToken cancellationToken)
    {
        var unReadCount = await unitOfWork
            .Repository<Notification>()
            .CountAsync(x => x.UserId == currentUser.Id && !x.IsRead, cancellationToken);

        return new UnReadCountResponse(unReadCount);
    }
}
