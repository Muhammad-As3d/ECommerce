import { useI18n } from "../i18n";

// One button: shows the OTHER language ("English" while the site is Arabic) and switches to it.
// setLang saves the choice in localStorage, flips <html dir>, and main.jsx remounts the pages
// so they reload their data with the new Accept-Language header.
export default function LanguageSwitch({ className = "lang-switch" }) {
  const { lang, setLang, t } = useI18n();
  const other = lang === "ar" ? "en" : "ar";

  return (
    <button
      type="button"
      className={className}
      onClick={() => setLang(other)}
      lang={other}
      aria-label={t("lang.switchAria")}
    >
      {t("lang.switchTo")}
    </button>
  );
}
