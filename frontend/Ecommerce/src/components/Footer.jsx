import { Link } from "react-router";
import BeanMark from "./BeanMark";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <BeanMark className="brand-mark" />
          <div>
            <p className="brand-name">محمصة النيل</p>
            <p className="footer-note">بن مصري، من المحمصة لبيتك.</p>
          </div>
        </div>
        <nav className="footer-links" aria-label="روابط الموقع">
          <Link to="/">المتجر</Link>
          <Link to="/cart">السلة</Link>
          <Link to="/orders">طلباتي</Link>
          <Link to="/account">حسابي</Link>
        </nav>
      </div>
    </footer>
  );
}
