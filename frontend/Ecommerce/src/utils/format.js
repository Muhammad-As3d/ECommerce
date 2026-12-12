const priceFormatter = new Intl.NumberFormat("ar-EG", {
  style: "currency",
  currency: "EGP",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
const numberFormatter = new Intl.NumberFormat("ar-EG");
const dateFormatter = new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium" });
const dateTimeFormatter = new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium", timeStyle: "short" });

export const formatPrice = (value) => priceFormatter.format(value ?? 0);
export const formatNumber = (value) => numberFormatter.format(value ?? 0);
export const formatDate = (value) => (value ? dateFormatter.format(new Date(value)) : "");
export const formatDateTime = (value) => (value ? dateTimeFormatter.format(new Date(value)) : "");
