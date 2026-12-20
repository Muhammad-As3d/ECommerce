// Paymob sends the customer back here after the card page (Paymob:RedirectionUrl in appsettings → /payment-result).
// It adds its own query string: ?success=true|false&pending=…&id=<transaction>&merchant_order_id=<paymentId>
//   &data.message=<bank's reason>&hmac=…
//
// We DON'T trust ?success: anyone can type it in the address bar. The truth is the order's status, which only
// the backend changes when Paymob calls the webhook (PaymobWebhookCommandHandler):
//   PendingPayment → Confirmed       paid
//   PendingPayment → PaymentFailed   declined
// The webhook can arrive a few seconds AFTER the customer lands here, so we ask for the order every
// 2 seconds (up to ~30s) until its status moves.
//
// What the customer sees:
//   checking  → spinner "we're confirming your payment"
//   paid      → ✓ success, buttons: order details / keep shopping
//   failed    → ✗ the bank's reason, buttons: try paying again / order details
//   slow      → still PendingPayment after 30s: "we'll notify you" + check again
//   cancelled → the order was cancelled meanwhile
//   unknown   → we can't tell which order (opened in another tab): go to my orders
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useCart } from "../cart/CartContext";
import { getOrder } from "../api/ordersApi";
import { createPayment } from "../api/paymentsApi";
import { FormError } from "../components/Field";
import Icon from "../components/Icon";
import { ErrorMessage } from "../components/StateMessage";
import { useI18n } from "../i18n";
import { formatPrice } from "../utils/format";
import { forgetPayment, readPendingPayment, rememberPayment } from "../utils/pendingPayment";

const POLL_EVERY_MS = 2000;
const MAX_CHECKS = 15; // ≈ 30 seconds

const PAID = ["Confirmed", "Processing", "Shipped", "Delivered"];

// order status (+ what Paymob said in the URL) → what to show
function phaseFor(status, paymob, isLastCheck) {
  if (PAID.includes(status)) return "paid";
  if (status === "PaymentFailed") return "failed";
  if (status === "Cancelled") return "cancelled";
  if (status !== "PendingPayment") return "unknown";

  // still PendingPayment: the webhook hasn't arrived yet.
  // Paymob already said "declined" → no need to wait, the customer can retry now
  // (the backend accepts a new payment while the order is PendingPayment or PaymentFailed).
  if (paymob.success === "false" && paymob.pending !== "true") return "failed";
  return isLastCheck ? "slow" : "checking";
}

