// Variants of the product form: one table row = one ProductVariant in the database.
import { addVariant, deleteVariant, updateVariant } from "../api/catalogApi";
import { t } from "../i18n";
import { formatNumber } from "./format";

// Same values as the RoastLevel / BlendType enums on the backend
export const ROAST_LEVELS = ["Light", "Medium", "Dark"];
export const BLEND_TYPES = ["Plain", "Spiced"];

let nextKey = 0; // React needs a stable key, and a new row has no id yet

// API → row. Inputs work with text, so null becomes "".
export const toRow = (variant) => ({
  key: nextKey++,
  id: variant.id,
  roastLevel: variant.roastLevel ?? "",
  blendType: variant.blendType ?? "",
  weightGrams: variant.weightGrams,
  price: variant.price,
  stock: variant.stock,
});

// A new row starts with the same roast and blend as the row above it: usually only the weight and price differ.
export const newRow = (previous) => ({
  key: nextKey++,
  id: null, // not in the database yet
  roastLevel: previous?.roastLevel ?? "",
  blendType: previous?.blendType ?? "",
  weightGrams: "",
  price: "",
  stock: previous?.stock ?? "",
});

// row → ProductVariantRequest
export const toBody = (row) => ({
  roastLevel: row.roastLevel || null,
  blendType: row.blendType || null,
  weightGrams: Number(row.weightGrams),
  price: Number(row.price),
  stock: Number(row.stock),
});

// Number (1-based) of the first row that repeats an earlier one, or 0.
export function findDuplicate(rows) {
  const keys = rows.map((row) => [row.roastLevel, row.blendType, Number(row.weightGrams)].join("|"));
  return keys.findIndex((key, index) => keys.indexOf(key) !== index) + 1;
}

const isChanged = (saved, body) => Object.keys(body).some((field) => body[field] !== (saved[field] ?? null));

// Compare the rows with what is in the database and send only the differences.
// Untouched rows are never sent, so a sale that happens while this page is open keeps its new stock.
// onProgress(saved, rows) always runs, even if a request fails half way.
export async function saveVariants(productId, savedVariants, currentRows, onProgress) {
  let saved = [...savedVariants];
  let rows = [...currentRows];

  // run one request; on failure say which row it was
  async function send(row, request) {
    try {
      return await request();
    } catch (err) {
      const number = formatNumber(rows.indexOf(row) + 1);
      throw new Error(t("variants.rowError", { number, message: err.message }), { cause: err });
    }
  }

  async function deleteRemoved() {
    for (const variant of saved.filter((v) => !rows.some((row) => row.id === v.id))) {
      await deleteVariant(productId, variant.id);
      saved = saved.filter((v) => v.id !== variant.id);
    }
  }

  try {
    // Delete first, so a removed combination can be added again in the same save.
    // But the backend never lets a product reach zero variants: if all the old ones go, add the new ones first.
    const keepsOne = saved.some((v) => rows.some((row) => row.id === v.id));
    if (keepsOne) await deleteRemoved();

    for (const row of rows) {
      const body = toBody(row);
      const old = saved.find((v) => v.id === row.id);

      if (!old) {
        const id = await send(row, () => addVariant(productId, body));
        saved = [...saved, { ...body, id }];
        rows = rows.map((r) => (r.key === row.key ? { ...r, id } : r));
      } else if (isChanged(old, body)) {
        await send(row, () => updateVariant(productId, row.id, body));
        saved = saved.map((v) => (v.id === row.id ? { ...v, ...body } : v));
      }
    }

    if (!keepsOne) await deleteRemoved();
  } finally {
    onProgress(saved, rows);
  }
}
