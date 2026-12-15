using ECommerce.Application.Abstractions.Constants;

namespace ECommerce.Application.Contracts.Users;

public class ResetPasswordRequestValidator : AbstractValidator<ResetPasswordRequest>
{
    public ResetPasswordRequestValidator(IStringLocalizer localizer)
    {
        RuleFor(x => x.Email)
            .NotEmpty()
            .EmailAddress();

        RuleFor(x => x.Code)
            .NotEmpty();

        RuleFor(x => x.NewPassword)
            .NotEmpty()
            .Matches(RegexPattern.Password)
            .WithErrorCode("Validation.WeakPassword")
            .WithMessage(_ => localizer["Validation.WeakPassword"].Value);
    }
}