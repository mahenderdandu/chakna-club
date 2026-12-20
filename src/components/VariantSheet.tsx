import { useEffect, useRef, useState } from 'react';
import type { Product } from '../types';
import { formatINR } from '../lib/format';
import ProductArt from './ProductArt';

interface Props {
  product: Product | null; // the sheet is open when a product is set
  onClose: () => void;
  onConfirm: (product: Product, variant: string) => void;
}

// Uses the native <dialog>: it traps focus, closes on Escape and returns focus for us.
export default function VariantSheet({ product, onClose, onConfirm }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [variant, setVariant] = useState('');

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (product) {
      setVariant(product.variants[0]);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [product]);

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby="sheet-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()} // click on the backdrop closes it
    >
      {product && (
        <form
          method="dialog"
          className="sheet-inner"
          onSubmit={(e) => {
            e.preventDefault();
            onConfirm(product, variant);
          }}
        >
          <div className="sheet-head">
            <ProductArt product={product} size="small" />
            <div>
              <p className="brand">{product.brand}</p>
              <h2 id="sheet-title" className="product-name">{product.name}</h2>
              <p className="price">{formatINR(product.price)}</p>
            </div>
          </div>
          <fieldset className="variant-options">
            <legend>Pick one</legend>
            {product.variants.map((v) => (
              <label key={v} className="chip">
                <input type="radio" name="variant" value={v} checked={variant === v} onChange={() => setVariant(v)} />
                <span>{v}</span>
              </label>
            ))}
          </fieldset>
          <div className="sheet-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Add {variant} to bag
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
