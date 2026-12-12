import { apiFetch } from "./client";

// OrdersController — customer endpoints, [Authorize(Roles = Customer)]

// paymentMethod: "CashOnDelivery" | "Card"  (the API uses JsonStringEnumConverter, so enum names work)
// → OrderResponse { id, orderNumber, status, totalAmount, currency, payment }
export const checkout = ({ shippingAddressId, paymentMethod, couponCode }) =>
  apiFetch("/api/v1/orders/checkout", {
    method: "POST",
    auth: true,
    body: { shippingAddressId, paymentMethod, couponCode: couponCode || null },
  });

// → PaginatedList<OrderUserResponse> { items: [{ id, orderNumber, status, createdOn, itemCount, totalAmount, ... }] }
export const getOrders = (pageNumber = 1, pageSize = 10) =>
  apiFetch(`/api/v1/orders?pageNumber=${pageNumber}&pageSize=${pageSize}`, { auth: true });

// → OrderDetailsResponse { ..., shippingAddress, items: [{ productName, unitPrice, quantity, totalPrice }] }
export const getOrder = (id) => apiFetch(`/api/v1/orders/${id}`, { auth: true });

// → { orderId, history: [{ status, changedAt }] }
export const getOrderHistory = (id) => apiFetch(`/api/v1/orders/${id}/status-history`, { auth: true });

export const cancelOrder = (id, reason) =>
  apiFetch(`/api/v1/orders/${id}/cancel`, { method: "POST", auth: true, body: { reason } });
