namespace ECommerce.Application.Contracts.Roles;

public class RoleRequestValidator : AbstractValidator<RoleRequest>
{
    public RoleRequestValidator(IStringLocalizer localizer)
    {
        RuleFor(x => x.Name)
            .NotEmpty()
            .Length(3, 50);

        RuleFor(x => x.Permissions)
            .NotNull()
            .NotEmpty();

        RuleFor(x => x.Permissions)
            .Must(x => x.Distinct().Count() == x.Count)
            .WithErrorCode("Validation.DuplicatedPermissions")
            .WithMessage(_ => localizer["Validation.DuplicatedPermissions"].Value)
            .When(x => x.Permissions != null);
    }
}  