import { apiFetch, toQuery } from "./client";

// GET api/v1/admin/orders → PaginatedList<OrderAdminResponse>   (Admin role)
// filters: orderStatus ("Confirmed"), orderNumber, startDate, endDate, sortColumn ("createdon" | "totalamount"),
//          isDescending, pageNumber, pageSize
// item: { id, orderNumber, customerName, status, paymentStatus, createdOn, paymentMethod, subTotal, totalAmount, userId }
export const getOrders = (filters) => apiFetch(`/api/v1/admin/orders${toQuery(filters)}`);

// How many orders have this status? (pageSize 2 is the smallest the validator accepts)
export const countOrders = async (orderStatus) => (await getOrders({ orderStatus, pageSize: 2 })).totalCount;

// GET api/v1/orders/{id}/status-history → { orderId, history: [{ status, changedAt }] }
export const getStatusHistory = (id) => apiFetch(`/api/v1/orders/${id}/status-history`);

// Confirmed → Processing
export const startProcessing = (id) => apiFetch(`/api/v1/admin/orders/${id}/process`, { method: "POST" });

// Processing → Shipped
// body: { trackingNumber, shippingProvider, estimatedDeliveryFrom, estimatedDeliveryTo }
// The customer gets a live notification (SignalR) when this succeeds.
export const markShipped = (id, body) => apiFetch(`/api/v1/admin/orders/${id}/ship`, { method: "POST", body });

// Shipped → Delivered (cash on delivery: also marks the cash payment as paid)
export const markDelivered = (id) => apiFetch(`/api/v1/admin/orders/${id}/deliver`, { method: "POST" });

// ---------- Not in the backend yet (see the list of backend tasks) ----------
// The panel calls them anyway: until they exist they answer 404/405 and the panel shows a note.

// GET api/v1/admin/orders/{id} → OrderAdminDetailsResponse
// { id, orderNumber, status, createdOn, paymentMethod, paymentStatus, currency,
//   customerName, customerEmail,
//   subTotal, discountAmount, shippingFee, taxAmount, totalAmount,
//   shippingAddress: { fullName, phoneNumber, street, city, governorate, country, postalCode },
//   items: [{ id, productName, variant, sku, unitPrice, quantity, totalPrice }],
//   trackingNumber, shippingProvider, estimatedDeliveryFrom, estimatedDeliveryTo,
//   cancellationReason, cancelledAt,
//   payments: [{ id, method, status, amount, refundedAmount, providerChargeId, failureMessage, paidAt, createdOn }] }
export const getOrderDetails = (id) => apiFetch(`/api/v1/admin/orders/${id}`);

// POST api/v1/admin/orders/{id}/cancel  body: { reason }  → CancelOrderResponse { orderId, status, ... }
// Allowed while PendingPayment | PaymentFailed | Confirmed | Processing. Puts the stock back;
// a paid card order must also be refunded on Paymob.
export const cancelOrder = (id, reason) =>
  apiFetch(`/api/v1/admin/orders/${id}/cancel`, { method: "POST", body: { reason } });

// A route that doesn't exist answers 404 with an empty body (no "code"), or 405.
// A real "Order.NotFound" is also 404 but carries its code, so it isn't mistaken for this.
export const isMissingEndpoint = (error) => (error?.status === 404 && !error.code) || error?.status === 405;
