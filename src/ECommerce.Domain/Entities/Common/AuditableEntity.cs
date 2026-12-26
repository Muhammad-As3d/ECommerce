namespace ECommerce.Domain.Entities.Common;

public abstract class AuditableEntity : BaseEntity
{
    public string? CreatedById { get; set; }
    public DateTime CreatedOn { get; set; } = DateTime.UtcNow;
    public string? UpdatedById { get; set; }
    public DateTime? UpdatedOn { get; set; }
}
