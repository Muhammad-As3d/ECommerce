import { useState } from "react";
import { Link } from "react-router";
import { usePurchase } from "../hooks/usePurchase";
import { formatNumber, formatPrice } from "../utils/format";
import { CupMark } from "./Logo";
import Icon from "./Icon";
import { defaultVariant, LOW_STOCK } from "../utils/variants";
import { useI18n } from "../i18n";

// Photo (the second photo slides in on hover), category, name, price,
// then [choose options] + a round cart button that adds the default choice in one click.
// A product with one choice only gets a plain "add to cart" button instead.
export default function ProductCard({ product }) {
  const { t } = useI18n();
  const [failed, setFailed] = useState([]);

  // "/Images/xyz.jpg" — Vite proxies /Images to the API
  const [image, hoverImage] = (product.imageURLs ?? []).filter((url) => !failed.includes(url));
  const markFailed = (url) => setFailed((list) => [...list, url]);

  const variant = defaultVariant(product.variants);
  const buy = usePurchase(product, variant);
  const hasChoices = product.variants.length > 1;
  const prices = product.variants.map((v) => v.price);
  const minPrice = Math.min(...prices);
  const url = `/product/${product.id}`;

  return (
    <article className="product-card">
      <div className="product-media">
        {/* the name below is the real link; this one is only a bigger target for the mouse */}
        <Link to={url} className="product-media-link" tabIndex={-1} aria-hidden="true">
          {image ? (
            <>
              <img src={image} alt="" loading="lazy" onError={() => markFailed(image)} />
              {hoverImage && <img className="product-media-hover" src={hoverImage} alt="" loading="lazy" onError={() => markFailed(hoverImage)} />}
            </>
          ) : (
            <CupMark className="product-placeholder" />
          )}
        </Link>
        {buy.isOutOfStock ? (
          <span className="badge badge-out">{t("product.outOfStock")}</span>
        ) : (
          buy.stock <= LOW_STOCK && (
            <span className="badge badge-low">{t("product.lastPieces", { count: formatNumber(buy.stock) })}</span>
          )
        )}
      </div>

      <div className="product-body">
        {product.categoryName && <p className="product-cat">{product.categoryName}</p>}
        <h3 className="product-name">
          <Link to={url}>{product.name}</Link>
        </h3>
        {variant && (
          <p className="product-price num">
            {prices.some((p) => p !== minPrice) && <small>{t("product.from")}</small>}
            {formatPrice(minPrice)}
          </p>
        )}
        {buy.alreadyInCart > 0 && (
          <p className="product-in-cart">{t("product.inCart", { count: formatNumber(buy.alreadyInCart) })}</p>
        )}
      </div>

      <div className="product-actions">
        {hasChoices ? (
          <>
            <Link to={url} className="btn btn-outline btn-sm">
              {t("product.chooseOptions")}
            </Link>
            <button
              type="button"
              className="circle-btn is-filled"
              disabled={buy.isDisabled}
              onClick={buy.add}
              aria-label={t("product.quickAdd", { name: product.name })}
              title={buy.label}
            >
              <Icon name="cart" size={18} />
            </button>
          </>
        ) : (
          <button type="button" className="btn btn-primary btn-sm" disabled={buy.isDisabled} onClick={buy.add}>
            <Icon name="cart" size={18} />
            {buy.label}
          </button>
        )}
      </div>
    </article>
  );
}
