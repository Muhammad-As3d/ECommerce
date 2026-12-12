const priceFormatter = new Intl.NumberFormat("ar-EG", {
  style: "currency",
  currency: "EGP",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
const numberFormatter = new Intl.NumberFormat("ar-EG");
const dateFormatter = new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium" });
const dateTimeFormatter = new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium", timeStyle: "short" });

// The API sends DateTime from SQL Server without "Z" ("2026-12-01T10:00:00") but it IS UTC.
// Without the Z the browser would read it as local time and show it 2 hours off in Egypt.
export function toDate(value) {
  if (!value) return null;
  if (typeof value === "string" && !/(Z|[+-]\d\d:\d\d)$/.test(value)) return new Date(`${value}Z`);
  return new Date(value);
}

export const formatPrice = (value) => priceFormatter.format(value ?? 0);
export const formatNumber = (value) => numberFormatter.format(value ?? 0);
export const formatDate = (value) => (value ? dateFormatter.format(toDate(value)) : "");
export const formatDateTime = (value) => (value ? dateTimeFormatter.format(toDate(value)) : "");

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
