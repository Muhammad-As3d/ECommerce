import { LANGUAGES, useI18n } from "../i18n";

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

// The header's [ AR | EN ] pill: both languages show, the current one is filled.
export function LanguagePills() {
  const { lang, setLang, t } = useI18n();

  return (
    <div className="lang-pills" role="group" aria-label={t("lang.groupAria")}>
      {LANGUAGES.map(({ code, label }) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-label={label}
          aria-pressed={lang === code}
          onClick={() => setLang(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
