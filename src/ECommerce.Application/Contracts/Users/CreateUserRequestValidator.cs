using ECommerce.Application.Abstractions.Constants;

namespace ECommerce.Application.Contracts.Users;

public class CreateUserRequestValidator : AbstractValidator<CreateUserRequest>
{
    public CreateUserRequestValidator(IStringLocalizer localizer)
    {
        RuleFor(x => x.FirstName)
           .Length(3, 100)
           .NotEmpty();

        RuleFor(x => x.LastName)
            .Length(3, 100)
            .NotEmpty();

        RuleFor(x => x.Email)
            .NotEmpty()
            .EmailAddress();

        RuleFor(x => x.Password)
            .NotEmpty()
            .Matches(RegexPattern.Password)
            .WithErrorCode("Validation.WeakPassword")
            .WithMessage(_ => localizer["Validation.WeakPassword"].Value);

        RuleFor(x => x.Roles)
            .NotNull()
            .NotEmpty();

        RuleFor(x => x.Roles)
            .Must(x => x.Distinct().Count() == x.Count)
            .WithErrorCode("Validation.DuplicatedRoles")
            .WithMessage(_ => localizer["Validation.DuplicatedRoles"].Value)
            .When(x => x.Roles != null);
    }
}
