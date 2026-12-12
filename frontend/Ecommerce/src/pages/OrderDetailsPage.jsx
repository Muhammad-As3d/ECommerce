import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import * as ordersApi from "../api/ordersApi";
import { createPayment } from "../api/paymentsApi";
import { useApi } from "../hooks/useApi";
import AddressCard from "../components/AddressCard";
import { Field, FormError } from "../components/Field";
import StatusBadge from "../components/StatusBadge";
import { ErrorMessage, Loading } from "../components/StateMessage";
import { canCancel, PAYMENT_METHODS, statusInfo } from "../utils/orderStatus";
import { formatDate, formatDateTime, formatNumber, formatPrice } from "../utils/format";

export default function OrderDetailsPage() {
  const { orderId } = useParams();
  const [params] = useSearchParams();

  // two independent requests at the same time
  const order = useApi(() => ordersApi.getOrder(orderId), [orderId]);
  const history = useApi(() => ordersApi.getOrderHistory(orderId), [orderId]);

  const [payError, setPayError] = useState(params.get("paymentError") ? "ماقدرناش نفتح صفحة الدفع. جرّب تاني." : null);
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
          طلبك اتسجّل! هنكلمك قبل ما المندوب يوصل.
        </div>
      )}

      <header className="page-head order-head">
        <div>
          <h1 dir="ltr">#{o.orderNumber}</h1>
          <p>اتطلب {formatDateTime(o.createdOn)}</p>
        </div>
        <StatusBadge status={o.status} />
      </header>

      <div className="two-col">
        <div className="steps">
          <section className="panel">
            <h2>المنتجات</h2>
            <ul className="summary-items">
              {o.items.map((item) => (
                <li key={item.id}>
                  <span>
                    {item.productName} <span className="muted">× {formatNumber(item.quantity)}</span>
                  </span>
                  <span>{formatPrice(item.totalPrice)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="panel">
            <h2>حالة الطلب</h2>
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
                الوصول المتوقع: من {formatDate(o.estimatedDeliveryFrom)} لـ {formatDate(o.estimatedDeliveryTo)}
              </p>
            )}
          </section>

          <section className="panel">
            <h2>عنوان الشحن</h2>
            <AddressCard fullName={o.shippingAddress.fullName} address={o.shippingAddress} />
          </section>
        </div>

        <aside className="panel summary">
          <h2>الحساب</h2>
          <dl className="totals">
            <div>
              <dt>المجموع</dt>
              <dd>{formatPrice(o.subTotal)}</dd>
            </div>
            {o.discountAmount > 0 && (
              <div>
                <dt>الخصم</dt>
                <dd>− {formatPrice(o.discountAmount)}</dd>
              </div>
            )}
            <div>
              <dt>الشحن</dt>
              <dd>{formatPrice(o.shippingFee)}</dd>
            </div>
            {o.taxAmount > 0 && (
              <div>
                <dt>الضريبة</dt>
                <dd>{formatPrice(o.taxAmount)}</dd>
              </div>
            )}
            <div className="totals-grand">
              <dt>الإجمالي</dt>
              <dd>{formatPrice(o.totalAmount)}</dd>
            </div>
          </dl>
          <p className="muted">الدفع: {PAYMENT_METHODS[o.paymentMethod] ?? o.paymentMethod}</p>

          {needsPayment && (
            <>
              <FormError>{payError}</FormError>
              <button type="button" className="btn btn-primary btn-block" onClick={payNow} disabled={isPaying}>
                {isPaying ? "بنفتح صفحة الدفع…" : "ادفع دلوقتي"}
              </button>
            </>
          )}

          {canCancel(o.status) && <CancelOrder orderId={o.id} onCancelled={reloadAll} />}

          <Link to="/orders" className="back-link">
            كل الطلبات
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

  if (!isOpen) {
    return (
      <button type="button" className="btn btn-ghost btn-block danger" onClick={() => setIsOpen(true)}>
        إلغاء الطلب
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
        label="ليه عايز تلغي الطلب؟"
        as="textarea"
        rows={3}
        required
        value={reason}
        onChange={(e) => setReason(e.target.value)}
      />
      <FormError>{error}</FormError>
      <div className="form-actions">
        <button type="submit" className="btn btn-danger" disabled={isSending || !reason.trim()}>
          {isSending ? "بنلغي…" : "ألغِ الطلب"}
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => setIsOpen(false)}>
          رجوع
        </button>
      </div>
    </form>
  );
}
