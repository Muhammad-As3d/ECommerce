namespace ECommerce.Application.Interfaces.Repositories;

public interface INotificationRepository
{
    Task<int> MarkAsReadAsync(Guid id, string userId, CancellationToken cancellationToken = default);
    Task<int> MarkAllAsReadAsync(string userId, CancellationToken cancellationToken = default);
}
