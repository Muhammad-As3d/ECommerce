import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <div className="container page empty-state">
      <h1>الصفحة دي مش موجودة</h1>
      <p>يمكن اللينك اتغيّر. ارجع للمتجر وكمّل من هناك.</p>
      <Link to="/" className="btn btn-primary">
        ارجع للمتجر
      </Link>
    </div>
  );
}
