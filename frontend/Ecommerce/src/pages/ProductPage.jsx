// /product/:productId            → the first variant that is in stock
// /product/:productId?variant=…  → that exact choice, so a shared link or a cart line opens what the customer picked
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { getProduct, getProducts } from "../api/catalogApi";
import { useCart } from "../cart/CartContext";
import { useApi } from "../hooks/useApi";
import { usePurchase } from "../hooks/usePurchase";
import Icon from "../components/Icon";
import ProductGallery from "../components/ProductGallery";
import ProductGrid from "../components/ProductGrid";
import QuantityStepper from "../components/QuantityStepper";
import { ErrorMessage, Loading } from "../components/StateMessage";
import VariantPicker from "../components/VariantPicker";
import Reveal from "../components/Reveal";
import { formatNumber, formatPrice } from "../utils/format";
import { defaultVariant, filledAttributes, LOW_STOCK, optionLabel, variantLabel } from "../utils/variants";
import { useI18n } from "../i18n";

// Facts about every order; the texts are shared with the home page (home.perks.<icon>.title / .text)
const PERKS = ["truck", "cash", "card", "route"];
const SHIPPING_FEE = 50; // ShippingFee in OrderCheckoutCommandHandler
// The small promises under the title
const TRUST = ["shield", "truck", "bean"];

export default function ProductPage() {
  const { productId } = useParams();
  const { data: product, error, isLoading, reload } = useApi(() => getProduct(productId), [productId]);
  const { t } = useI18n();

  if (isLoading) return <Loading text={t("product.loading")} />;

  if (error) {
    const isMissing = error.status === 404; // deleted, or hidden by the admin
    return (
      <div className="container page">
        <ErrorMessage error={isMissing ? { message: t("product.notFound") } : error} onRetry={isMissing ? undefined : reload} />
        <div className="center-row">
          <Link to="/" className="btn btn-primary">
            {t("common.backToShop")}
          </Link>
        </div>
      </div>
    );
  }

  return <ProductDetails product={product} />;
}

