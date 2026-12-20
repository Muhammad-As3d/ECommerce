import { t } from "../i18n";
import { formatNumber } from "./format";

// A variant = one buyable choice of a product: { id, roastLevel, blendType, weightGrams, price, stock, sku }
// roastLevel: "Light" | "Medium" | "Dark" | null   —   blendType: "Plain" | "Spiced" | null

// This many left or fewer → "آخر ٣ قطع"
export const LOW_STOCK = 5;

// One row of buttons per attribute, in the order they show on screen.
const ATTRIBUTES = ["roastLevel", "blendType", "weightGrams"];

const ORDER = { Light: 1, Medium: 2, Dark: 3, Plain: 1, Spiced: 2 };
const rank = (value) => ORDER[value] ?? value ?? 0;

// "Medium" → "وسط" , 250 → "٢٥٠ جم"
export function optionLabel(attribute, value) {
  if (value == null) return t("variant.unspecified");
  if (attribute === "weightGrams") return t("variant.grams", { count: formatNumber(value) });
  return t(`variant.${attribute}.${value}`);
}

// → [{ attribute, options: [{ value, inStock }] }]
// An attribute nobody filled (instant coffee has no roast) gets no row.
export function optionGroups(variants) {
  return ATTRIBUTES.map((attribute) => {
    const values = [...new Set(variants.map((v) => v[attribute]))].sort((a, b) => rank(a) - rank(b));
    return {
      attribute,
      options: values.map((value) => ({
        value,
        inStock: variants.some((v) => v[attribute] === value && v.stock > 0),
      })),
    };
  }).filter((group) => group.options.some((option) => option.value != null));
}

// Specs of the chosen variant: [{ attribute, value }], without the ones it doesn't have.
export const filledAttributes = (variant) =>
  ATTRIBUTES.filter((a) => variant[a] != null).map((attribute) => ({ attribute, value: variant[attribute] }));

// "وسط - محوج - ٢٥٠ جم"
export const variantLabel = (variant) =>
  filledAttributes(variant)
    .map(({ attribute, value }) => optionLabel(attribute, value))
    .join(" - ");

// What is selected when the card opens: the first choice that can actually be bought.
export const defaultVariant = (variants) => variants.find((v) => v.stock > 0) ?? variants[0];

// The customer pressed one button. Keep their other choices if that combination exists;
// otherwise jump to the closest one that does (not every roast is sold in every weight).
export function pickVariant(variants, current, attribute, value) {
  const score = (v) =>
    ATTRIBUTES.filter((a) => a !== attribute && v[a] === current[a]).length * 2 + (v.stock > 0 ? 1 : 0);

  return variants
    .filter((v) => v[attribute] === value)
    .reduce((best, v) => (best && score(best) >= score(v) ? best : v), undefined);
}
