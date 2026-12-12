import { apiFetch } from "./client";

// POST api/v1/payments { orderId } → { paymentId, clientSecret, checkoutUrl }
// checkoutUrl is Paymob's payment page — we send the browser there.
export const createPayment = (orderId) =>
  apiFetch("/api/v1/payments", { method: "POST", auth: true, body: { orderId } });
