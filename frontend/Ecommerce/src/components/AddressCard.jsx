import Icon from "./Icon";
import { useI18n } from "../i18n";
import { governorateLabel } from "../utils/governorates";

export default function AddressCard({ fullName, address, children }) {
  const { t } = useI18n();
  return (
    <div className="address-card">
      <Icon name="pin" className="address-icon" />
      <div>
        {fullName && <p className="address-name">{fullName}</p>}
        <p>{address.street}</p>
        <p>
          {address.city}
          {t("address.separator")}
          {governorateLabel(address.governorate)}
        </p>
        <p dir="ltr" className="address-phone">
          {address.phoneNumber}
        </p>
      </div>
      {children}
    </div>
  );
}
