import { useEffect } from "react";
import { Link, useSearchParams } from "react-router";
import { useCart } from "../cart/CartContext";
import Icon from "../components/Icon";

// Paymob sends the customer back here (Paymob:RedirectionUrl in appsettings) with ?success=true|false&...
// The real order status is updated by the webhook on the backend, not by this page.
export default function PaymentResultPage() {
  const [params] = useSearchParams();
  const { refresh } = useCart();
  const success = params.get("success") === "true";

  useEffect(() => {
    refresh(); // the cart was emptied by checkout
  }, [refresh]);

  return (
    <div className="container page empty-state">
      <span className={`empty-icon ${success ? "is-good" : "is-bad"}`}>
        <Icon name={success ? "check" : "card"} size={56} />
      </span>
      <h1>{success ? "تم الدفع" : "الدفع ماتمش"}</h1>
      <p>
        {success
          ? "شكراً! طلبك اتأكد، وهتلاقي حالته في صفحة طلباتي."
          : "مفيش فلوس اتخصمت. تقدر تجرب الدفع تاني من صفحة الطلب."}
      </p>
      <Link to="/orders" className="btn btn-primary">
        روح لطلباتي
      </Link>
    </div>
  );
}
