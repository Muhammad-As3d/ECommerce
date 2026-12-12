namespace ECommerce.Application.Features.Notifications.Commands.MarkAsRead;

internal class MarkNotificationAsReadCommandHandler(INotificationRepository notificationRepository, ICurrentUser currentUser) :
    IRequestHandler<MarkNotificationAsReadCommand, Result>
{
    public async Task<Result> Handle(MarkNotificationAsReadCommand request, CancellationToken cancellationToken)
    {
        var affected = await notificationRepository.MarkAsReadAsync(request.Id, currentUser.Id, cancellationToken);

        return affected == 0 ? NotificationErrors.NotFound : Result.Success();
    }
}
