// OrderStatus enum (serialized as a string) → label, badge color, and the admin's next step.
// Admin flow (Order.cs):  Confirmed → Processing → Shipped → Delivered
// Labels come from i18n ("orderStatus.Confirmed"…) and are translated when READ (inside the
// functions below), not when this file loads — so they follow the language switch.
import { t } from "../i18n";

const STATUS_TONE = {
  PendingPayment: "warn",
  Confirmed: "info",
  Processing: "warn",
  Shipped: "ink",
  Delivered: "good",
  Cancelled: "muted",
  PaymentFailed: "bad",
  ReturnRequested: "warn",
  Returned: "muted",
  Refunded: "muted",
};

// t() returns the key itself when there is no text → unknown enum value? show it as-is
function translated(key, fallback) {
  const text = t(key);
  return text === key ? fallback : text;
}

export const statusLabel = (status) => translated(`orderStatus.${status}`, status);
// short label for chips / badges: "جديد" instead of "جديد — مستني التجهيز"
export const statusShort = (status) => translated(`orderStatus.${status}Short`, statusLabel(status));
export const statusTone = (status) => STATUS_TONE[status] ?? "muted";

// Chips above the orders table, in the order the admin works through them
export const STATUS_FILTERS = ["Confirmed", "Processing", "Shipped", "Delivered", "PendingPayment", "PaymentFailed", "Cancelled"];

// What the admin can do next for each status (the backend rejects anything else with 409)
const NEXT_ACTIONS = {
  Confirmed: { key: "process", icon: "play" },
  Processing: { key: "ship", icon: "truck" },
  Shipped: { key: "deliver", icon: "done" },
};

// → { key: "ship", icon: "truck", label: "اشحن الطلب", hint: "…" } or undefined (no step for this status)
export function nextAction(status) {
  const action = NEXT_ACTIONS[status];
  if (!action) return undefined;
  return { ...action, label: t(`nextAction.${action.key}`), hint: t(`nextAction.${action.key}Hint`) };
}

// The admin can cancel until the order leaves with the courier (same rule as Order.Cancel()).
const CANCELLABLE = ["PendingPayment", "PaymentFailed", "Confirmed", "Processing"];
export const canCancel = (status) => CANCELLABLE.includes(status);

// Statuses where the admin has nothing to do but wait for the customer → a short note instead of a button
const WAITING = ["PendingPayment", "PaymentFailed"];
export const waitingNote = (status) => (WAITING.includes(status) ? t(`waiting.${status}`) : undefined);

export const paymentMethodLabel = (method) => translated(`paymentMethod.${method}`, method);

const PAYMENT_TONE = {
  Pending: "muted",
  RequiresAction: "warn",
  Processing: "warn",
  Succeeded: "good",
  Failed: "bad",
  Cancelled: "muted",
  PartiallyRefunded: "muted",
  Refunded: "muted",
};

export const paymentStatusLabel = (status) => translated(`paymentStatus.${status}`, status);
export const paymentStatusTone = (status) => PAYMENT_TONE[status] ?? "muted";