function ProductDetails({ product }) {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { showNotice } = useCart();
  const { t } = useI18n();

  const variant = product.variants.find((v) => v.id === params.get("variant")) ?? defaultVariant(product.variants);
  const buy = usePurchase(product, variant);

  const actionsRef = useRef(null);
  const actionsVisible = useIsVisible(actionsRef);

  // browser tab: "بن برازيلي | بن ربيع"
  useEffect(() => {
    document.title = `${product.name} | ${t("meta.title")}`;
    return () => {
      document.title = t("meta.title");
    };
  }, [product.name, t]);

  function handleVariant(next) {
    // replace: pressing Back leaves the page instead of undoing every choice
    setParams({ variant: next.id }, { replace: true });
    buy.setQuantity(1);
  }

  // Already in the cart → go and pay for it; adding again would double the quantity.
  async function buyNow() {
    if (buy.alreadyInCart > 0 || (await buy.add())) navigate("/checkout");
  }

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, url }); // the phone's own share sheet
      } else {
        await navigator.clipboard.writeText(url);
        showNotice("success", t("product.linkCopied"));
      }
    } catch (err) {
      if (err.name !== "AbortError") showNotice("error", t("product.shareFailed")); // AbortError = they closed the sheet
    }
  }

  return (
    <div className="container page product-page">
      <nav className="breadcrumb" aria-label={t("product.breadcrumb")}>
        <ol>
          <li>
            <Link to="/">{t("header.home")}</Link>
          </li>
          <li>
            <Link to={`/category/${product.categoryId}`}>{product.categoryName}</Link>
          </li>
          <li aria-current="page">{product.name}</li>
        </ol>
      </nav>

      <div className="product-layout">
        <ProductGallery images={product.imageURLs ?? []} name={product.name} />

        <section className="product-info">
          <Link to={`/category/${product.categoryId}`} className="product-eyebrow">
            {product.categoryName}
          </Link>
          <h1>{product.name}</h1>
          {product.description && <p className="product-summary">{product.description}</p>}

          <ul className="product-trust">
            {TRUST.map((icon) => (
              <li key={icon}>
                <Icon name={icon} size={16} />
                {t(`product.trust.${icon}`)}
              </li>
            ))}
          </ul>

          {variant && (
            <>
              <VariantPicker variants={product.variants} selected={variant} onChange={handleVariant} showLabels />

              <p className="product-info-price num" aria-live="polite">
                {formatPrice(variant.price)}
                {buy.isOutOfStock ? (
                  <span className="stock-note is-out">{t("product.outOfStock")}</span>
                ) : buy.stock <= LOW_STOCK ? (
                  <span className="stock-note">{t("product.lastPieces", { count: formatNumber(buy.stock) })}</span>
                ) : (
                  <span className="stock-note is-in">{t("product.inStock")}</span>
                )}
              </p>

              <div className="product-quantity">
                <span className="variant-row-label">{t("product.quantity")}</span>
                <QuantityStepper
                  value={buy.quantity}
                  onChange={buy.setQuantity}
                  max={buy.maxQuantity}
                  disabled={buy.isDisabled}
                  label={t("product.quantityOf", { name: product.name })}
                />
                <p className="num">
                  {t("product.subtotal")} <strong>{formatPrice(variant.price * buy.quantity)}</strong>
                </p>
              </div>
              {buy.alreadyInCart > 0 && (
                <p className="product-in-cart">
                  {t("product.inCart", { count: formatNumber(buy.alreadyInCart) })}{" "}
                  <Link to="/cart">{t("product.viewCart")}</Link>
                </p>
              )}

              <div className="product-buttons" ref={actionsRef}>
                <button type="button" className="btn btn-primary btn-lg" disabled={buy.isDisabled} onClick={buy.add}>
                  <Icon name="cart" size={20} />
                  {buy.label}
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-lg btn-buy-now"
                  disabled={buy.isOutOfStock || buy.isBusy}
                  onClick={buyNow}
                >
                  {t("product.buyNow")}
                </button>
                <button type="button" className="circle-btn" onClick={share} aria-label={t("product.share")} title={t("product.share")}>
                  <Icon name="share" size={18} />
                </button>
              </div>
            </>
          )}
        </section>
      </div>

      <div className="product-more">
        {variant && (
          <Reveal as="section" className="product-specs" aria-labelledby="specs-title">
            <h2 id="specs-title">{t("product.specs")}</h2>
            <dl>
              {filledAttributes(variant).map(({ attribute, value }) => (
                <div key={attribute}>
                  <dt>{t(`variant.${attribute}.label`)}</dt>
                  <dd>{optionLabel(attribute, value)}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        )}

        <Reveal as="section" className="product-delivery" delay={100} aria-labelledby="delivery-title">
          <h2 id="delivery-title">{t("product.deliveryTitle")}</h2>
          <ul>
            {PERKS.map((perk) => (
              <li key={perk}>
                <span className="perk-icon">
                  <Icon name={perk} size={20} />
                </span>
                <span>
                  <strong>{t(`home.perks.${perk}.title`)}</strong>
                  <small>{t(`home.perks.${perk}.text`, { fee: formatPrice(SHIPPING_FEE) })}</small>
                </span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>

      <RelatedProducts product={product} />

      {variant && !actionsVisible && <BuyBar product={product} variant={variant} buy={buy} />}
    </div>
  );
}

// Fixed bar at the bottom while the main button is off the screen
function BuyBar({ product, variant, buy }) {
  const { t } = useI18n();
  const image = product.imageURLs?.[0];

  return (
    <div className="buy-bar" role="region" aria-label={t("product.buyBar")}>
      <div className="container buy-bar-inner">
        {image && <img src={image} alt="" onError={(e) => (e.currentTarget.hidden = true)} />}
        <div className="buy-bar-text">
          <p className="buy-bar-name">{product.name}</p>
          <p className="buy-bar-variant">{variantLabel(variant)}</p>
        </div>
        <p className="buy-bar-price num">{formatPrice(variant.price * buy.quantity)}</p>
        <QuantityStepper
          value={buy.quantity}
          onChange={buy.setQuantity}
          max={buy.maxQuantity}
          disabled={buy.isDisabled}
          label={t("product.quantityOf", { name: product.name })}
        />
        <button type="button" className="btn btn-primary" disabled={buy.isDisabled} onClick={buy.add}>
          {buy.label}
        </button>
      </div>
    </div>
  );
}

// Up to 4 other products of the same category. Optional content: if it fails, the page just goes without it.
function RelatedProducts({ product }) {
  const { data } = useApi(() => getProducts({ categoryId: product.categoryId, pageSize: 5 }), [product.categoryId]);
  const { t } = useI18n();

  const related = (data?.items ?? []).filter((p) => p.id !== product.id).slice(0, 4);
  if (related.length === 0) return null;

  return (
    <section className="section related" aria-labelledby="related-title">
      <div className="section-head is-centered">
        <div>
          <p className="eyebrow">
            <span aria-hidden="true" />
            {t("product.relatedEyebrow")}
          </p>
          <h2 id="related-title" className="section-title">
            {t("product.related")}
          </h2>
        </div>
      </div>
      <ProductGrid products={related} />
    </section>
  );
}

// true until the browser tells us the element left the screen
function useIsVisible(ref) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);

  return isVisible;
}
