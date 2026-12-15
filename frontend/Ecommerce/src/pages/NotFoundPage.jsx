import { Link } from "react-router";
import { useI18n } from "../i18n";

export default function NotFoundPage() {
  const { t } = useI18n();
  return (
    <div className="container page empty-state">
      <h1>{t("notFound.title")}</h1>
      <p>{t("notFound.text")}</p>
      <Link to="/" className="btn btn-primary">
        {t("common.backToShop")}
      </Link>
    </div>
  );
}
