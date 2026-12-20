namespace ECommerce.Application.Features.Banners.Commands.ToggleStatus;

internal class ToggleStatusBannerCommandHandler(IUnitOfWork unitOfWork) : IRequestHandler<ToggleStatusBannerCommand, Result>
{
    public async Task<Result> Handle(ToggleStatusBannerCommand request, CancellationToken cancellationToken)
    {
        var repo = unitOfWork.Repository<Banner>();

        var isActive = await repo.GetByPredicateProjectAsync(
            x => x.Id == request.Id && !x.IsDeleted, x => (bool?)x.IsActive, cancellationToken);

        if (isActive is null)
            return BannerErrors.NotFound(request.Id);

        // Not repo.ToggleStatusAsync: that one flips IsDeleted, and here hidden is not the same as deleted.
        var banner = Banner.CreateStub(request.Id);
        repo.PartialUpdate(banner, banner.SetActive(!isActive.Value));
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}
