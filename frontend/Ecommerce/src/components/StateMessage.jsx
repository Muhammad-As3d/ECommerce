// Loading / error / empty messages, so every page says the same thing the same way.
export function Loading({ text = "بنحضّر الطلب…" }) {
  return (
    <p className="state" role="status">
      <span className="spinner" aria-hidden="true" />
      {text}
    </p>
  );
}

export function ErrorMessage({ error, onRetry }) {
  return (
    <div className="state state-error" role="alert">
      <p>{error?.message ?? String(error)}</p>
      {onRetry && (
        <button type="button" className="btn btn-outline btn-sm" onClick={onRetry}>
          جرّب تاني
        </button>
      )}
    </div>
  );
}
