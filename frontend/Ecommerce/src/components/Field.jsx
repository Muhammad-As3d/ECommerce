import { useId } from "react";
import { PASSWORD_RULES } from "../utils/password";

// <label> + <input> + hint, wired together with ids so screen readers read them as one.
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

// Live checklist under the password field — mirrors RegexPattern.Password on the backend.
export function PasswordRules({ password }) {
  return (
    <ul className="password-rules" aria-label="شروط كلمة السر">
      {PASSWORD_RULES.map((rule) => (
        <li key={rule.label} data-ok={rule.test(password)}>
          {rule.label}
        </li>
      ))}
    </ul>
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
