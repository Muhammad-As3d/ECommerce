import { Link } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { useCart } from "../cart/CartContext";
import BeanMark from "../components/BeanMark";
import Icon from "../components/Icon";
import QuantityStepper from "../components/QuantityStepper";
import { formatNumber, formatPrice } from "../utils/format";

export default function CartPage() {
  const { isLoggedIn } = useAuth();
  const { cart, items, itemCount, changeQuantity, removeItem, clear, busyId } = useCart();

  if (!isLoggedIn) {
    return (
      <EmptyState title="سجّل دخول عشان تشوف سلتك" text="السلة متسجلة على حسابك، فبتلاقيها من أي جهاز.">
        <Link to="/auth/login?returnTo=/cart" className="btn btn-primary">
          تسجيل الدخول
        </Link>
      </EmptyState>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState title="سلة مشترياتك فاضية" text="اختار البن اللي يعجبك من المتجر وهتلاقيه هنا.">
        <Link to="/" className="btn btn-primary">
          ارجع للمتجر
        </Link>
      </EmptyState>
    );
  }

  const hasStockProblem = items.some((item) => !item.isInStock);

  return (
    <div className="container page">
      <header className="page-head">
        <h1>سلة المشتريات</h1>
        <p>{formatNumber(itemCount)} قطعة في السلة</p>
      </header>

      <div className="two-col">
        <section className="panel" aria-label="المنتجات في السلة">
          <ul className="cart-list">
            {items.map((item) => {
              const isBusy = busyId === item.id;
              return (
                <li key={item.id} className="cart-row" aria-busy={isBusy}>
                  <div className="cart-thumb">
                    {item.imageUrl ? <img src={item.imageUrl} alt="" /> : <BeanMark />}
                  </div>
                  <div className="cart-info">
                    <p className="cart-name">{item.productName}</p>
                    <p className="muted">{formatPrice(item.unitPrice)} للقطعة</p>
                    {!item.isInStock && <p className="warn-text">الكمية دي مش متوفرة، قلّلها.</p>}
                  </div>
                  <QuantityStepper
                    value={item.quantity}
                    onChange={(q) => changeQuantity(item, q)}
                    disabled={isBusy}
                    label={`كمية ${item.productName}`}
                  />
                  <p className="cart-line-total">{formatPrice(item.subtotal)}</p>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => removeItem(item)}
                    disabled={isBusy}
                    aria-label={`شيل ${item.productName}`}
                  >
                    <Icon name="trash" size={20} />
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="panel-foot">
            <button type="button" className="btn btn-ghost" onClick={clear} disabled={busyId === "clear"}>
              فضّي السلة
            </button>
          </div>
        </section>

        <aside className="panel summary" aria-label="ملخص السلة">
          <h2>ملخص الطلب</h2>
          <dl className="totals">
            <div>
              <dt>المجموع</dt>
              <dd>{formatPrice(cart.subtotal)}</dd>
            </div>
            {cart.discount > 0 && (
              <div>
                <dt>الخصم</dt>
                <dd>− {formatPrice(cart.discount)}</dd>
              </div>
            )}
            <div className="muted">
              <dt>الشحن</dt>
              <dd>بيتحسب في الخطوة الجاية</dd>
            </div>
            <div className="totals-grand">
              <dt>الإجمالي</dt>
              <dd>{formatPrice(cart.total)}</dd>
            </div>
          </dl>
          {hasStockProblem ? (
            <p className="warn-text">فيه منتج كميته مش متوفرة. عدّلها الأول.</p>
          ) : (
            <Link to="/checkout" className="btn btn-primary btn-block">
              كمّل الطلب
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
