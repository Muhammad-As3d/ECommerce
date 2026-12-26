namespace ECommerce.Infrastructure.Implementations.Services;

public class CurrentUser(IHttpContextAccessor httpContextAccessor) : ICurrentUser
{
    private readonly ClaimsPrincipal? User = httpContextAccessor.HttpContext?.User;
    public bool IsAuthenticated => User?.Identity?.IsAuthenticated == true;

    public string Id => User?.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? throw new UnauthorizedAccessException("User is not authenticated.");

    public string Email => User?.FindFirstValue(ClaimTypes.Email)
        ?? throw new UnauthorizedAccessException("User is not authenticated.");

    public string FullName
    {
        get
        {
            var name = $"{User?.FindFirstValue(ClaimTypes.GivenName)} {User?.FindFirstValue(ClaimTypes.Surname)}".Trim();
            return name.Length > 0 ? name : throw new UnauthorizedAccessException("User is not authenticated.");
        }
    }

    public bool IsAdmin => User.IsInRole(DefaultRoles.Admin.Name);
}
