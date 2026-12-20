using ECommerce.Domain.Abstractions;

namespace ECommerce.Domain.Errors;

public static class BannerErrors
{
    public static Error NotFound(Guid id) =>
        Error.NotFound("Banner.NotFound", $"Banner with ID '{id}' was not found.", id);
}
