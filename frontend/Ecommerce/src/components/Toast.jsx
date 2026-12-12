import { useCart } from "../cart/CartContext";

export default function Toast() {
  const { notice } = useCart();
  if (!notice) return null;

  return (
    <div className={`toast toast-${notice.kind}`} role={notice.kind === "error" ? "alert" : "status"}>
      {notice.text}
    </div>
  );
}
