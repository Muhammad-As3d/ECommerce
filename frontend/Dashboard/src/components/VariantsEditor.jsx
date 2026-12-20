// The table of variants inside the product form: roast, blend, weight, price, stock.
// rows = [{ key, id, roastLevel, blendType, weightGrams, price, stock }] (see utils/variants.js)
import { BLEND_TYPES, newRow, ROAST_LEVELS } from "../utils/variants";
import { formatNumber } from "../utils/format";
import { fieldError } from "../api/client";
import { useI18n } from "../i18n";
import Icon from "./Icon";

// Same limits as ProductVariantRequestValidator
const COLUMNS = [
  { field: "roastLevel", options: ROAST_LEVELS },
  { field: "blendType", options: BLEND_TYPES },
  { field: "weightGrams", input: { min: 1, step: 1 } },
  { field: "price", input: { min: 0.01, step: 0.01 } },
  { field: "stock", input: { min: 0, step: 1 } },
];

export default function VariantsEditor({ rows, onChange, error }) {
  const { t } = useI18n();

  const setCell = (key, field, value) => onChange(rows.map((row) => (row.key === key ? { ...row, [field]: value } : row)));

  // creating a product: the backend names the bad cell "Variants[0].Price"
  const cellError = (index, field) => fieldError(error, `Variants[${index}].${field}`);
  const messages = [
    fieldError(error, "Variants"),
    ...rows.flatMap((_, index) =>
      COLUMNS.map(({ field }) => cellError(index, field))
        .filter(Boolean)
        .map((message) => t("variants.rowError", { number: formatNumber(index + 1), message })),
    ),
  ].filter(Boolean);

  return (
    <div className="variants-editor span-2">
      <h2>{t("variants.title")}</h2>
      <p className="field-hint">{t("variants.hint")}</p>

      <div className="variants-scroll">
        <table>
          <thead>
            <tr>
              {COLUMNS.map(({ field }) => (
                <th key={field}>{t(`variants.${field}`)}</th>
              ))}
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.key}>
                {COLUMNS.map(({ field, options, input }) => {
                  const props = {
                    value: row[field],
                    onChange: (e) => setCell(row.key, field, e.target.value),
                    "aria-invalid": !!cellError(index, field),
                    "aria-label": t("variants.fieldOf", { field: t(`variants.${field}`), number: formatNumber(index + 1) }),
                  };
                  return (
                    <td key={field}>
                      {options ? (
                        <select {...props}>
                          <option value="">{t("variants.none")}</option>
                          {options.map((option) => (
                            <option key={option} value={option}>
                              {t(`variants.${option}`)}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input type="number" required {...input} {...props} />
                      )}
                    </td>
                  );
                })}
                <td>
                  <button
                    type="button"
                    className="icon-btn danger"
                    disabled={rows.length === 1} // a product must keep at least one variant
                    aria-label={t("variants.remove", { number: formatNumber(index + 1) })}
                    onClick={() => onChange(rows.filter((r) => r.key !== row.key))}
                  >
                    <Icon name="trash" size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {messages.map((message) => (
        <p key={message} className="field-error">
          {message}
        </p>
      ))}

      <button type="button" className="btn btn-outline btn-sm" onClick={() => onChange([...rows, newRow(rows.at(-1))])}>
        <Icon name="plus" size={16} />
        {t("variants.add")}
      </button>
    </div>
  );
}
