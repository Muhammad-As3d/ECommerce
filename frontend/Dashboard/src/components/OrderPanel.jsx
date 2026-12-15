// Popup with one order: its info, the ONE next step the admin can take, and its status history.
// Opened from the orders table and from the overview page.
import { useState } from "react";
import { getStatusHistory, markDelivered, markShipped, startProcessing } from "../api/ordersApi";
import { useApi } from "../hooks/useApi";
import { dateInputFromToday, dateInputToIso, formatDateTime, formatPrice } from "../utils/format";
import { useI18n } from "../i18n";
import { nextAction, paymentMethodLabel, paymentStatusLabel, paymentStatusTone, statusLabel, statusTone } from "../utils/orderStatus";
import Icon from "./Icon";
import { useToast } from "./Toast";
import { Badge, ErrorMessage, Field, FormError, Loading, Modal } from "./ui";

export default function OrderPanel({ order, onClose, onChanged }) {
  const { t } = useI18n();
  // the status changes while the panel is open (after an action), so keep our own copy
  const [status, setStatus] = useState(order.status);
  const history = useApi(() => getStatusHistory(order.id), [order.id, status]);
  const next = nextAction(status);

  function handleDone(newStatus) {
    setStatus(newStatus);
    onChanged?.();
  }

  return (
    <Modal open title={t("orderPanel.title", { number: order.orderNumber })} onClose={onClose} size="lg">
      <div className="stack">
        <div className="card-title" style={{ marginBottom: 0 }}>
          <Badge tone={statusTone(status)}>{statusLabel(status)}</Badge>
          <span className="muted small">{formatDateTime(order.createdOn)}</span>
        </div>

        {next && <NextStep order={order} action={next} onDone={handleDone} />}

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
              <div>
                <dt>{t("orderPanel.paymentMethod")}</dt>
                <dd>{paymentMethodLabel(order.paymentMethod)}</dd>
              </div>
              <div>
                <dt>{t("orderPanel.paymentStatus")}</dt>
                <dd>
                  <Badge tone={paymentStatusTone(order.paymentStatus)}>{paymentStatusLabel(order.paymentStatus)}</Badge>
                </dd>
              </div>
              <div>
                <dt>{t("orderPanel.products")}</dt>
                <dd>{formatPrice(order.subTotal)}</dd>
              </div>
              <div>
                <dt>{t("orderPanel.shipping")}</dt>
                <dd>{formatPrice(order.totalAmount - order.subTotal)}</dd>
              </div>
              <div>
                <dt>{t("orderPanel.total")}</dt>
                <dd className="money">{formatPrice(order.totalAmount)}</dd>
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
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        <p className="callout is-info">
          <Icon name="alert" size={18} />
          {t("orderPanel.noDetails")}
        </p>
      </div>
    </Modal>
  );
}

// "Next step": one big button (and, for shipping, the shipping form)
function NextStep({ order, action, onDone }) {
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

  return (
    <form className="next-step" onSubmit={run}>
      <p>
        <strong>{t("orderPanel.nextStep")}</strong>
        {action.hint}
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
