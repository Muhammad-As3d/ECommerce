namespace ECommerce.Application.Features.Carts.Commands.AddCartItem;

internal class AddCartItemCommandHandler(IUnitOfWork unitOfWork, ICurrentUser currentUser)
    : IRequestHandler<AddCartItemCommand, Result<Guid>>
{
    public async Task<Result<Guid>> Handle(AddCartItemCommand request, CancellationToken cancellationToken)
    {
        var variantRepository = unitOfWork.Repository<ProductVariant>();
        var cartRepository = unitOfWork.Repository<Cart>();
        var cartItemRepository = unitOfWork.Repository<CartItem>();

        var variant = await variantRepository
            .GetByPredicateProjectAsync(
            x => x.Id == request.ProductVariantId && !x.IsDeleted && !x.Product.IsDeleted && x.Product.IsActive,
            x => new ProductCartInfo(
                x.Stock,
                x.Price), cancellationToken);

        if (variant is null)
            return ProductErrors.VariantNotFound(request.ProductVariantId);

        if (variant.Stock < request.Quantity)
            return CartErrors.QuantityNotAvailable;

        var cartId = await cartRepository
            .GetByPredicateProjectAsync(x => x.UserId == currentUser.Id, x => (Guid?)x.Id,
            cancellationToken);

        if (cartId is null)
        {
            var cart = Cart.Create(currentUser.Id);
            await cartRepository.AddAsync(cart, cancellationToken);

            cartId = cart.Id;
        }

        var variantAlreadyExists = await cartItemRepository
            .AnyAsync(x => x.ProductVariantId == request.ProductVariantId && x.CartId == cartId.Value, cancellationToken);

        if (variantAlreadyExists)
            return CartErrors.ProductIsOnCart;

        var cartItem = CartItem.Create(cartId.Value, request.ProductVariantId, request.Quantity, variant.Price);
        await cartItemRepository.AddAsync(cartItem, cancellationToken);

        await unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(cartId.Value);
    }
}