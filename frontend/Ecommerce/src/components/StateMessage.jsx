import { useI18n } from "../i18n";

// Loading / error / empty messages, so every page says the same thing the same way.
export function Loading({ text }) {
  const { t } = useI18n();
  return (
    <p className="state" role="status">
      <span className="spinner" aria-hidden="true" />
      {text ?? t("common.loading")}
    </p>
  );
}

// error.message is already in the user's language: the API translated it (Accept-Language).
export function ErrorMessage({ error, onRetry }) {
  const { t } = useI18n();
  return (
    <div className="state state-error" role="alert">
      <p>{error?.message ?? String(error)}</p>
      {onRetry && (
        <button type="button" className="btn btn-outline btn-sm" onClick={onRetry}>
          {t("common.retry")}
        </button>
      )}
    </div>
  );
}
