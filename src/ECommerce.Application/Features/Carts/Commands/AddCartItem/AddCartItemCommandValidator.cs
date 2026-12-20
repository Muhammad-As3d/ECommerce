namespace ECommerce.Application.Features.Carts.Commands.AddCartItem;

public class AddCartItemCommandValidator : AbstractValidator<AddCartItemCommand>
{
    public AddCartItemCommandValidator()
    {
        RuleFor(x => x.ProductVariantId).NotEmpty();

        RuleFor(x => x.Quantity)
            .GreaterThan(0);
    }
}
