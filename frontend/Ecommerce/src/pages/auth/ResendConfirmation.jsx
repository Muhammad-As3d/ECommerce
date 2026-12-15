import { useState } from "react";
import { resendConfirmationEmail } from "../../api/authApi";
import { useI18n } from "../../i18n";

// POST /Auth/resend-confirmation-email
export default function ResendConfirmation({ email }) {
  const [state, setState] = useState("idle"); // idle | sending | sent | error
  const [error, setError] = useState(null);
  const { t } = useI18n();

  async function resend() {
    setState("sending");
    try {
      await resendConfirmationEmail(email);
      setState("sent");
    } catch (err) {
      setError(err.message);
      setState("error");
    }
  }

  if (state === "sent") return <p className="success-text">{t("auth.resend.sent", { email })}</p>;

  return (
    <div className="resend">
      <button type="button" className="btn btn-outline btn-block" onClick={resend} disabled={state === "sending" || !email}>
        {state === "sending" ? t("auth.resend.sending") : t("auth.resend.button")}
      </button>
      {state === "error" && <p className="form-error">{error}</p>}
    </div>
  );
}
