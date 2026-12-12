namespace ECommerce.Application.Features.Orders.Commands.OrderCheckout;

public sealed class OrderCheckoutCommandValidator : AbstractValidator<OrderCheckoutCommand>
{
    public OrderCheckoutCommandValidator()
    {
        RuleFor(x => x.ShippingAddressId)
            .NotEmpty();

        RuleFor(x => x.PaymentMethod)
            .IsInEnum()
            .WithMessage("Unsupported payment method.");

        RuleFor(x => x.CouponCode)
            .MaximumLength(50)
            .When(x => !string.IsNullOrWhiteSpace(x.CouponCode));
    }
}
