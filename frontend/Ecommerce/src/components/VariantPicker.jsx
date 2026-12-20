import { optionGroups, optionLabel, pickVariant } from "../utils/variants";
import { useI18n } from "../i18n";

// Rows of buttons: فاتح / وسط / غامق — سادة / محوج — ٢٥٠ جم / ٥٠٠ جم
// `selected` is the chosen variant; onChange gives the new one (its price and stock come with it).
// showLabels writes the name of each row above it (product page); the small card has no room for that.
export default function VariantPicker({ variants, selected, onChange, showLabels = false }) {
  const { t } = useI18n();

  return (
    <div className={showLabels ? "variant-picker has-labels" : "variant-picker"}>
      {optionGroups(variants).map(({ attribute, options }) => (
        <div key={attribute} className="variant-row" role="group" aria-label={t(`variant.${attribute}.label`)}>
          {showLabels && <p className="variant-row-label">{t(`variant.${attribute}.label`)}</p>}
          {options.map(({ value, inStock }) => (
            <button
              key={String(value)}
              type="button"
              className={inStock ? "variant-option" : "variant-option is-out"}
              aria-pressed={selected[attribute] === value}
              aria-label={inStock ? undefined : `${optionLabel(attribute, value)} (${t("product.outOfStock")})`}
              onClick={() => onChange(pickVariant(variants, selected, attribute, value))}
            >
              {optionLabel(attribute, value)}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
