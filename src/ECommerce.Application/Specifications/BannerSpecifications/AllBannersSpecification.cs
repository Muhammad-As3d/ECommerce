namespace ECommerce.Application.Specifications.BannerSpecifications;

// What the admin sees: hidden, scheduled and expired banners too. Only deleted ones are left out.
public class AllBannersSpecification : Specification<Banner>
{
    public AllBannersSpecification()
    {
        Predicate = x => !x.IsDeleted;

        SortingBy(x => x.DisplayOrder);
    }
}
