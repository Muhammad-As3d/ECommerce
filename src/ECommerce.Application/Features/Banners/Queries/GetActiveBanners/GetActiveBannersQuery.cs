using ECommerce.Application.Contracts.Banners;
using ECommerce.Application.Specifications.BannerSpecifications;

namespace ECommerce.Application.Features.Banners.Queries.GetActiveBanners;

public record GetActiveBannersQuery(BannerPosition? Position) : IRequest<IEnumerable<BannerResponse>>;

public class GetActiveBannersQueryHandler(IUnitOfWork unitOfWork)
    : IRequestHandler<GetActiveBannersQuery, IEnumerable<BannerResponse>>
{
    public async Task<IEnumerable<BannerResponse>> Handle(GetActiveBannersQuery request, CancellationToken cancellationToken)
    {
        var spec = new ActiveBannersSpecification(request.Position);

        return await unitOfWork
            .Repository<Banner>()
            .GetAllSpecProjectAsync<BannerResponse>(spec, cancellationToken) ?? [];
    }
}
