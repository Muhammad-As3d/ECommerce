using ECommerce.Application.Contracts.Banners;

namespace ECommerce.Application.Features.Banners.Queries.GetBannerForEdit;

public record GetBannerForEditQuery(Guid Id) : IRequest<Result<BannerForEditResponse>>;

public class GetBannerForEditQueryHandler(IUnitOfWork unitOfWork)
    : IRequestHandler<GetBannerForEditQuery, Result<BannerForEditResponse>>
{
    public async Task<Result<BannerForEditResponse>> Handle(GetBannerForEditQuery request, CancellationToken cancellationToken)
    {
        var banner = await unitOfWork
            .Repository<Banner>()
            .GetByPredicateProjectAsync<BannerForEditResponse>(x => x.Id == request.Id && !x.IsDeleted, cancellationToken);

        return banner is null
            ? BannerErrors.NotFound(request.Id)
            : Result.Success(banner);
    }
}
