import ProductCard from "./ProductCard";

export default function ProductGrid({ products }) {
  return (
    <ul className="product-grid">
      {products.map((product, index) => (
        // --i drives the stagger delay in CSS (each card enters a bit after the previous one)
        <li key={product.id} style={{ "--i": index }}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
