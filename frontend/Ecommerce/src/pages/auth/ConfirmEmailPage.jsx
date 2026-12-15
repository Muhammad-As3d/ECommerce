import { Link, useSearchParams } from "react-router";
import { confirmEmail } from "../../api/authApi";
import { useApi } from "../../hooks/useApi";
import { Loading } from "../../components/StateMessage";
import AuthCard from "./AuthCard";
import { useI18n } from "../../i18n";

// Opened from the email link: /auth/confirm-email?userId=...&code=...
export default function ConfirmEmailPage() {
  const [params] = useSearchParams();
  const userId = params.get("userId");
  const code = params.get("code");
  const { t } = useI18n();

  const { error, isLoading } = useApi(async () => {
    if (!userId || !code) throw new Error(t("errors.missingLink"));
    try {
      return await confirmEmail(userId, code);
    } catch (err) {
      // React StrictMode runs this twice in development: the second call says "already confirmed" — that's fine.
      if (err.code === "User.EmailAlreadyConfirmed") return null;
      throw err;
    }
  }, [userId, code]);

  if (isLoading) {
    return (
      <AuthCard title={t("auth.confirm.confirming")}>
        <Loading text={t("auth.confirm.wait")} />
      </AuthCard>
    );
  }

  if (error) {
    return (
      <AuthCard
        title={t("auth.confirm.failedTitle")}
        subtitle={error.message}
        footer={<Link to="/auth/login">{t("common.login")}</Link>}
      >
        <p className="muted">{t("auth.confirm.failedHint")}</p>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={t("auth.confirm.doneTitle")} subtitle={t("auth.confirm.doneText")}>
      <Link to="/auth/login" className="btn btn-primary btn-block">
        {t("common.login")}
      </Link>
    </AuthCard>
  );
}
