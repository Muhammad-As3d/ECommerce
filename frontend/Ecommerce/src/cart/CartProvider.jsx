import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { CartContext } from "./CartContext";
import { useAuth } from "../auth/AuthContext";
import * as cartApi from "../api/cartApi";
import { t } from "../i18n";

export default function CartProvider({ children }) {
  const { isLoggedIn, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [cart, setCart] = useState(null);
  const [busyId, setBusyId] = useState(null); // variantId / cartItemId being changed right now
  const [notice, setNotice] = useState(null); // toast: { kind: "success" | "error", text }
  const noticeTimer = useRef(null);

  const showNotice = useCallback((kind, text) => {
    clearTimeout(noticeTimer.current);
    setNotice({ kind, text });
    noticeTimer.current = setTimeout(() => setNotice(null), 3500);
  }, []);

  const goToLogin = useCallback(() => {
    const returnTo = location.pathname + location.search;
    navigate(`/auth/login?returnTo=${encodeURIComponent(returnTo)}`);
  }, [navigate, location]);

  const handleError = useCallback(
    (error) => {
      if (error.status === 401) return goToLogin();
      if (error.status === 403) return showNotice("error", t("errors.cartCustomersOnly"));
      // e.g. "Cart.InsufficientStock" — the API already wrote the message in the current language
      showNotice("error", error.message);
    },
    [goToLogin, showNotice],
  );

  const userId = user?.id;

  // Load the cart whenever a (different) user logs in.
  useEffect(() => {
    if (!userId) return;

    let ignore = false;
    cartApi
      .getCart()
      .then((data) => {
        if (!ignore) setCart(data);
      })
      .catch((error) => {
        // 403 = admin account, it has no cart — just show nothing
        if (!ignore && error.status !== 403) setCart(null);
      });

    return () => {
      ignore = true;
    };
  }, [userId]);

  const refresh = useCallback(async () => {
    try {
      setCart(await cartApi.getCart());
    } catch (error) {
      handleError(error);
    }
  }, [handleError]);

  // Change something on the server, then reload the cart: totals are calculated by the backend.
  const mutate = useCallback(
    async (id, action, successText) => {
      setBusyId(id);
      try {
        await action();
        setCart(await cartApi.getCart());
        if (successText) showNotice("success", successText);
        return true;
      } catch (error) {
        handleError(error);
        return false;
      } finally {
        setBusyId(null);
      }
    },
    [handleError, showNotice],
  );

  const visibleCart = isLoggedIn ? cart : null;
  const items = useMemo(() => visibleCart?.cartItems ?? [], [visibleCart]);

  const addToCart = useCallback(
    (product, variant, quantity = 1) => {
      if (!isLoggedIn) {
        goToLogin();
        return Promise.resolve(false);
      }

      // Two variants of one product are two separate cart lines.
      // POSTing the same variant twice returns 400 "Cart.ProductIsOnCart",
      // so if it is already in the cart we PUT the new total quantity instead.
      const existing = items.find((item) => item.productVariantId === variant.id);

      return mutate(
        variant.id,
        () =>
          existing
            ? cartApi.updateCartItem(existing.id, existing.quantity + quantity)
            : cartApi.addCartItem(variant.id, quantity),
        t("cart.added", { name: product.name }),
      );
    },
    [isLoggedIn, items, mutate, goToLogin],
  );

  const changeQuantity = useCallback(
    (item, quantity) => (quantity < 1 ? Promise.resolve(false) : mutate(item.id, () => cartApi.updateCartItem(item.id, quantity))),
    [mutate],
  );

  const removeItem = useCallback(
    (item) => mutate(item.id, () => cartApi.deleteCartItem(item.id), t("cart.removed", { name: item.productName })),
    [mutate],
  );

  const clear = useCallback(() => mutate("clear", () => cartApi.clearCart(), t("cart.cleared")), [mutate]);

  const value = useMemo(
    () => ({
      cart: visibleCart,
      items,
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      total: visibleCart?.total ?? 0,
      busyId,
      notice,
      showNotice,
      addToCart,
      changeQuantity,
      removeItem,
      clear,
      refresh,
    }),
    [visibleCart, items, busyId, notice, showNotice, addToCart, changeQuantity, removeItem, clear, refresh],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
