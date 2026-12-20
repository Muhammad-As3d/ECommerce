import { Link } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { useCart } from "../cart/CartContext";
import { CupMark } from "../components/Logo";
import Icon from "../components/Icon";
import QuantityStepper from "../components/QuantityStepper";
import { formatNumber, formatPrice } from "../utils/format";
import { useI18n } from "../i18n";

export default function CartPage() {
  const { isLoggedIn } = useAuth();
  const { cart, items, itemCount, changeQuantity, removeItem, clear, busyId } = useCart();
  const { t } = useI18n();

  if (!isLoggedIn) {
    return (
      <EmptyState title={t("cart.loginTitle")} text={t("cart.loginText")}>
        <Link to="/auth/login?returnTo=/cart" className="btn btn-primary">
          {t("common.login")}
        </Link>
      </EmptyState>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState title={t("cart.emptyTitle")} text={t("cart.emptyText")}>
        <Link to="/" className="btn btn-primary">
          {t("common.backToShop")}
        </Link>
      </EmptyState>
    );
  }

  const hasStockProblem = items.some((item) => !item.isInStock);

  return (
    <div className="container page">
      <header className="page-head">
        <h1>{t("cart.title")}</h1>
        <p>{t("cart.count", { count: formatNumber(itemCount) })}</p>
      </header>

      <div className="two-col">
        <section className="panel" aria-label={t("cart.itemsAria")}>
          <ul className="cart-list">
            {items.map((item) => {
              const isBusy = busyId === item.id;
              const url = `/product/${item.productId}?variant=${item.productVariantId}`;
              const fullName = `${item.productName} (${item.variant})`; // two lines can share the product name
              return (
                <li key={item.id} className="cart-row" aria-busy={isBusy}>
                  <div className="cart-thumb">
                    {item.imageUrl ? <img src={item.imageUrl} alt="" /> : <CupMark />}
                  </div>
                  <div className="cart-info">
                    <p className="cart-name">
                      <Link to={url}>{item.productName}</Link>
                    </p>
                    <p className="cart-variant">{item.variant}</p>
                    <p className="muted">{t("cart.perPiece", { price: formatPrice(item.unitPrice) })}</p>
                    {!item.isInStock && <p className="warn-text">{t("cart.notInStock")}</p>}
                  </div>
                  <QuantityStepper
                    value={item.quantity}
                    onChange={(q) => changeQuantity(item, q)}
                    disabled={isBusy}
                    label={t("product.quantityOf", { name: fullName })}
                  />
                  <p className="cart-line-total">{formatPrice(item.subtotal)}</p>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => removeItem(item)}
                    disabled={isBusy}
                    aria-label={t("cart.remove", { name: fullName })}
                  >
                    <Icon name="trash" size={20} />
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="panel-foot">
            <button type="button" className="btn btn-ghost" onClick={clear} disabled={busyId === "clear"}>
              {t("cart.clear")}
            </button>
          </div>
        </section>

        <aside className="panel summary" aria-label={t("cart.summaryAria")}>
          <h2>{t("cart.summaryTitle")}</h2>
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
            <div className="muted">
              <dt>{t("totals.shipping")}</dt>
              <dd>{t("totals.shippingNextStep")}</dd>
            </div>
            <div className="totals-grand">
              <dt>{t("totals.total")}</dt>
              <dd>{formatPrice(cart.total)}</dd>
            </div>
          </dl>
          {hasStockProblem ? (
            <p className="warn-text">{t("cart.stockProblem")}</p>
          ) : (
            <Link to="/checkout" className="btn btn-primary btn-block">
              {t("cart.checkout")}
            </Link>
          )}
        </aside>
      </div>
    </div>
  );
}

function EmptyState({ title, text, children }) {
  return (
    <div className="container page empty-state">
      <span className="empty-icon">
        <Icon name="cart" size={56} />
      </span>
      <h1>{title}</h1>
      <p>{text}</p>
      {children}
    </div>
  );
}
