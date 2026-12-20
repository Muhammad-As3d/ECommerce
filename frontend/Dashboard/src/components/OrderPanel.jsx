// Popup with one order: the ONE next step the admin can take, the order's info, products and address,
// its status history, and "cancel order".
// Opened from the orders table and from the overview page.
//
// Data comes from two places:
//   - `order`: the row from GET admin/orders (always there: number, customer, totals, payment)
//   - GET admin/orders/{id}: products, address, phone, shipping fee, tracking… (not in the backend yet —
//     until it exists the panel shows a note in place of those sections)
import { useState } from "react";
import {
  cancelOrder,
  getOrderDetails,
  getStatusHistory,
  isMissingEndpoint,
  markDelivered,
  markShipped,
  startProcessing,
} from "../api/ordersApi";
import { useApi } from "../hooks/useApi";
import { dateInputFromToday, dateInputToIso, formatDate, formatDateTime, formatNumber, formatPrice } from "../utils/format";
import { useI18n } from "../i18n";
import {
  canCancel,
  nextAction,
  paymentMethodLabel,
  paymentStatusLabel,
  paymentStatusTone,
  statusLabel,
  statusTone,
  waitingNote,
} from "../utils/orderStatus";
import Icon from "./Icon";
import { useToast } from "./Toast";
import { Badge, ErrorMessage, Field, FormError, Loading, Modal } from "./ui";

