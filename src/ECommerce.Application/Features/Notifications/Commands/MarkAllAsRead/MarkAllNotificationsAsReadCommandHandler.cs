namespace ECommerce.Application.Features.Notifications.Commands.MarkAllAsRead;

internal class MarkAllNotificationsAsReadCommandHandler(INotificationRepository notificationRepository, ICurrentUser currentUser)
    : IRequestHandler<MarkAllNotificationAsReadCommand, Result>
{
    public async Task<Result> Handle(MarkAllNotificationAsReadCommand request, CancellationToken cancellationToken)
    {
        await notificationRepository.MarkAllAsReadAsync(currentUser.Id, cancellationToken);

        return Result.Success();
    }
}