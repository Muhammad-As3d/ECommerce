import { useEffect } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router";
import Header, { AnnouncementBar } from "./Header";
import Footer from "./Footer";
import MobileBar from "./MobileBar";
import Toast from "./Toast";
import { useI18n } from "../i18n";

// Every page is drawn inside <Outlet />, between the same header and footer.
export default function Layout() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const { t } = useI18n();

  // A new page starts from its top. "POP" = Back / Forward: leave the position to the browser.
  useEffect(() => {
    if (navigationType !== "POP") window.scrollTo({ top: 0, behavior: "instant" });
    // only when the page changes, not when a ?query does
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <>
      <a href="#main" className="skip-link">
        {t("common.skipToContent")}
      </a>
      <AnnouncementBar />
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
