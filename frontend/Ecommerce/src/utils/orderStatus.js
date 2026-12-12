// OrderStatus enum names from the API (JsonStringEnumConverter) → Arabic label + colour group
const STATUSES = {
  PendingPayment: { label: "في انتظار الدفع", tone: "warn" },
  Confirmed: { label: "اتأكد", tone: "info" },
  Processing: { label: "بيتجهز", tone: "info" },
  Shipped: { label: "اتشحن", tone: "info" },
  Delivered: { label: "اتسلّم", tone: "good" },
  Cancelled: { label: "اتلغى", tone: "bad" },
  PaymentFailed: { label: "الدفع فشل", tone: "bad" },
  ReturnRequested: { label: "طلب مرتجع", tone: "warn" },
  Returned: { label: "اترجع", tone: "muted" },
  Refunded: { label: "الفلوس رجعت", tone: "muted" },
};

export const statusInfo = (status) => STATUSES[status] ?? { label: status, tone: "muted" };

// Order.Cancel() on the backend refuses these statuses
const NOT_CANCELLABLE = ["Shipped", "Delivered", "Cancelled", "Refunded", "Returned", "ReturnRequested"];
export const canCancel = (status) => !NOT_CANCELLABLE.includes(status);

export const PAYMENT_METHODS = {
  CashOnDelivery: "الدفع عند الاستلام",
  Card: "كارت (فيزا / ماستركارد)",
};
