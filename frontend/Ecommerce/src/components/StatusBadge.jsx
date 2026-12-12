import { statusInfo } from "../utils/orderStatus";

export default function StatusBadge({ status }) {
  const { label, tone } = statusInfo(status);
  return <span className={`status-badge tone-${tone}`}>{label}</span>;
}
