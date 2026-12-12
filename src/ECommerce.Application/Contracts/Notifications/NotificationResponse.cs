namespace ECommerce.Application.Contracts.Notifications;

public record NotificationResponse(
    Guid Id,
    string Title,
    string Message,
    NotificationType Type,
    bool IsRead,
    DateTime CreatedOn
);
