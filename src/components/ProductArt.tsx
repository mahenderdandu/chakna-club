import type { Product } from '../types';

// Illustrated product "photo": an emoji sticker on the product's colour.
// No external images, so nothing can fail to load.
export default function ProductArt({ product, size = 'large' }: { product: Product; size?: 'large' | 'small' }) {
  return (
    <div className={`product-art product-art--${size}`} style={{ background: product.color }} aria-hidden="true">
      <span className="product-art-emoji">{product.emoji}</span>
    </div>
  );
}
