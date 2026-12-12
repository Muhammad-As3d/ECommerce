import Icon from "./Icon";

export default function AddressCard({ fullName, address, children }) {
  return (
    <div className="address-card">
      <Icon name="pin" className="address-icon" />
      <div>
        {fullName && <p className="address-name">{fullName}</p>}
        <p>{address.street}</p>
        <p>
          {address.city}، {address.governorate}
        </p>
        <p dir="ltr" className="address-phone">
          {address.phoneNumber}
        </p>
      </div>
      {children}
    </div>
  );
}
