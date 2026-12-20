// Before we send the customer to Paymob we write down which order they're paying for.
// When Paymob sends them back to /payment-result, that page reads it to know which order to check.
//
// Why: Paymob's redirect only carries ITS ids (transaction id, merchant_order_id = our paymentId),
// not our orderId. sessionStorage lives as long as the browser tab, and going to Paymob and back
// happens in the same tab, so it's still there when they return.
// (If the backend adds ?orderId=… to the RedirectionUrl, the page uses that first — see PaymentResultPage.)
const KEY = "pendingPayment";

export function rememberPayment(orderId, orderNumber) {
  sessionStorage.setItem(KEY, JSON.stringify({ orderId, orderNumber }));
}

export function readPendingPayment() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY)) ?? null;
  } catch {
    return null;
  }
}

export function forgetPayment() {
  sessionStorage.removeItem(KEY);
}