export default function OrderPanel({ order, onClose, onChanged }) {
  const { t } = useI18n();
  // the status changes while the panel is open (after an action), so keep our own copy
  const [status, setStatus] = useState(order.status);
  const [paymentStatus, setPaymentStatus] = useState(order.paymentStatus);

  const details = useApi(() => getOrderDetails(order.id), [order.id, status]);
  const history = useApi(() => getStatusHistory(order.id), [order.id, status]);

  const d = details.data; // null while loading, or while the endpoint doesn't exist
  const detailsMissing = isMissingEndpoint(details.error);
  const isCash = order.paymentMethod === "CashOnDelivery";
  const isPaid = (d?.paymentStatus ?? paymentStatus) === "Succeeded";

  // Without the details endpoint we only have subTotal and totalAmount: the difference is the shipping fee,
  // or a discount when it's negative (orders saved while checkout passed the fee as the discount).
  const shippingFee = d?.shippingFee ?? Math.max(0, order.totalAmount - order.subTotal);
  const discount = d?.discountAmount ?? Math.max(0, order.subTotal - order.totalAmount);

  const next = nextAction(status);
  const waiting = waitingNote(status);

  function handleDone(newStatus) {
    setStatus(newStatus);
    // delivering a cash order also marks its payment as collected (MarkOrderAsDeliveredCommandHandler)
    if (newStatus === "Delivered" && isCash) setPaymentStatus("Succeeded");
    onChanged?.();
  }

  return (
    <Modal open title={t("orderPanel.title", { number: order.orderNumber })} onClose={onClose} size="lg">
      <div className="stack">
        <div className="card-title" style={{ marginBottom: 0 }}>
          <Badge tone={statusTone(status)}>{statusLabel(status)}</Badge>
          <span className="muted small">{formatDateTime(order.createdOn)}</span>
        </div>

        {next && <NextStep order={order} action={next} isCash={isCash} onDone={handleDone} />}

        {waiting && (
          <p className="callout is-info">
            <Icon name="clock" size={18} />
            {waiting}
          </p>
        )}

        {status === "Cancelled" && d?.cancellationReason && (
          <p className="callout">
            <Icon name="alert" size={18} />
            {t("orderPanel.cancelledBecause", { reason: d.cancellationReason })}
          </p>
        )}

        <div className="grid-2" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)" }}>
          <section>
            <h3 className="small muted" style={{ marginBottom: 8 }}>
              {t("orderPanel.info")}
            </h3>
            <dl className="info-list">
              <div>
                <dt>{t("orderPanel.customer")}</dt>
                <dd>{order.customerName}</dd>
              </div>
              {d?.shippingAddress?.phoneNumber && (
                <div>
                  <dt>{t("orderPanel.phone")}</dt>
                  <dd>
                    <a href={`tel:${d.shippingAddress.phoneNumber}`} dir="ltr">
                      {d.shippingAddress.phoneNumber}
                    </a>
                  </dd>
                </div>
              )}
              <div>
                <dt>{t("orderPanel.paymentMethod")}</dt>
                <dd>{paymentMethodLabel(order.paymentMethod)}</dd>
              </div>
              <div>
                <dt>{t("orderPanel.paymentStatus")}</dt>
                <dd>
                  <Badge tone={paymentStatusTone(d?.paymentStatus ?? paymentStatus)}>
                    {paymentStatusLabel(d?.paymentStatus ?? paymentStatus)}
                  </Badge>
                </dd>
              </div>
              <div>
                <dt>{t("orderPanel.products")}</dt>
                <dd>{formatPrice(d?.subTotal ?? order.subTotal)}</dd>
              </div>
              {discount > 0 && (
                <div>
                  <dt>{t("orderPanel.discount")}</dt>
                  <dd>− {formatPrice(discount)}</dd>
                </div>
              )}
              <div>
                <dt>{t("orderPanel.shipping")}</dt>
                <dd>{formatPrice(shippingFee)}</dd>
              </div>
              <div>
                <dt>{t("orderPanel.total")}</dt>
                <dd className="money">{formatPrice(d?.totalAmount ?? order.totalAmount)}</dd>
              </div>
            </dl>
          </section>

          <section>
            <h3 className="small muted" style={{ marginBottom: 8 }}>
              {t("orderPanel.history")}
            </h3>
            {history.isLoading && <Loading />}
            {history.error && <ErrorMessage error={history.error} onRetry={history.reload} />}
            {history.data && (
              <ol className="timeline">
                {[...history.data.history].reverse().map((step) => (
                  <li key={`${step.status}-${step.changedAt}`}>
                    <strong>{statusLabel(step.status)}</strong>
                    <span className="muted small">{formatDateTime(step.changedAt)}</span>
                    {step.reason && <span className="small"> — {step.reason}</span>}
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        {details.isLoading && <Loading />}
        {details.error && !detailsMissing && <ErrorMessage error={details.error} onRetry={details.reload} />}
        {detailsMissing && (
          <p className="callout is-info">
            <Icon name="alert" size={18} />
            {t("orderPanel.noDetails")}
          </p>
        )}
        {d && <OrderDetails details={d} />}

        {canCancel(status) && (
          <CancelOrder order={order} isPaidByCard={!isCash && isPaid} onDone={handleDone} />
        )}
      </div>
    </Modal>
  );
}

// Products, shipping address and (once shipped) the courier — from GET admin/orders/{id}
function OrderDetails({ details }) {
  const { t } = useI18n();
  const address = details.shippingAddress;

  return (
    <div className="grid-2" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)" }}>
      <section>
        <h3 className="small muted" style={{ marginBottom: 8 }}>
          {t("orderPanel.items", { count: formatNumber(details.items?.length ?? 0) })}
        </h3>
        <ul className="items-list">
          {details.items?.map((item) => (
            <li key={item.id}>
              <span className="grow">
                <strong>{item.productName}</strong>
                {item.variant && <span className="muted small"> · {item.variant}</span>}
                {item.sku && (
                  <span className="muted small mono" dir="ltr">
                    {" "}
                    {item.sku}
                  </span>
                )}
              </span>
              <span className="muted">× {formatNumber(item.quantity)}</span>
              <span className="money">{formatPrice(item.totalPrice)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="small muted" style={{ marginBottom: 8 }}>
          {t("orderPanel.address")}
        </h3>
        {address && (
          <address className="address-block">
            <strong>{address.fullName}</strong>
            <span>{address.street}</span>
            <span>
              {[address.city, address.governorate, address.country].filter(Boolean).join(t("orderPanel.separator"))}
              {address.postalCode && ` — ${address.postalCode}`}
            </span>
          </address>
        )}

        {details.trackingNumber && (
          <dl className="info-list" style={{ marginTop: 16 }}>
            <div>
              <dt>{t("orderPanel.shippingProvider")}</dt>
              <dd>{details.shippingProvider}</dd>
            </div>
            <div>
              <dt>{t("orderPanel.trackingNumber")}</dt>
              <dd className="mono" dir="ltr">
                {details.trackingNumber}
              </dd>
            </div>
            {details.estimatedDeliveryFrom && (
              <div>
                <dt>{t("orderPanel.eta")}</dt>
                <dd>
                  {formatDate(details.estimatedDeliveryFrom)} – {formatDate(details.estimatedDeliveryTo)}
                </dd>
              </div>
            )}
          </dl>
        )}
      </section>
    </div>
  );
}

// "Next step": one big button (and, for shipping, the shipping form)
function NextStep({ order, action, isCash, onDone }) {
  const { t } = useI18n();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ship, setShip] = useState({
    shippingProvider: "",
    trackingNumber: "",
    from: dateInputFromToday(1),
    to: dateInputFromToday(3),
  });

  async function run(event) {
    event?.preventDefault();
    setBusy(true);
    setError("");
    try {
      let result;
      if (action.key === "process") result = await startProcessing(order.id);
      if (action.key === "deliver") result = await markDelivered(order.id);
      if (action.key === "ship") {
        if (ship.to < ship.from) throw new Error(t("orderPanel.dateOrder"));
        result = await markShipped(order.id, {
          shippingProvider: ship.shippingProvider.trim(),
          trackingNumber: ship.trackingNumber.trim(),
          estimatedDeliveryFrom: dateInputToIso(ship.from),
          estimatedDeliveryTo: dateInputToIso(ship.to),
        });
      }
      toast.success(t("orderPanel.done", { number: order.orderNumber, status: statusLabel(result.status) }));
      onDone(result.status);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const set = (key) => (e) => setShip((s) => ({ ...s, [key]: e.target.value }));

  // cash order about to be delivered: remind the admin how much the courier must collect
  const hint =
    action.key === "deliver" && isCash
      ? t("nextAction.deliverCashHint", { amount: formatPrice(order.totalAmount) })
      : action.hint;

  return (
    <form className="next-step" onSubmit={run}>
      <p>
        <strong>{t("orderPanel.nextStep")}</strong>
        {hint}
      </p>

      {action.key === "ship" && (
        <div className="form-grid">
          <Field label={t("orderPanel.shippingProvider")} required maxLength={100} value={ship.shippingProvider} onChange={set("shippingProvider")} placeholder={t("orderPanel.providerPlaceholder")} />
          <Field label={t("orderPanel.trackingNumber")} required maxLength={100} dir="ltr" value={ship.trackingNumber} onChange={set("trackingNumber")} />
          <Field label={t("orderPanel.deliveryFrom")} type="date" required value={ship.from} onChange={set("from")} />
          <Field label={t("orderPanel.deliveryTo")} type="date" required min={ship.from} value={ship.to} onChange={set("to")} />
        </div>
      )}

      <FormError>{error}</FormError>

      <div>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          <Icon name={action.icon} size={18} />
          {busy ? t("common.wait") : action.label}
        </button>
      </div>
    </form>
  );
}

// "Cancel order": a small link that opens a reason box. The reason is saved in the order's history.
function CancelOrder({ order, isPaidByCard, onDone }) {
  const { t } = useI18n();
  const toast = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) {
    return (
      <div>
        <button type="button" className="btn btn-ghost btn-sm text-danger" onClick={() => setIsOpen(true)}>
          <Icon name="close" size={16} />
          {t("cancelOrder.open")}
        </button>
      </div>
    );
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await cancelOrder(order.id, reason.trim());
      toast.success(t("orderPanel.done", { number: order.orderNumber, status: statusLabel(result?.status ?? "Cancelled") }));
      onDone("Cancelled");
    } catch (err) {
      setError(isMissingEndpoint(err) ? t("cancelOrder.missing") : err.message);
      setBusy(false);
    }
  }

  return (
    <form className="cancel-box" onSubmit={submit}>
      <h3>{t("cancelOrder.title")}</h3>
      <p className="muted small">{t("cancelOrder.stockBack")}</p>
      {isPaidByCard && (
        <p className="callout">
          <Icon name="money" size={18} />
          {t("cancelOrder.paidWarning", { amount: formatPrice(order.totalAmount) })}
        </p>
      )}
      <Field
        label={t("cancelOrder.reason")}
        as="textarea"
        rows={2}
        required
        maxLength={500}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder={t("cancelOrder.reasonPlaceholder")}
      />
      <FormError>{error}</FormError>
      <div className="form-actions">
        <button type="submit" className="btn btn-danger" disabled={busy || !reason.trim()}>
          {busy ? t("common.wait") : t("cancelOrder.confirm")}
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => setIsOpen(false)} disabled={busy}>
          {t("common.back")}
        </button>
      </div>
    </form>
  );
}
