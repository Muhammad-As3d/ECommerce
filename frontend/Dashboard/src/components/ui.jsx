// Small building blocks every page uses, so all screens look and behave the same.
import { useEffect, useId, useRef } from "react";
import { useI18n } from "../i18n";
import { formatNumber } from "../utils/format";
import Icon from "./Icon";

// ---------- Page header: title + one-line help + main action on the left ----------
export function PageHeader({ title, subtitle, children }) {
  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children && <div className="page-header-actions">{children}</div>}
    </header>
  );
}

// ---------- Form field: <label> + control + hint/error wired together ----------
export function Field({ label, hint, error, as = "input", className, children, ...inputProps }) {
  const id = useId();
  const Control = as;

  return (
    <div className={className ? `field ${className}` : "field"}>
      <label htmlFor={id}>{label}</label>
      {as === "select" ? (
        <select id={id} aria-invalid={!!error} {...inputProps}>
          {children}
        </select>
      ) : (
        <Control id={id} aria-invalid={!!error} aria-describedby={hint ? `${id}-hint` : undefined} {...inputProps} />
      )}
      {hint && (
        <p className="field-hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

export function FormError({ children }) {
  if (!children) return null;
  return (
    <p className="form-error" role="alert">
      {children}
    </p>
  );
}

// ---------- On/off switch (active / disabled) ----------
export function Switch({ checked, onChange, label, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className="switch"
      disabled={disabled}
      onClick={() => onChange(!checked)}
    >
      <span className="switch-knob" />
    </button>
  );
}

// ---------- Colored pill: active / disabled / order statuses ----------
export function Badge({ tone = "muted", children }) {
  return <span className={`badge tone-${tone}`}>{children}</span>;
}

// ---------- Loading / error / empty ----------
export function Loading({ text }) {
  const { t } = useI18n();
  return (
    <p className="state" role="status">
      <span className="spinner" aria-hidden="true" />
      {text ?? t("common.loading")}
    </p>
  );
}

export function ErrorMessage({ error, onRetry }) {
  const { t } = useI18n();
  return (
    <div className="state state-error" role="alert">
      <Icon name="alert" />
      <p>{error?.message ?? String(error)}</p>
      {onRetry && (
        <button type="button" className="btn btn-outline btn-sm" onClick={onRetry}>
          {t("common.retry")}
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon = "box", title, text, children }) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <Icon name={icon} size={34} />
      </span>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      {children}
    </div>
  );
}

// ---------- Search box used above every table ----------
export function SearchInput({ value, onChange, placeholder, label }) {
  const { t } = useI18n();
  return (
    <label className="search-input">
      <Icon name="search" size={18} />
      <span className="sr-only">{label ?? t("common.search")}</span>
      <input type="search" value={value} placeholder={placeholder ?? t("common.searchPlaceholder")} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

// ---------- Pagination under tables: "صفحة ٢ من ٥" / "page 2 of 5" + previous / next ----------
export function Pagination({ page, onPageChange }) {
  const { t } = useI18n();
  if (!page || page.totalPages <= 1) return null;
  return (
    <nav className="pagination" aria-label={t("common.pages")}>
      <span className="muted">
        {t("common.pageInfo", {
          count: formatNumber(page.totalCount),
          page: formatNumber(page.pageNumber),
          pages: formatNumber(page.totalPages),
        })}
      </span>
      <div className="pagination-buttons">
        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={!page.hasPreviousPage}
          onClick={() => onPageChange(page.pageNumber - 1)}
        >
          {t("common.previous")}
        </button>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={!page.hasNextPage}
          onClick={() => onPageChange(page.pageNumber + 1)}
        >
          {t("common.next")}
        </button>
      </div>
    </nav>
  );
}

// ---------- Modal (popup) built on the native <dialog>: Esc and focus trapping come free ----------
export function Modal({ open, title, onClose, children, footer, size = "md" }) {
  const { t } = useI18n();
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`modal modal-${size}`}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      {open && (
        <>
          <header className="modal-head">
            <h2>{title}</h2>
            <button type="button" className="icon-btn" aria-label={t("common.close")} onClick={onClose}>
              <Icon name="close" />
            </button>
          </header>
          <div className="modal-body">{children}</div>
          {footer && <footer className="modal-foot">{footer}</footer>}
        </>
      )}
    </dialog>
  );
}

// ---------- "Are you sure?" popup for actions that change data ----------
export function ConfirmDialog({ open, title, text, confirmLabel, danger, busy, onConfirm, onClose }) {
  const { t } = useI18n();
  return (
    <Modal
      open={open}
      title={title}
      onClose={onClose}
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>
            {t("common.back")}
          </button>
          <button
            type="button"
            className={danger ? "btn btn-danger" : "btn btn-primary"}
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? t("common.wait") : (confirmLabel ?? t("common.confirm"))}
          </button>
        </>
      }
    >
      <p>{text}</p>
    </Modal>
  );
}
