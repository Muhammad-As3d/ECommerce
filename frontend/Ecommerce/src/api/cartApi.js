import { apiFetch } from "./client";

// CartsController — [Authorize(Roles = Customer)]

// → { id, cartItems: [{ id, productId, productVariantId, productName, variant, imageUrl, unitPrice, quantity, subtotal, isInStock }],
//     subtotal, discount, total, itemCount }
// variant = the chosen roast / blend / weight as text, already translated: "وسط - محوج - 250 جم"
export const getCart = () => apiFetch("/api/v1/carts", { auth: true });

export const addCartItem = (productVariantId, quantity) =>
  apiFetch("/api/v1/carts/item", { method: "POST", auth: true, body: { productVariantId, quantity } });

export const updateCartItem = (cartItemId, quantity) =>
  apiFetch(`/api/v1/carts/item/${cartItemId}`, { method: "PUT", auth: true, body: { quantity } });

export const deleteCartItem = (cartItemId) =>
  apiFetch(`/api/v1/carts/item/${cartItemId}`, { method: "DELETE", auth: true });

export const clearCart = () => apiFetch("/api/v1/carts/clear", { method: "DELETE", auth: true });
