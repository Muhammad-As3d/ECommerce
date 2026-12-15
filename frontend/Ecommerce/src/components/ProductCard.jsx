import { useState } from "react";
import { useCart } from "../cart/CartContext";
import { formatNumber, formatPrice } from "../utils/format";
import BeanMark from "./BeanMark";
import QuantityStepper from "./QuantityStepper";
import { useI18n } from "../i18n";

const LOW_STOCK = 5;

export default function ProductCard({ product }) {
  const { items, addToCart, busyId } = useCart();
  const { t } = useI18n();
  const [quantity, setQuantity] = useState(1);
  const [imageFailed, setImageFailed] = useState(false);

  const image = product.imageURLs?.[0]; // "/Images/xyz.jpg" — Vite proxies /Images to the API
  const inCart = items.find((item) => item.productId === product.id);
  const alreadyInCart = inCart?.quantity ?? 0;
  const canStillAdd = Math.max(product.stock - alreadyInCart, 0);
  const isOutOfStock = product.stock <= 0;
  const isBusy = busyId === product.id;

  async function handleAdd() {
    const added = await addToCart(product, quantity);
    if (added) setQuantity(1);
  }

  return (
    <article className="product-card">
      <div className="product-media">
        {image && !imageFailed ? (
          <img src={image} alt={product.name} loading="lazy" onError={() => setImageFailed(true)} />
        ) : (
          <BeanMark className="product-placeholder" />
        )}
        {isOutOfStock ? (
          <span className="badge badge-out">{t("product.outOfStock")}</span>
        ) : (
          product.stock <= LOW_STOCK && <span className="badge badge-low">{t("product.lastPieces", { count: formatNumber(product.stock) })}</span>
        )}
      </div>

      <div className="product-body">
        <h3 className="product-name">{product.name}</h3>
        {product.description && <p className="product-desc">{product.description}</p>}
        <p className="product-price num">{formatPrice(product.price)}</p>
        {alreadyInCart > 0 && <p className="product-in-cart">{t("product.inCart", { count: formatNumber(alreadyInCart) })}</p>}
      </div>

      <div className="product-actions">
        <QuantityStepper
          value={quantity}
          onChange={setQuantity}
          max={Math.max(canStillAdd, 1)}
          disabled={isOutOfStock || canStillAdd === 0 || isBusy}
          label={t("product.quantityOf", { name: product.name })}
        />
        <button
          type="button"
          className="btn btn-primary"
          disabled={isOutOfStock || canStillAdd === 0 || isBusy}
          onClick={handleAdd}
        >
          {isOutOfStock
            ? t("product.outOfStock")
            : canStillAdd === 0
              ? t("product.allInCart")
              : isBusy
                ? t("product.adding")
                : t("product.addToCart")}
        </button>
      </div>
    </article>
  );
}
