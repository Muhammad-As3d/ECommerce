import { useState } from "react";
import { resendConfirmationEmail } from "../../api/authApi";

// POST /Auth/resend-confirmation-email
export default function ResendConfirmation({ email }) {
  const [state, setState] = useState("idle"); // idle | sending | sent | error
  const [error, setError] = useState(null);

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

  if (state === "sent") return <p className="success-text">بعتنا لينك جديد على {email}.</p>;

  return (
    <div className="resend">
      <button type="button" className="btn btn-outline btn-block" onClick={resend} disabled={state === "sending" || !email}>
        {state === "sending" ? "بنبعت…" : "ابعت لينك التأكيد تاني"}
      </button>
      {state === "error" && <p className="form-error">{error}</p>}
    </div>
  );
}
