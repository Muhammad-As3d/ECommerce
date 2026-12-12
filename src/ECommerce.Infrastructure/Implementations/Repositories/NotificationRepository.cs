namespace ECommerce.Infrastructure.Implementations.Repositories;

internal class NotificationRepository(ApplicationDbContext context) : INotificationRepository
{
    public Task<int> MarkAsReadAsync(Guid id, string userId, CancellationToken cancellationToken = default) =>
        context.Notifications
            .Where(n => n.Id == id && n.UserId == userId)
            .ExecuteUpdateAsync(s => s.SetProperty(n => n.IsRead, true), cancellationToken);

    public async Task<int> MarkAllAsReadAsync(string userId, CancellationToken cancellationToken = default) =>
        await context.Notifications
            .Where(x => x.UserId == userId && !x.IsRead)
            .ExecuteUpdateAsync(s => s.SetProperty(x => x.IsRead, true), cancellationToken);
}
