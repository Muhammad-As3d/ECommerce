import { Link } from "react-router";
import { getProducts } from "../api/catalogApi";
import { useApi } from "../hooks/useApi";
import { useCategories } from "../hooks/useCategories";
import HeroBanners from "../components/HeroBanners";
import ProductGrid from "../components/ProductGrid";
import Icon from "../components/Icon";
import Reveal from "../components/Reveal";
import { CoffeeBean, RoundBadge, Steam } from "../components/Decor";
import { ErrorMessage, Loading } from "../components/StateMessage";
import { formatPrice } from "../utils/format";
import { useI18n } from "../i18n";

// Every point here is something the backend really does (payment methods, shipping fee, status history).
// The icon name is also the key of its texts: home.perks.<icon>.title / .text
const PERKS = ["truck", "cash", "card", "route"];
const SHIPPING_FEE = 50; // ShippingFee in OrderCheckoutCommandHandler

// The API has no category photos, so each category gets a photo from the shop by its name
// (Arabic or English). Unknown names take the next spare photo in turn.
const CATEGORY_ART = [
  { match: /فرنس|french/i, image: "/images/story-flavours.jpg" },
  { match: /ترك|turk/i, image: "/images/hero-roastery.jpg" },
  { match: /اسبر|espresso/i, image: "/images/hero-bar.jpg" },
  { match: /عرض|عروض|offer|deal|box/i, image: "/images/sizes.jpg" },
];
const SPARE_ART = ["/images/hero-bags.jpg", "/images/story-kraft.jpg", "/images/gallery-friends.jpg", "/images/hero-shop.jpg"];

function categoryImage(name, index) {
  return CATEGORY_ART.find((art) => art.match.test(name))?.image ?? SPARE_ART[index % SPARE_ART.length];
}

const STEPS = [
  { key: "pick", icon: "bean" },
  { key: "roast", icon: "flame" },
  { key: "grind", icon: "grind" },
  { key: "deliver", icon: "truck" },
];

const GALLERY = ["gallery-cup-shop", "gallery-friends", "gallery-barista", "gallery-cup-rain", "gallery-roastery", "gallery-shopfront"];

export default function HomePage() {
  const { data: categories, error, isLoading, reload } = useCategories();
  const { t } = useI18n();

  return (
    <>
      <HeroBanners fallback={<BrandHero />} />

      <PerksStrip />

      <div className="container" id="shop">
        {isLoading && <Loading text={t("home.loadingCategories")} />}
        {error && <ErrorMessage error={error} onRetry={reload} />}

        {categories?.length > 0 && (
          <section className="section" aria-labelledby="categories-title">
            <SectionHead id="categories-title" eyebrow={t("home.categoriesEyebrow")} title={t("home.categoriesTitle")} />
            <ul className="category-tiles">
              {categories.map((category, index) => (
                <Reveal as="li" key={category.id} delay={index * 90}>
                  <Link to={`/category/${category.id}`} className="category-tile">
                    <img src={categoryImage(category.name, index)} alt="" loading="lazy" />
                    <span className="category-tile-text">
                      <h3>{category.name}</h3>
                      {category.description && <p>{category.description}</p>}
                      <span className="category-tile-cta">
                        {t("home.shopCategory")}
                        <Icon name="arrow" size={18} className="flip-ltr" />
                      </span>
                    </span>
                  </Link>
                </Reveal>
              ))}
            </ul>
          </section>
        )}

        {categories?.map((category) => (
          <CategorySection key={category.id} category={category} />
        ))}
      </div>

      <OfferBanner />
      <StorySection />
      <GallerySection />
    </>
  );
}

// Small line above a big title, then the title (Rakkas). `end` = something on the other side (a link).
function SectionHead({ id, eyebrow, title, end }) {
  return (
    <div className="section-head">
      <div>
        {eyebrow && (
          <p className="eyebrow">
            <span aria-hidden="true" />
            {eyebrow}
          </p>
        )}
        <h2 id={id} className="section-title">
          {title}
        </h2>
      </div>
      {end}
    </div>
  );
}

