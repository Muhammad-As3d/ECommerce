// Prices, numbers and dates in the current language: Arabic digits (٣٥٠ ج.م.) in Arabic,
// Latin digits (EGP 350) in English. getLocale() is read at call time, so after switching the
// language the next render already uses the new format.
import { getLocale } from "../i18n";

// The API sends DateTime from SQL Server without "Z" ("2026-12-01T10:00:00") but it IS UTC.
// Without the Z the browser would read it as local time and show it 2 hours off in Egypt.
export function toDate(value) {
  if (!value) return null;
  if (typeof value === "string" && !/(Z|[+-]\d\d:\d\d)$/.test(value)) return new Date(`${value}Z`);
  return new Date(value);
}

export const formatPrice = (value) =>
  new Intl.NumberFormat(getLocale(), {
    style: "currency",
    currency: "EGP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value ?? 0);

export const formatNumber = (value) => new Intl.NumberFormat(getLocale()).format(value ?? 0);

export const formatDate = (value) =>
  value ? new Intl.DateTimeFormat(getLocale(), { dateStyle: "medium" }).format(toDate(value)) : "";

export const formatDateTime = (value) =>
  value ? new Intl.DateTimeFormat(getLocale(), { dateStyle: "medium", timeStyle: "short" }).format(toDate(value)) : "";

// "2026-12-15" (from <input type="date">) → ISO string the API's DateTimeOffset accepts
export const dateInputToIso = (value) => (value ? new Date(`${value}T00:00:00`).toISOString() : null);

// today + n days as "YYYY-MM-DD" for <input type="date">
export function dateInputFromToday(days = 0) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// "Muhammad Asaad" → "MA" for avatars
export const initials = (first, last) => `${first?.[0] ?? ""}${last?.[0] ?? ""}`.toUpperCase() || "?";
