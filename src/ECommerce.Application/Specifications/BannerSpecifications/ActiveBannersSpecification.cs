namespace ECommerce.Application.Specifications.BannerSpecifications;

// What the customer sees: switched on, not deleted, and inside its date range right now.
public class ActiveBannersSpecification : Specification<Banner>
{
    public ActiveBannersSpecification(BannerPosition? position)
    {
        var now = DateTimeOffset.UtcNow;

        Predicate = x =>
            !x.IsDeleted && x.IsActive &&
            (!position.HasValue || x.Position == position) &&
            (x.StartsOn == null || x.StartsOn <= now) &&
            (x.EndsOn == null || x.EndsOn > now);

        SortingBy(x => x.DisplayOrder);
    }
}
