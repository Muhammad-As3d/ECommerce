using ECommerce.Api.Hubs;
using ECommerce.Application.Contracts.Notifications;
using ECommerce.Application.Interfaces.Services;
using ECommerce.Domain.Entities;
using Microsoft.AspNetCore.SignalR;

namespace ECommerce.Api.Services;

public sealed class SignalRNotifier(IHubContext<NotificationHub> hubContext, ILogger<SignalRNotifier> logger) : IRealTimeNotifier
{
    public async Task SendToUserAsync(string userId, Notification notification, CancellationToken cancellationToken = default)
    {
        try
        {
            await hubContext.Clients.User(userId)
                .SendAsync("ReceiveNotification", notification.Adapt<NotificationResponse>(), cancellationToken);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Failed to push real-time notification {NotificationId} to user {UserId}",
                notification.Id, userId);
        }
    }
}