export default function PaymentResultPage() {
  const { t } = useI18n();
  const [params] = useSearchParams();
  const { refresh } = useCart();

  const paymob = {
    success: params.get("success"),
    pending: params.get("pending"),
    message: params.get("data.message"),
  };
  const pending = readPendingPayment();
  const orderId = params.get("orderId") ?? pending?.orderId;

  const [phase, setPhase] = useState(orderId ? "checking" : "unknown");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);
  const [round, setRound] = useState(0); // +1 → start checking again ("check again" button)

  // the cart was emptied by checkout → show the header's cart count as 0
  useEffect(() => {
    refresh();
  }, [refresh]);

  // the values from the URL don't change while we're on the page: keep them in a ref for the effect
  const paymobRef = useRef(paymob);

  useEffect(() => {
    if (!orderId) return;
    let stopped = false;
    let timer;
    let checks = 0;

    async function check() {
      try {
        const current = await getOrder(orderId);
        if (stopped) return;
        checks += 1;
        const next = phaseFor(current.status, paymobRef.current, checks >= MAX_CHECKS);
        setOrder(current);
        setPhase(next);
        if (next === "paid" || next === "cancelled") forgetPayment();
        if (next === "checking") timer = setTimeout(check, POLL_EVERY_MS);
      } catch (err) {
        if (!stopped) setError(err);
      }
    }

    check();

    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [orderId, round]);

  // reset the screen here (in the click), not inside the effect
  const checkAgain = useCallback(() => {
    setError(null);
    setPhase("checking");
    setRound((r) => r + 1);
  }, []);

  if (error) {
    return (
      <div className="container page">
        <ErrorMessage error={error} onRetry={checkAgain} />
      </div>
    );
  }

  const number = order?.orderNumber ?? pending?.orderNumber;
  const orderLink = orderId ? `/orders/${orderId}` : "/orders";

  if (phase === "checking") {
    return (
      <Result icon="card" title={t("paymentResult.checkingTitle")} text={t("paymentResult.checkingText")} busy />
    );
  }

  if (phase === "paid") {
    return (
      <Result tone="good" icon="check" title={t("paymentResult.successTitle")} text={t("paymentResult.successText", { number })}>
        {order && <p className="result-amount">{t("paymentResult.paidAmount", { amount: formatPrice(order.totalAmount) })}</p>}
        <Link to={orderLink} className="btn btn-primary">
          {t("paymentResult.viewOrder")}
        </Link>
        <Link to="/" className="btn btn-ghost">
          {t("paymentResult.keepShopping")}
        </Link>
      </Result>
    );
  }

  if (phase === "failed") {
    return (
      <Result tone="bad" icon="card" title={t("paymentResult.failTitle")} text={t("paymentResult.failText", { number })}>
        {paymob.message && <p className="result-reason">{t("paymentResult.bankSaid", { message: paymob.message })}</p>}
        <RetryPayment orderId={orderId} orderNumber={number} />
        <Link to={orderLink} className="btn btn-ghost">
          {t("paymentResult.viewOrder")}
        </Link>
      </Result>
    );
  }

  if (phase === "slow") {
    return (
      <Result icon="card" title={t("paymentResult.slowTitle")} text={t("paymentResult.slowText")}>
        <button type="button" className="btn btn-primary" onClick={checkAgain}>
          {t("paymentResult.checkAgain")}
        </button>
        <Link to={orderLink} className="btn btn-ghost">
          {t("paymentResult.viewOrder")}
        </Link>
      </Result>
    );
  }

  if (phase === "cancelled") {
    return (
      <Result tone="bad" icon="close" title={t("paymentResult.cancelledTitle")} text={t("paymentResult.cancelledText")}>
        <Link to={orderLink} className="btn btn-primary">
          {t("paymentResult.viewOrder")}
        </Link>
      </Result>
    );
  }

  // unknown: we don't know the order (page opened in another tab, or sessionStorage cleared)
  return (
    <Result icon="orders" title={t("paymentResult.unknownTitle")} text={t("paymentResult.unknownText")}>
      <Link to="/orders" className="btn btn-primary">
        {t("paymentResult.goToOrders")}
      </Link>
    </Result>
  );
}

// The big centered icon + title + text + buttons used by every state
function Result({ tone, icon, title, text, busy, children }) {
  return (
    <div className="container page empty-state payment-result" aria-live="polite">
      <span className={`empty-icon ${tone ? `is-${tone}` : ""}`}>
        {busy ? <span className="spinner spinner-lg" aria-hidden="true" /> : <Icon name={icon} size={56} />}
      </span>
      <h1>{title}</h1>
      <p>{text}</p>
      {children && <div className="result-actions">{children}</div>}
    </div>
  );
}

// "Try again": a new Paymob payment for the same order, then back to Paymob's page
function RetryPayment({ orderId, orderNumber }) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  if (!orderId) return null;

  async function retry() {
    setBusy(true);
    setError(null);
    try {
      const payment = await createPayment(orderId);
      rememberPayment(orderId, orderNumber);
      window.location.assign(payment.checkoutUrl);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" className="btn btn-primary" onClick={retry} disabled={busy}>
        {busy ? t("order.openingPayment") : t("paymentResult.tryAgain")}
      </button>
      <FormError>{error}</FormError>
    </>
  );
}
