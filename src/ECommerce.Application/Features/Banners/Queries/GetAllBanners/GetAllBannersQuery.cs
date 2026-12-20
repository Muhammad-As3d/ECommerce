using ECommerce.Application.Contracts.Banners;
using ECommerce.Application.Specifications.BannerSpecifications;

namespace ECommerce.Application.Features.Banners.Queries.GetAllBanners;

public record GetAllBannersQuery : IRequest<IEnumerable<BannerAdminResponse>>;

public class GetAllBannersQueryHandler(IUnitOfWork unitOfWork)
    : IRequestHandler<GetAllBannersQuery, IEnumerable<BannerAdminResponse>>
{
    public async Task<IEnumerable<BannerAdminResponse>> Handle(GetAllBannersQuery request, CancellationToken cancellationToken) =>
        await unitOfWork
            .Repository<Banner>()
            .GetAllSpecProjectAsync<BannerAdminResponse>(new AllBannersSpecification(), cancellationToken) ?? [];
}
