import { useState } from "react";
import { useCart } from "../cart/CartContext";
import { t } from "../i18n";

// Everything behind "quantity + add to cart" for one chosen variant.
// Shared by the product card and the product page, so the stock rules are written once.
export function usePurchase(product, variant) {
  const { items, addToCart, busyId } = useCart();
  const [quantity, setQuantity] = useState(1);

  const stock = variant?.stock ?? 0;
  const alreadyInCart = items.find((item) => item.productVariantId === variant?.id)?.quantity ?? 0;
  const canStillAdd = Math.max(stock - alreadyInCart, 0);
  const isOutOfStock = stock <= 0;
  const isBusy = !!variant && busyId === variant.id;

  async function add() {
    const added = await addToCart(product, variant, quantity);
    if (added) setQuantity(1);
    return added;
  }

  let label = t("product.addToCart");
  if (isOutOfStock) label = t("product.outOfStock");
  else if (canStillAdd === 0) label = t("product.allInCart");
  else if (isBusy) label = t("product.adding");

  return {
    quantity,
    setQuantity,
    maxQuantity: Math.max(canStillAdd, 1),
    stock,
    alreadyInCart,
    isOutOfStock,
    isBusy,
    isDisabled: isOutOfStock || canStillAdd === 0 || isBusy,
    label,
    add,
  };
}
