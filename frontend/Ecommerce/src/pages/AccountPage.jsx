import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../auth/AuthContext";
import * as accountApi from "../api/accountApi";
import * as addressesApi from "../api/addressesApi";
import { useApi } from "../hooks/useApi";
import AddressCard from "../components/AddressCard";
import AddressForm from "../components/AddressForm";
import { Field, FormError, PasswordRules } from "../components/Field";
import Icon from "../components/Icon";
import { ErrorMessage, Loading } from "../components/StateMessage";
import { isStrongPassword } from "../utils/password";
import { useI18n } from "../i18n";

// label = account.tabs.<id> in the language files
const TABS = [
  { id: "profile", icon: "user" },
  { id: "address", icon: "pin" },
  { id: "password", icon: "lock" },
];

export default function AccountPage() {
  const [params, setParams] = useSearchParams();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { t } = useI18n();
  const tab = TABS.some((item) => item.id === params.get("tab")) ? params.get("tab") : "profile";

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <div className="container page">
      <header className="page-head">
        <h1>{t("account.title")}</h1>
      </header>

      <div className="account">
        <nav className="account-nav" aria-label={t("account.navAria")}>
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={tab === item.id ? "page" : undefined}
              onClick={() => setParams({ tab: item.id })}
            >
              <Icon name={item.icon} size={20} />
              {t(`account.tabs.${item.id}`)}
            </button>
          ))}
          <Link to="/orders">
            <Icon name="orders" size={20} />
            {t("account.orders")}
          </Link>
          <button type="button" onClick={handleLogout}>
            <Icon name="logout" size={20} />
            {t("account.logout")}
          </button>
        </nav>

        <section className="panel">
          {tab === "profile" && <ProfileTab />}
          {tab === "address" && <AddressTab />}
          {tab === "password" && <PasswordTab />}
        </section>
      </div>
    </div>
  );
}

function ProfileTab() {
  const profile = useApi(accountApi.getProfile, []);
  if (profile.isLoading) return <Loading />;
  if (profile.error) return <ErrorMessage error={profile.error} onRetry={profile.reload} />;
  return <ProfileForm profile={profile.data} />;
}

function ProfileForm({ profile }) {
  const { updateUser } = useAuth();
  const { t } = useI18n();
  const [firstName, setFirstName] = useState(profile.firstName);
  const [lastName, setLastName] = useState(profile.lastName);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setIsSaving(true);
    try {
      await accountApi.updateProfile(firstName.trim(), lastName.trim());
      updateUser({ firstName: firstName.trim(), lastName: lastName.trim() }); // header greeting updates too
      setMessage(t("account.profileSaved"));
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className="form-grid" onSubmit={handleSubmit}>
      <h2 className="span-2">{t("account.profileTitle")}</h2>
      <Field label={t("auth.firstName")} required minLength={3} value={firstName} onChange={(e) => setFirstName(e.target.value)} />
      <Field label={t("auth.lastName")} required minLength={3} value={lastName} onChange={(e) => setLastName(e.target.value)} />
      <Field
        label={t("auth.email")}
        value={profile.email}
        dir="ltr"
        readOnly
        className="span-2"
        hint={t("account.emailReadonly")}
      />
      <div className="span-2">
        <FormError>{error}</FormError>
        {message && <p className="success-text">{message}</p>}
        <button type="submit" className="btn btn-primary" disabled={isSaving}>
          {isSaving ? t("common.saving") : t("account.saveChanges")}
        </button>
      </div>
    </form>
  );
}

function AddressTab() {
  const query = useApi(addressesApi.getAddress, []);
  const [isEditing, setIsEditing] = useState(false);
  const { t } = useI18n();
  const [error, setError] = useState(null);

  if (query.isLoading) return <Loading />;
  if (query.error) return <ErrorMessage error={query.error} onRetry={query.reload} />;

  const address = query.data.addressResponse;

  async function save(values) {
    if (address) await addressesApi.updateAddress(values);
    else await addressesApi.createAddress(values);
    setIsEditing(false);
    query.reload();
  }

  async function remove() {
    setError(null);
    try {
      await addressesApi.deleteAddress();
      query.reload();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <h2>{t("account.addressTitle")}</h2>
      {address && !isEditing ? (
        <>
          <AddressCard fullName={query.data.fullName} address={address}>
            <div className="form-actions">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setIsEditing(true)}>
                {t("common.edit")}
              </button>
              <button type="button" className="btn btn-ghost btn-sm danger" onClick={remove}>
                {t("common.delete")}
              </button>
            </div>
          </AddressCard>
          <FormError>{error}</FormError>
        </>
      ) : (
        <AddressForm
          initial={address ?? undefined}
          onSave={save}
          onCancel={address ? () => setIsEditing(false) : undefined}
        />
      )}
    </>
  );
}

function PasswordTab() {
  const [currentPassword, setCurrentPassword] = useState("");
  const { t } = useI18n();
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    if (!isStrongPassword(newPassword)) {
      setError(t("errors.passwordWeak"));
      return;
    }
    setIsSaving(true);
    try {
      await accountApi.changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setMessage(t("account.passwordChanged"));
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className="form-stack" onSubmit={handleSubmit}>
      <h2>{t("account.passwordTitle")}</h2>
      <Field
        label={t("account.currentPassword")}
        type="password"
        dir="ltr"
        autoComplete="current-password"
        required
        value={currentPassword}
        onChange={(e) => setCurrentPassword(e.target.value)}
      />
      <Field
        label={t("auth.newPassword")}
        type="password"
        dir="ltr"
        autoComplete="new-password"
        required
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
      />
      <PasswordRules password={newPassword} />
      <FormError>{error}</FormError>
      {message && <p className="success-text">{message}</p>}
      <button type="submit" className="btn btn-primary" disabled={isSaving}>
        {isSaving ? t("account.changing") : t("account.changePassword")}
      </button>
    </form>
  );
}
