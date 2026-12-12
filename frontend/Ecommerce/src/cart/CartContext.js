import { createContext, useContext } from "react";

// The cart from GET api/v1/carts, shared by the header badge, product cards, cart page and checkout.
export const CartContext = createContext(null);

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside <CartProvider>");
  return value;
}
