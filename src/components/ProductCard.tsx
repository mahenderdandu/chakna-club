import type { Product } from '../types';
import { discountPercent, formatINR } from '../lib/format';
import ProductArt from './ProductArt';

export default function ProductCard({ product, onAdd }: { product: Product; onAdd: (p: Product) => void }) {
  const off = discountPercent(product.price, product.mrp);

  return (
    <article className="card">
      <ProductArt product={product} />
      {off > 0 && <span className="badge-off">{off}% off</span>}
      <div className="card-body">
        <p className="brand">{product.brand}</p>
        <h2 className="product-name">{product.name}</h2>
        <p className="price-row">
          <span className="price">{formatINR(product.price)}</span>
          {off > 0 && (
            <>
              <s className="mrp" aria-label={`MRP ${formatINR(product.mrp)}`}>{formatINR(product.mrp)}</s>
              <span className="off">({off}% off)</span>
            </>
          )}
        </p>
        <button className="btn btn-primary btn-block" onClick={() => onAdd(product)}>
          Add to bag
        </button>
      </div>
    </article>
  );
}
