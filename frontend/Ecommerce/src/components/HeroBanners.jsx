import { useRef, useState } from "react";
import { getBanners } from "../api/catalogApi";
import { useApi } from "../hooks/useApi";
import { useI18n } from "../i18n";
import Icon from "./Icon";

// The banners the admin added for the top of the home page (position = HomeHero).
// `fallback` is shown when there is nothing to show: no active banner, or the request failed.
// The words are drawn inside the pictures, so title + subtitle are only the alt text.
export default function HeroBanners({ fallback }) {
  const { data, isLoading } = useApi(() => getBanners("HomeHero"), []);
  const { t } = useI18n();
  const trackRef = useRef(null);
  const [current, setCurrent] = useState(0);
  const [brokenIds, setBrokenIds] = useState([]);

  // Keeps the place of the picture, so the page doesn't jump when it arrives
  if (isLoading) return <div className="banners banners-loading" aria-hidden="true" />;

  const banners = (data ?? []).filter((banner) => !brokenIds.includes(banner.id));
  if (banners.length === 0) return fallback;

  const active = Math.min(current, banners.length - 1);

  // The slider is a normal scroll area (swipe works by itself, in both directions).
  // offsetLeft is negative in Arabic, exactly like scrollLeft, so no special case is needed.
  function goTo(index) {
    const track = trackRef.current;
    track.scrollTo({ left: track.children[index].offsetLeft });
  }

  function handleScroll(event) {
    const { scrollLeft, clientWidth } = event.currentTarget;
    setCurrent(Math.round(Math.abs(scrollLeft) / clientWidth));
  }

  return (
    <section className="banners" aria-label={t("home.banners.label")}>
      <h1 className="visually-hidden">{t("home.heroTitle")}</h1>

      <ul className="banners-track" ref={trackRef} onScroll={handleScroll}>
        {banners.map((banner, index) => (
          <li key={banner.id} inert={index !== active}>
            <a href="#shop">
              <picture>
                <source media="(max-width: 720px)" srcSet={banner.mobileImageUrl} />
                <img
                  // without a phone picture the API sends the wide one → keep its wide shape
                  className={banner.mobileImageUrl === banner.imageUrl ? "banner-img" : "banner-img has-mobile"}
                  src={banner.imageUrl}
                  alt={[banner.title, banner.subtitle].filter(Boolean).join(" — ")}
                  loading={index === 0 ? "eager" : "lazy"}
                  fetchPriority={index === 0 ? "high" : "auto"}
                  onError={() => setBrokenIds((ids) => [...ids, banner.id])}
                />
              </picture>
            </a>
          </li>
        ))}
      </ul>

      {banners.length > 1 && (
        <div className="banners-nav">
          <button
            type="button"
            className="icon-btn"
            aria-label={t("home.banners.previous")}
            disabled={active === 0}
            onClick={() => goTo(active - 1)}
          >
            <Icon name="arrow" className="flip-rtl" />
          </button>
          {banners.map((banner, index) => (
            <button
              key={banner.id}
              type="button"
              className="banner-dot"
              aria-label={t("home.banners.goTo", { title: banner.title })}
              aria-current={index === active ? "true" : undefined}
              onClick={() => goTo(index)}
            />
          ))}
          <button
            type="button"
            className="icon-btn"
            aria-label={t("home.banners.next")}
            disabled={active === banners.length - 1}
            onClick={() => goTo(active + 1)}
          >
            <Icon name="arrow" className="flip-ltr" />
          </button>
        </div>
      )}
    </section>
  );
}
