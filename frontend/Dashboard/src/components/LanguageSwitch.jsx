// ar ⇄ en toggle. Shows the language you will switch TO ("English" while Arabic is on).
// setLang saves the choice, flips <html lang dir>, and main.jsx remounts the pages so every
// list is fetched again with the new "Accept-Language" header.
import { LANGUAGES, useI18n } from "../i18n";

export default function LanguageSwitch({ className = "" }) {
  const { lang, setLang, t } = useI18n();
  const other = LANGUAGES.find((language) => language.code !== lang);

  return (
    <button
      type="button"
      className={`btn btn-ghost btn-sm lang-switch ${className}`.trim()}
      lang={other.code}
      title={t("common.switchLanguage")}
      onClick={() => setLang(other.code)}
    >
      <span aria-hidden="true" className="lang-switch-code">
        {other.code.toUpperCase()}
      </span>
      {other.label}
    </button>
  );
}
