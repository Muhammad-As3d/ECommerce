namespace ECommerce.Application.Features.Banners.Commands.DeleteBanner;

public record DeleteBannerCommand(Guid Id) : IRequest<Result>;

internal class DeleteBannerCommandHandler(IUnitOfWork unitOfWork) : IRequestHandler<DeleteBannerCommand, Result>
{
    public async Task<Result> Handle(DeleteBannerCommand request, CancellationToken cancellationToken)
    {
        var repo = unitOfWork.Repository<Banner>();

        var isExists = await repo.AnyAsync(x => x.Id == request.Id && !x.IsDeleted, cancellationToken);

        if (!isExists)
            return BannerErrors.NotFound(request.Id);

        // Soft delete: the row and its pictures stay as an archive.
        await repo.SoftDeleteAsync(request.Id, cancellationToken);

        return Result.Success();
    }
}
