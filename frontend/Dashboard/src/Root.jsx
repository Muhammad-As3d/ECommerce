import { BrowserRouter } from "react-router";
import App from "./App.jsx";
import AuthProvider from "./auth/AuthProvider";
import { ToastProvider } from "./components/Toast";
import { useI18n } from "./i18n";

// key={lang}: when the admin switches ar ⇄ en, React throws away everything under this key and
// mounts it again. Every page then runs its useApi(...) again → every list is re-fetched with the
// new "Accept-Language" header, so product/category names and API errors come back in the new
// language. The login survives: the session lives outside React (api/session.js + localStorage),
// like a singleton service, not in component state. The URL survives too (BrowserRouter stays).
// Only unsaved form input on the current page is lost — the same as reloading the page.
export default function Root() {
  const { lang } = useI18n();
  return (
    <BrowserRouter>
      <AuthProvider key={lang}>
        <ToastProvider>
          <App />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
