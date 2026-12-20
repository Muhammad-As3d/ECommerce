import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { useCart } from "../cart/CartContext";
import { useApi } from "../hooks/useApi";
import * as addressesApi from "../api/addressesApi";
import * as ordersApi from "../api/ordersApi";
import { createPayment } from "../api/paymentsApi";
import { rememberPayment } from "../utils/pendingPayment";
import AddressCard from "../components/AddressCard";
import AddressForm from "../components/AddressForm";
import { Field, FormError } from "../components/Field";
import Icon from "../components/Icon";
import { ErrorMessage, Loading } from "../components/StateMessage";
import { formatNumber, formatPrice } from "../utils/format";
import { useI18n } from "../i18n";

// Same value as the ShippingFee constant in OrderCheckoutCommandHandler — shown here as an estimate,
// the real total always comes back from the API in the order response.
const SHIPPING_FEE = 50;

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, items, refresh } = useCart();
  const addressQuery = useApi(addressesApi.getAddress, []);
  const { t } = useI18n();

  const [editingAddress, setEditingAddress] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("CashOnDelivery");
  const [couponCode, setCouponCode] = useState("");
  const [error, setError] = useState(null);
  const [isPlacing, setIsPlacing] = useState(false);

  if (!cart) return <Loading />;
  if (items.length === 0 && !isPlacing) return <Navigate to="/cart" replace />;

  const address = addressQuery.data?.addressResponse ?? null;
  const fullName = addressQuery.data?.fullName;
  const showAddressForm = !addressQuery.isLoading && (!address || editingAddress);

  async function saveAddress(values) {
    if (address) await addressesApi.updateAddress(values);
    else await addressesApi.createAddress(values);
    setEditingAddress(false);
    addressQuery.reload();
  }

  async function placeOrder() {
    setError(null);
    setIsPlacing(true);
    try {
      // 1) create the order from the cart
      const order = await ordersApi.checkout({ shippingAddressId: address.id, paymentMethod, couponCode });

      if (paymentMethod === "Card") {
        // 2) card: ask the API for a Paymob payment, then leave our site to pay
        try {
          const payment = await createPayment(order.id);
          rememberPayment(order.id, order.orderNumber); // /payment-result reads it when Paymob sends them back
          window.location.assign(payment.checkoutUrl);
          return;
        } catch {
          // order exists but payment link failed — the order page has a "pay now" button
          navigate(`/orders/${order.id}?paymentError=1`);
          return;
        }
      }

      // cash on delivery: order is done
      await refresh(); // the backend emptied the cart
      navigate(`/orders/${order.id}?placed=1`);
    } catch (err) {
      setError(err.message);
      setIsPlacing(false);
    }
  }

  return (
    <div className="container page">
      <header className="page-head">
        <h1>{t("checkout.title")}</h1>
      </header>

      <div className="two-col">
        <div className="steps">
          <section className="panel step" aria-labelledby="step-address">
            <h2 id="step-address">
              <span className="step-no">{formatNumber(1)}</span> {t("checkout.address")}
            </h2>
            {addressQuery.isLoading && <Loading />}
            {addressQuery.error && <ErrorMessage error={addressQuery.error} onRetry={addressQuery.reload} />}
            {address && !editingAddress && (
              <AddressCard fullName={fullName} address={address}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditingAddress(true)}>
                  {t("common.edit")}
                </button>
              </AddressCard>
            )}
            {showAddressForm && (
              <AddressForm
                initial={address ?? undefined}
                onSave={saveAddress}
                onCancel={address ? () => setEditingAddress(false) : undefined}
                submitLabel={address ? t("checkout.saveEdit") : t("address.save")}
              />
            )}
          </section>

          <section className="panel step" aria-labelledby="step-payment">
            <h2 id="step-payment">
              <span className="step-no">{formatNumber(2)}</span> {t("checkout.payment")}
            </h2>
            <div className="choice-list" role="radiogroup" aria-labelledby="step-payment">
              <PaymentChoice
                value="CashOnDelivery"
                current={paymentMethod}
                onChange={setPaymentMethod}
                icon="cash"
                title={t("paymentMethods.CashOnDelivery")}
                text={t("checkout.codText")}
              />
              <PaymentChoice
                value="Card"
                current={paymentMethod}
                onChange={setPaymentMethod}
                icon="card"
                title={t("paymentMethods.Card")}
                text={t("checkout.cardText")}
              />
            </div>
          </section>

          <section className="panel step" aria-labelledby="step-coupon">
            <h2 id="step-coupon">
              <span className="step-no">{formatNumber(3)}</span> {t("checkout.coupon")}{" "}
              <span className="muted">{t("checkout.optional")}</span>
            </h2>
            <Field
              label={t("checkout.couponCode")}
              dir="ltr"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
            />
          </section>
        </div>

        <aside className="panel summary" aria-label={t("checkout.summaryAria")}>
          <h2>{t("checkout.yourOrder")}</h2>
          <ul className="summary-items">
            {items.map((item) => (
              <li key={item.id}>
                <span>
                  {item.productName} <span className="muted">× {formatNumber(item.quantity)}</span>
                  <small className="line-variant">{item.variant}</small>
                </span>
                <span>{formatPrice(item.subtotal)}</span>
              </li>
            ))}
          </ul>
          <dl className="totals">
            <div>
              <dt>{t("totals.subtotal")}</dt>
              <dd>{formatPrice(cart.subtotal)}</dd>
            </div>
            {cart.discount > 0 && (
              <div>
                <dt>{t("totals.discount")}</dt>
                <dd>− {formatPrice(cart.discount)}</dd>
              </div>
            )}
            <div>
              <dt>{t("totals.shipping")}</dt>
              <dd>{formatPrice(SHIPPING_FEE)}</dd>
            </div>
            <div className="totals-grand">
              <dt>{t("totals.total")}</dt>
              <dd>{formatPrice(cart.total + SHIPPING_FEE)}</dd>
            </div>
          </dl>

          <FormError>{error}</FormError>

          <button
            type="button"
            className="btn btn-primary btn-block"
            disabled={!address || editingAddress || isPlacing}
            onClick={placeOrder}
          >
            {isPlacing ? t("checkout.placing") : paymentMethod === "Card" ? t("checkout.payByCard") : t("checkout.confirm")}
          </button>
          {!address && !addressQuery.isLoading && <p className="muted small">{t("checkout.addAddressFirst")}</p>}
          <Link to="/cart" className="back-link">
            {t("checkout.backToCart")}
          </Link>
        </aside>
      </div>
    </div>
  );
}

function PaymentChoice({ value, current, onChange, icon, title, text }) {
  const checked = value === current;
  return (
    <label className="choice" data-checked={checked}>
      <input type="radio" name="paymentMethod" value={value} checked={checked} onChange={() => onChange(value)} />
      <Icon name={icon} size={26} />
      <span>
        <strong>{title}</strong>
        <span className="muted">{text}</span>
      </span>
    </label>
  );
}
