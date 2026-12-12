// OrderStatus enum (serialized as a string) → Arabic label, badge color, and the admin's next step.
// Admin flow (Order.cs):  Confirmed → Processing → Shipped → Delivered
export const ORDER_STATUS = {
  PendingPayment: { label: "مستني الدفع", tone: "warn" },
  Confirmed: { label: "جديد — مستني التجهيز", short: "جديد", tone: "info" },
  Processing: { label: "بيتجهز", tone: "warn" },
  Shipped: { label: "اتشحن", tone: "ink" },
  Delivered: { label: "اتسلّم", tone: "good" },
  Cancelled: { label: "اتلغى", tone: "muted" },
  PaymentFailed: { label: "الدفع فشل", tone: "bad" },
  ReturnRequested: { label: "طلب إرجاع", tone: "warn" },
  Returned: { label: "اترجع", tone: "muted" },
  Refunded: { label: "اتردت الفلوس", tone: "muted" },
};

export const statusLabel = (status) => ORDER_STATUS[status]?.label ?? status;
export const statusShort = (status) => ORDER_STATUS[status]?.short ?? statusLabel(status);
export const statusTone = (status) => ORDER_STATUS[status]?.tone ?? "muted";

// Chips above the orders table, in the order the admin works through them
export const STATUS_FILTERS = ["Confirmed", "Processing", "Shipped", "Delivered", "PendingPayment", "PaymentFailed", "Cancelled"];

// What the admin can do next for each status (the backend rejects anything else with 409)
export const NEXT_ACTION = {
  Confirmed: { key: "process", label: "ابدأ التجهيز", icon: "play", hint: "الطلب اتأكد. ابدأ جهّزه عشان تقدر تشحنه." },
  Processing: { key: "ship", label: "اشحن الطلب", icon: "truck", hint: "لما الطلب يخرج مع شركة الشحن، سجّل رقم التتبع." },
  Shipped: { key: "deliver", label: "اتسلّم للعميل", icon: "done", hint: "أكّد إن العميل استلم. لو الدفع كاش هيتسجل إنه اتدفع." },
};

export const PAYMENT_METHOD = { CashOnDelivery: "كاش عند الاستلام", Card: "كارت", ApplePay: "Apple Pay" };

export const PAYMENT_STATUS = {
  Pending: { label: "لسه", tone: "muted" },
  RequiresAction: { label: "محتاج إجراء", tone: "warn" },
  Processing: { label: "جاري", tone: "warn" },
  Succeeded: { label: "اتدفع", tone: "good" },
  Failed: { label: "فشل", tone: "bad" },
  Cancelled: { label: "اتلغى", tone: "muted" },
  PartiallyRefunded: { label: "مردود جزئي", tone: "muted" },
  Refunded: { label: "اتردّ", tone: "muted" },
};
