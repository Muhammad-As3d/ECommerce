import { getLocale } from "../i18n";

// The locale is read on every call: "ar-EG" → ١٢٠ ج.م.‏ , "en-EG" → EGP 120
// Formatters are cached per locale because creating Intl objects is slow.
const cache = new Map();

function formatter(kind, options) {
  const key = `${getLocale()}|${kind}`;
  if (!cache.has(key)) {
    const Ctor = kind.startsWith("date") ? Intl.DateTimeFormat : Intl.NumberFormat;
    cache.set(key, new Ctor(getLocale(), options));
  }
  return cache.get(key);
}

const PRICE = { style: "currency", currency: "EGP", minimumFractionDigits: 0, maximumFractionDigits: 2 };

export const formatPrice = (value) => formatter("price", PRICE).format(value ?? 0);
export const formatNumber = (value) => formatter("number").format(value ?? 0);
export const formatDate = (value) =>
  value ? formatter("date", { dateStyle: "medium" }).format(new Date(value)) : "";
export const formatDateTime = (value) =>
  value ? formatter("datetime", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "";
