import { useState } from "react";
import { useCart } from "../cart/CartContext";
import { formatNumber, formatPrice } from "../utils/format";
import BeanMark from "./BeanMark";
import QuantityStepper from "./QuantityStepper";

const LOW_STOCK = 5;

export default function ProductCard({ product }) {
  const { items, addToCart, busyId } = useCart();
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
          <span className="badge badge-out">خلصان</span>
        ) : (
          product.stock <= LOW_STOCK && <span className="badge badge-low">آخر {formatNumber(product.stock)} قطع</span>
        )}
      </div>

      <div className="product-body">
        <h3 className="product-name">{product.name}</h3>
        {product.description && <p className="product-desc">{product.description}</p>}
        <p className="product-price">{formatPrice(product.price)}</p>
        {alreadyInCart > 0 && <p className="product-in-cart">في سلتك: {formatNumber(alreadyInCart)}</p>}
      </div>

      <div className="product-actions">
        <QuantityStepper
          value={quantity}
          onChange={setQuantity}
          max={Math.max(canStillAdd, 1)}
          disabled={isOutOfStock || canStillAdd === 0 || isBusy}
          label={`كمية ${product.name}`}
        />
        <button
          type="button"
          className="btn btn-primary"
          disabled={isOutOfStock || canStillAdd === 0 || isBusy}
          onClick={handleAdd}
        >
          {isOutOfStock ? "خلصان" : canStillAdd === 0 ? "كل الكمية في سلتك" : isBusy ? "بنضيف…" : "أضف للسلة"}
        </button>
      </div>
    </article>
  );
}
