import App from "./App.jsx";
import AuthProvider from "./auth/AuthProvider";
import CartProvider from "./cart/CartProvider";
import { useI18n } from "./i18n";

// CartProvider is inside AuthProvider because the cart belongs to the logged-in user.
//
// key={lang}: switching the language remounts everything under it, so every page asks the
// API again — now with the new "Accept-Language" header — and gets product names, category
// names and messages in that language. The login session survives (it lives in session.js,
// outside React); the cart is simply reloaded.
export default function Root() {
  const { lang } = useI18n();
  return (
    <AuthProvider key={lang}>
      <CartProvider>
        <App />
      </CartProvider>
    </AuthProvider>
  );
}
