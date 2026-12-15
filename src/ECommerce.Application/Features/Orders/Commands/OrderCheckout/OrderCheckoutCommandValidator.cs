namespace ECommerce.Application.Features.Orders.Commands.OrderCheckout;

public sealed class OrderCheckoutCommandValidator : AbstractValidator<OrderCheckoutCommand>
{
    public OrderCheckoutCommandValidator(IStringLocalizer localizer)
    {
        RuleFor(x => x.ShippingAddressId)
            .NotEmpty();

        RuleFor(x => x.PaymentMethod)
            .IsInEnum()
            .WithErrorCode("Validation.UnsupportedPaymentMethod")
            .WithMessage(_ => localizer["Validation.UnsupportedPaymentMethod"].Value);

        RuleFor(x => x.CouponCode)
            .MaximumLength(50)
            .When(x => !string.IsNullOrWhiteSpace(x.CouponCode));
    }
}
