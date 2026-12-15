import { useState } from "react";
import { Field, FormError } from "./Field";
import { GOVERNORATES } from "../utils/governorates";
import { useI18n } from "../i18n";

const EMPTY = { street: "", city: "", governorate: "", postalCode: "", phoneNumber: "" };

// Used in checkout and in the account page. The API keeps one address per user,
// so "save" is POST the first time and PUT after that (the parent decides).
export default function AddressForm({ initial, onSave, onCancel, submitLabel }) {
  const { t, lang } = useI18n();
  const [form, setForm] = useState({ ...EMPTY, ...initial });
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setIsSaving(true);
    try {
      // AddressRequest: { street, city, governorate, country, postalCode, phoneNumber, isDefault }
      // country is stored data, not UI text — the same value in both languages
      await onSave({ ...form, country: "مصر", isDefault: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className="form-grid" onSubmit={handleSubmit}>
      <Field label={t("address.governorate")} as="select" required value={form.governorate} onChange={set("governorate")}>
        <option value="" disabled>
          {t("address.chooseGovernorate")}
        </option>
        {GOVERNORATES.map((g) => (
          <option key={g.value} value={g.value}>
            {lang === "ar" ? g.value : g.en}
          </option>
        ))}
      </Field>
      <Field label={t("address.city")} required maxLength={100} value={form.city} onChange={set("city")} />
      <Field
        label={t("address.street")}
        hint={t("address.streetHint")}
        required
        maxLength={100}
        value={form.street}
        onChange={set("street")}
        className="span-2"
      />
      <Field
        label={t("address.phone")}
        type="tel"
        dir="ltr"
        required
        minLength={10}
        maxLength={15}
        pattern="[0-9+]{10,15}"
        value={form.phoneNumber}
        onChange={set("phoneNumber")}
      />
      <Field
        label={t("address.postalCode")}
        dir="ltr"
        required
        maxLength={100}
        value={form.postalCode}
        onChange={set("postalCode")}
      />
      <div className="span-2">
        <FormError>{error}</FormError>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={isSaving}>
            {isSaving ? t("common.saving") : (submitLabel ?? t("address.save"))}
          </button>
          {onCancel && (
            <button type="button" className="btn btn-ghost" onClick={onCancel}>
              {t("common.cancel")}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
