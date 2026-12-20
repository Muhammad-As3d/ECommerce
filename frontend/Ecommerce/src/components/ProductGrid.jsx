import ProductCard from "./ProductCard";

// className "product-grid is-shelf": on phones the row scrolls sideways instead of wrapping
export default function ProductGrid({ products, className = "product-grid" }) {
  return (
    <ul className={className}>
      {products.map((product, index) => (
        // --i drives the stagger delay in CSS (each card enters a bit after the previous one)
        <li key={product.id} style={{ "--i": index }}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
