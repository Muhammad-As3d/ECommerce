import { NavLink } from "react-router";
import { useCart } from "../cart/CartContext";
import { formatNumber } from "../utils/format";
import Icon from "./Icon";
import { useI18n } from "../i18n";

// Fixed bottom bar on phones: shop / cart / account — the three places people go most.
export default function MobileBar() {
  const { itemCount } = useCart();
  const { t } = useI18n();

  return (
    <nav className="mobile-bar" aria-label={t("mobileBar.aria")}>
      <NavLink to="/" end>
        <Icon name="store" />
        {t("mobileBar.shop")}
      </NavLink>
      <NavLink to="/cart">
        <span className="mobile-bar-cart">
          <Icon name="cart" />
          {itemCount > 0 && <span className="cart-count">{formatNumber(itemCount)}</span>}
        </span>
        {t("mobileBar.cart")}
      </NavLink>
      <NavLink to="/account">
        <Icon name="user" />
        {t("mobileBar.account")}
      </NavLink>
    </nav>
  );
}
