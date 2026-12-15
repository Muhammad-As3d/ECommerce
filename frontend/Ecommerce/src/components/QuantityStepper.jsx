import { formatNumber } from "../utils/format";
import { useI18n } from "../i18n";

// [ + | 2 | − ] — used on product cards and in the cart
export default function QuantityStepper({ value, onChange, min = 1, max = Infinity, disabled, label }) {
  const { t } = useI18n();
  return (
    <div className="stepper" role="group" aria-label={label ?? t("stepper.label")}>
      <button type="button" onClick={() => onChange(value + 1)} disabled={disabled || value >= max} aria-label={t("stepper.increase")}>
        +
      </button>
      <span aria-live="polite">{formatNumber(value)}</span>
      <button type="button" onClick={() => onChange(value - 1)} disabled={disabled || value <= min} aria-label={t("stepper.decrease")}>
        −
      </button>
    </div>
  );
}
