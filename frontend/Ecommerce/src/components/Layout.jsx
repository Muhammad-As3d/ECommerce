import { Outlet } from "react-router";
import Header from "./Header";
import Footer from "./Footer";
import MobileBar from "./MobileBar";
import Toast from "./Toast";

// Every page is drawn inside <Outlet />, between the same header and footer.
export default function Layout() {
  return (
    <>
      <a href="#main" className="skip-link">
        اتخطى للمحتوى
      </a>
      <Header />
      <main id="main" className="site-main">
        <Outlet />
      </main>
      <Footer />
      <MobileBar />
      <Toast />
    </>
  );
}
