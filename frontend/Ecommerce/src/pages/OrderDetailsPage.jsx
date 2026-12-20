import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import * as ordersApi from "../api/ordersApi";
import { createPayment } from "../api/paymentsApi";
import { rememberPayment } from "../utils/pendingPayment";
import { useApi } from "../hooks/useApi";
import AddressCard from "../components/AddressCard";
import { Field, FormError } from "../components/Field";
import StatusBadge from "../components/StatusBadge";
import { ErrorMessage, Loading } from "../components/StateMessage";
import { canCancel, paymentMethodLabel, statusInfo } from "../utils/orderStatus";
import { formatDate, formatDateTime, formatNumber, formatPrice } from "../utils/format";
import { useI18n } from "../i18n";

export default function OrderDetailsPage() {
  const { orderId } = useParams();
  const [params] = useSearchParams();
  const { t } = useI18n();

  // two independent requests at the same time
  const order = useApi(() => ordersApi.getOrder(orderId), [orderId]);
  const history = useApi(() => ordersApi.getOrderHistory(orderId), [orderId]);

  const [payError, setPayError] = useState(params.get("paymentError") ? t("errors.paymentPageFailed") : null);
  const [isPaying, setIsPaying] = useState(false);

  if (order.isLoading) return <Loading />;
  if (order.error) return <ErrorMessage error={order.error} onRetry={order.reload} />;

  const o = order.data;
  const needsPayment = o.paymentMethod === "Card" && (o.status === "PendingPayment" || o.status === "PaymentFailed");

  async function payNow() {
    setPayError(null);
    setIsPaying(true);
    try {
      const payment = await createPayment(o.id);
      rememberPayment(o.id, o.orderNumber); // /payment-result reads it when Paymob sends them back
      window.location.assign(payment.checkoutUrl);
    } catch (err) {
      setPayError(err.message);
      setIsPaying(false);
    }
  }

  function reloadAll() {
    order.reload();
    history.reload();
  }

  return (
    <div className="container page">
      {params.get("placed") && (
        <div className="banner-good" role="status">
          {t("order.placed")}
        </div>
      )}

      <header className="page-head order-head">
        <div>
          <h1 dir="ltr">#{o.orderNumber}</h1>
          <p>{t("order.orderedOn", { date: formatDateTime(o.createdOn) })}</p>
        </div>
        <StatusBadge status={o.status} />
      </header>

      <div className="two-col">
        <div className="steps">
          <section className="panel">
            <h2>{t("order.items")}</h2>
            <ul className="summary-items">
              {o.items.map((item) => (
                <li key={item.id}>
                  <span>
                    {item.productName} <span className="muted">× {formatNumber(item.quantity)}</span>
                    {/* orders placed before variants existed have none */}
                    {item.variant && <small className="line-variant">{item.variant}</small>}
                  </span>
                  <span>{formatPrice(item.totalPrice)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="panel">
            <h2>{t("order.status")}</h2>
            {history.isLoading && <Loading />}
            {history.data && (
              <ol className="timeline">
                {history.data.history.map((step) => (
                  <li key={`${step.status}-${step.changedAt}`}>
                    <strong>{statusInfo(step.status).label}</strong>
                    <span className="muted">{formatDateTime(step.changedAt)}</span>
                  </li>
                ))}
              </ol>
            )}
            {o.estimatedDeliveryFrom && (
              <p className="muted">
                {t("order.eta", { from: formatDate(o.estimatedDeliveryFrom), to: formatDate(o.estimatedDeliveryTo) })}
              </p>
            )}
          </section>

          <section className="panel">
            <h2>{t("order.shippingAddress")}</h2>
            <AddressCard fullName={o.shippingAddress.fullName} address={o.shippingAddress} />
          </section>
        </div>

        <aside className="panel summary">
          <h2>{t("order.bill")}</h2>
          <dl className="totals">
            <div>
              <dt>{t("totals.subtotal")}</dt>
              <dd>{formatPrice(o.subTotal)}</dd>
            </div>
            {o.discountAmount > 0 && (
              <div>
                <dt>{t("totals.discount")}</dt>
                <dd>− {formatPrice(o.discountAmount)}</dd>
              </div>
            )}
            <div>
              <dt>{t("totals.shipping")}</dt>
              <dd>{formatPrice(o.shippingFee)}</dd>
            </div>
            {o.taxAmount > 0 && (
              <div>
                <dt>{t("totals.tax")}</dt>
                <dd>{formatPrice(o.taxAmount)}</dd>
              </div>
            )}
            <div className="totals-grand">
              <dt>{t("totals.total")}</dt>
              <dd>{formatPrice(o.totalAmount)}</dd>
            </div>
          </dl>
          <p className="muted">{t("order.payment", { method: paymentMethodLabel(o.paymentMethod) })}</p>

          {needsPayment && (
            <>
              <FormError>{payError}</FormError>
              <button type="button" className="btn btn-primary btn-block" onClick={payNow} disabled={isPaying}>
                {isPaying ? t("order.openingPayment") : t("order.payNow")}
              </button>
            </>
          )}

          {canCancel(o.status) && <CancelOrder orderId={o.id} onCancelled={reloadAll} />}

          <Link to="/orders" className="back-link">
            {t("order.allOrders")}
          </Link>
        </aside>
      </div>
    </div>
  );
}

function CancelOrder({ orderId, onCancelled }) {
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const { t } = useI18n();

  if (!isOpen) {
    return (
      <button type="button" className="btn btn-ghost btn-block danger" onClick={() => setIsOpen(true)}>
        {t("order.cancel")}
      </button>
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setIsSending(true);
    try {
      await ordersApi.cancelOrder(orderId, reason.trim());
      onCancelled();
    } catch (err) {
      setError(err.message);
      setIsSending(false);
    }
  }

  return (
    <form className="cancel-form" onSubmit={handleSubmit}>
      <Field
        label={t("order.cancelReason")}
        as="textarea"
        rows={3}
        required
        value={reason}
        onChange={(e) => setReason(e.target.value)}
      />
      <FormError>{error}</FormError>
      <div className="form-actions">
        <button type="submit" className="btn btn-danger" disabled={isSending || !reason.trim()}>
          {isSending ? t("order.cancelling") : t("order.confirmCancel")}
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => setIsOpen(false)}>
          {t("common.back")}
        </button>
      </div>
    </form>
  );
}
