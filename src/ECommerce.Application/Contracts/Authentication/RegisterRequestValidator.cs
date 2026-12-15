using ECommerce.Application.Abstractions.Constants;

namespace ECommerce.Application.Contracts.Authentication;

public class RegisterRequestValidator : AbstractValidator<RegisterRequest>
{
    public RegisterRequestValidator(IStringLocalizer localizer)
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
    }
}
