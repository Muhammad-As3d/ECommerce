import { Outlet, useLocation } from "react-router";
import Header from "./Header";
import Footer from "./Footer";
import MobileBar from "./MobileBar";
import Toast from "./Toast";
import { useI18n } from "../i18n";

// Every page is drawn inside <Outlet />, between the same header and footer.
export default function Layout() {
  const { pathname } = useLocation();
  const { t } = useI18n();

  return (
    <>
      <a href="#main" className="skip-link">
        {t("common.skipToContent")}
      </a>
      <Header />
      <main id="main" className="site-main">
        {/* key = pathname → the wrapper remounts on every page change and replays the enter animation */}
        <div key={pathname} className="page-enter">
          <Outlet />
        </div>
      </main>
      <Footer />
      <MobileBar />
      <Toast />
    </>
  );
}