// Shown when the dashboard has no active banner — which is the normal case: this IS the hero.
function BrandHero() {
  const { t } = useI18n();
  const stats = t("home.hero.stats");

  return (
    <section className="hero" aria-labelledby="hero-title">
      {/* beans drifting in the background */}
      <div className="hero-beans" aria-hidden="true">
        {[...Array(7)].map((_, i) => (
          <CoffeeBean key={i} className={`hero-bean hero-bean-${i + 1}`} />
        ))}
      </div>

      <div className="container hero-inner">
        <div className="hero-text">
          <p className="hero-eyebrow">
            <Icon name="flame" size={16} />
            {t("home.hero.eyebrow")}
          </p>
          <h1 id="hero-title">
            <span className="hero-line">{t("home.hero.titleTop")}</span>
            <span className="hero-line">
              <span className="hl">{t("home.hero.titleBottom")}</span>
            </span>
          </h1>
          <p className="hero-lead">{t("home.hero.text")}</p>
          <div className="hero-ctas">
            <a href="#shop" className="btn btn-turq btn-lg">
              {t("home.shopNow")}
              <Icon name="arrow" size={18} className="flip-ltr" />
            </a>
            <Link to={`/search?q=${encodeURIComponent(t("home.offer.searchTerm"))}`} className="btn btn-glass btn-lg">
              <Icon name="gift" size={18} />
              {t("home.hero.secondary")}
            </Link>
          </div>
          <dl className="hero-stats">
            {stats.map(({ value, label }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="hero-art" aria-hidden="true">
          <div className="hero-photo hero-photo-main">
            <img src="/images/story-kraft.jpg" alt="" fetchPriority="high" />
          </div>
          <div className="hero-photo hero-photo-small">
            <img src="/images/gallery-cup-rain.jpg" alt="" />
            <Steam className="hero-steam" />
          </div>
          <RoundBadge text={t("home.hero.badge")} className="hero-badge">
            <Icon name="cup" size={34} />
          </RoundBadge>
        </div>
      </div>
    </section>
  );
}

// The four promises, in one strip right under the hero
function PerksStrip() {
  const { t } = useI18n();
  return (
    <section className="perks-strip" aria-label={t("home.perksTitle")}>
      <ul className="container perks-list">
        {PERKS.map((perk, index) => (
          <Reveal as="li" key={perk} className="perk" delay={index * 80}>
            <span className="perk-icon">
              <Icon name={perk} size={24} />
            </span>
            <span>
              <strong>{t(`home.perks.${perk}.title`)}</strong>
              <small>{t(`home.perks.${perk}.text`, { fee: formatPrice(SHIPPING_FEE) })}</small>
            </span>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

// One block per category: first 4 products + "show all"
function CategorySection({ category }) {
  const { data, error, isLoading } = useApi(() => getProducts({ categoryId: category.id, pageSize: 4 }), [category.id]);
  const { t } = useI18n();

  if (!isLoading && !error && data.items.length === 0) return null;

  return (
    <section className="section shelf" aria-labelledby={`shelf-${category.id}`}>
      <SectionHead
        id={`shelf-${category.id}`}
        eyebrow={t("home.shelfEyebrow")}
        title={category.name}
        end={
          <Link to={`/category/${category.id}`} className="see-all">
            {t("home.showAll")}
            <Icon name="arrow" size={18} className="flip-ltr" />
          </Link>
        }
      />
      {isLoading && <Loading />}
      {error && <ErrorMessage error={error} />}
      {data && <ProductGrid products={data.items} className="product-grid is-shelf" />}
    </section>
  );
}

// A wide navy card for the flavours box: photo on one side, the deal on the other
function OfferBanner() {
  const { t } = useI18n();
  return (
    <section className="container section" aria-labelledby="offer-title">
      <Reveal className="offer">
        <div className="offer-photo">
          <img src="/images/story-flavours.jpg" alt="" loading="lazy" />
        </div>
        <div className="offer-text">
          <p className="eyebrow is-light">
            <span aria-hidden="true" />
            {t("home.offer.eyebrow")}
          </p>
          <h2 id="offer-title">{t("home.offer.title")}</h2>
          <p>{t("home.offer.text")}</p>
          {/* marketing copy: keep it in step with the box's real price in the dashboard */}
          <p className="offer-price num">
            <strong>{t("home.offer.price")}</strong>
            <s>{t("home.offer.oldPrice")}</s>
          </p>
          <Link to={`/search?q=${encodeURIComponent(t("home.offer.searchTerm"))}`} className="btn btn-turq btn-lg">
            {t("home.offer.cta")}
            <Icon name="arrow" size={18} className="flip-ltr" />
          </Link>
        </div>
        <CoffeeBean className="offer-bean offer-bean-1" />
        <CoffeeBean className="offer-bean offer-bean-2" />
      </Reveal>
    </section>
  );
}

// "From the bean to your cup": a photo on one side, four steps on the other.
// The line beside the steps fills while the section scrolls by (CSS scroll-driven animation).
function StorySection() {
  const { t } = useI18n();
  return (
    <section className="story" id="story" aria-labelledby="story-title">
      <div className="container story-inner">
        <Reveal className="story-art">
          <img src="/images/hero-roastery.jpg" alt={t("home.story.photoAlt")} loading="lazy" />
          <blockquote className="story-quote">
            <p>{t("home.story.quote")}</p>
            <footer>{t("home.story.quoteBy")}</footer>
          </blockquote>
        </Reveal>

        <div className="story-text">
          <SectionHead id="story-title" eyebrow={t("home.story.eyebrow")} title={t("home.story.title")} />
          <p className="story-lead">{t("home.story.text")}</p>
          <ol className="story-steps">
            {STEPS.map(({ key, icon }, index) => (
              <Reveal as="li" key={key} delay={index * 110}>
                <span className="story-step-icon">
                  <Icon name={icon} size={22} />
                </span>
                <div>
                  <h3>{t(`home.story.steps.${key}.title`)}</h3>
                  <p>{t(`home.story.steps.${key}.text`)}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

// Photos from the shop, in a mosaic
function GallerySection() {
  const { t } = useI18n();
  return (
    <section className="container section gallery-section" aria-labelledby="gallery-title">
      <SectionHead id="gallery-title" eyebrow={t("home.gallery.eyebrow")} title={t("home.gallery.title")} />
      <ul className="mosaic">
        {GALLERY.map((name, index) => (
          <Reveal as="li" key={name} delay={index * 70}>
            <img src={`/images/${name}.jpg`} alt={t(`home.gallery.alt.${index}`)} loading="lazy" />
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
