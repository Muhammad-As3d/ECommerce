import { t } from "../i18n";

// OrderStatus enum names from the API (JsonStringEnumConverter) → colour group.
// The label comes from i18n: orderStatus.<Name> in ar.js / en.js
const TONES = {
  PendingPayment: "warn",
  Confirmed: "info",
  Processing: "info",
  Shipped: "info",
  Delivered: "good",
  Cancelled: "bad",
  PaymentFailed: "bad",
  ReturnRequested: "warn",
  Returned: "muted",
  Refunded: "muted",
};

export const statusInfo = (status) =>
  status in TONES ? { label: t(`orderStatus.${status}`), tone: TONES[status] } : { label: status, tone: "muted" };

// Order.Cancel() on the backend refuses these statuses
const NOT_CANCELLABLE = ["Shipped", "Delivered", "Cancelled", "Refunded", "Returned", "ReturnRequested"];
export const canCancel = (status) => !NOT_CANCELLABLE.includes(status);

export const PAYMENT_METHODS = ["CashOnDelivery", "Card"];
export const paymentMethodLabel = (method) => (PAYMENT_METHODS.includes(method) ? t(`paymentMethods.${method}`) : method);
