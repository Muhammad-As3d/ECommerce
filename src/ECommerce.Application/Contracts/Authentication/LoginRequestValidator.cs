using ECommerce.Application.Abstractions.Constants;
using FluentValidation;

namespace ECommerce.Application.Contracts.Authentication;

public class LoginRequestValidator : AbstractValidator<LoginRequest>
{
    public LoginRequestValidator(IStringLocalizer localizer)
    {
        RuleFor(x => x.Email)
            .NotEmpty()
            .EmailAddress();

        RuleFor(x => x.Password)
            .NotEmpty()
            .Matches(RegexPattern.Password)
            .WithErrorCode("Validation.WeakPassword")
            .WithMessage(_ => localizer["Validation.WeakPassword"].Value);
    }
}
