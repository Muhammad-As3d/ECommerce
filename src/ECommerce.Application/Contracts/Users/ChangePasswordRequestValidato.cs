using ECommerce.Application.Abstractions.Constants;

namespace ECommerce.Application.Contracts.Users;

public class ChangePasswordRequestValidator : AbstractValidator<ChangePasswordRequest>
{
    public ChangePasswordRequestValidator(IStringLocalizer localizer)
    {
        RuleFor(x => x.CurrentPassword)
            .NotEmpty();

        RuleFor(x => x.NewPassword)
            .NotEmpty()
            .Matches(RegexPattern.Password)
            .WithErrorCode("Validation.WeakPassword")
            .WithMessage(_ => localizer["Validation.WeakPassword"].Value)
            .NotEqual(x => x.CurrentPassword);
    }
}
