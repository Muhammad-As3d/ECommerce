namespace ECommerce.Application.Features.Orders.Commands.GuestCheckout;

public sealed class GuestCheckoutCommandValidator : AbstractValidator<GuestCheckoutCommand>
{
    private const int MaxItems = 50;

    public GuestCheckoutCommandValidator()
    {
        RuleFor(x => x.CheckoutKey).NotEmpty();
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(256);
        RuleFor(x => x.Address).NotNull().SetValidator(new ShippingAddressInfoValidator());

        RuleFor(x => x.Items)
            .Cascade(CascadeMode.Stop)
            .NotEmpty()
            .Must(items => items.Count <= MaxItems)
            .Must(items => items.DistinctBy(x => x.ProductVariantId).Count() == items.Count);

        RuleForEach(x => x.Items).ChildRules(item =>
        {
            item.RuleFor(x => x.ProductVariantId).NotEmpty();
            item.RuleFor(x => x.Quantity).GreaterThan(0);
        });
    }
}

public sealed class ShippingAddressInfoValidator : AbstractValidator<ShippingAddressInfo>
{
    public ShippingAddressInfoValidator()
    {
        RuleFor(x => x.FullName).NotEmpty().MaximumLength(200);
        RuleFor(x => x.PhoneNumber).NotEmpty().Length(10, 15);
        RuleFor(x => x.Street).NotEmpty().MaximumLength(250);
        RuleFor(x => x.City).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Governorate).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Country).NotEmpty().MaximumLength(100);
        RuleFor(x => x.PostalCode).MaximumLength(20);
    }
}
