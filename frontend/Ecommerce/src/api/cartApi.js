import { apiFetch } from "./client";

// CartsController — [Authorize(Roles = Customer)]

// → { id, cartItems: [{ id, productId, productName, imageUrl, unitPrice, quantity, subtotal, isInStock }],
//     subtotal, discount, total, itemCount }
export const getCart = () => apiFetch("/api/v1/carts", { auth: true });

export const addCartItem = (productId, quantity) =>
  apiFetch("/api/v1/carts/item", { method: "POST", auth: true, body: { productId, quantity } });

export const updateCartItem = (cartItemId, quantity) =>
  apiFetch(`/api/v1/carts/item/${cartItemId}`, { method: "PUT", auth: true, body: { quantity } });

export const deleteCartItem = (cartItemId) =>
  apiFetch(`/api/v1/carts/item/${cartItemId}`, { method: "DELETE", auth: true });

export const clearCart = () => apiFetch("/api/v1/carts/clear", { method: "DELETE", auth: true });
