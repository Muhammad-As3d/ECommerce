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
