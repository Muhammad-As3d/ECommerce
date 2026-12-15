import { useEffect } from "react";
import { Link, useSearchParams } from "react-router";
import { useCart } from "../cart/CartContext";
import Icon from "../components/Icon";
import { useI18n } from "../i18n";

// Paymob sends the customer back here (Paymob:RedirectionUrl in appsettings) with ?success=true|false&...
// The real order status is updated by the webhook on the backend, not by this page.
export default function PaymentResultPage() {
  const [params] = useSearchParams();
  const { refresh } = useCart();
  const { t } = useI18n();
  const success = params.get("success") === "true";

  useEffect(() => {
    refresh(); // the cart was emptied by checkout
  }, [refresh]);

  return (
    <div className="container page empty-state">
      <span className={`empty-icon ${success ? "is-good" : "is-bad"}`}>
        <Icon name={success ? "check" : "card"} size={56} />
      </span>
      <h1>{success ? t("paymentResult.successTitle") : t("paymentResult.failTitle")}</h1>
      <p>{success ? t("paymentResult.successText") : t("paymentResult.failText")}</p>
      <Link to="/orders" className="btn btn-primary">
        {t("paymentResult.goToOrders")}
      </Link>
    </div>
  );
}
