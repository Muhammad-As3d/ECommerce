import { formatNumber } from "../utils/format";

// [ + | 2 | − ] — used on product cards and in the cart
export default function QuantityStepper({ value, onChange, min = 1, max = Infinity, disabled, label }) {
  return (
    <div className="stepper" role="group" aria-label={label ?? "الكمية"}>
      <button type="button" onClick={() => onChange(value + 1)} disabled={disabled || value >= max} aria-label="زوّد واحد">
        +
      </button>
      <span aria-live="polite">{formatNumber(value)}</span>
      <button type="button" onClick={() => onChange(value - 1)} disabled={disabled || value <= min} aria-label="قلّل واحد">
        −
      </button>
    </div>
  );
}
