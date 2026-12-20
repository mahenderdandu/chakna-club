import { Link } from 'react-router-dom';
import { findProduct } from '../data/products';
import { formatINR } from '../lib/format';
import { FREE_DELIVERY_FROM } from '../lib/pricing';
import { useBag, useTotals } from '../store/bagStore';
import ProductArt from '../components/ProductArt';
import QtyStepper from '../components/QtyStepper';
import PriceBreakdown from '../components/PriceBreakdown';
import EmptyState from '../components/EmptyState';

export default function BagPage() {
  const { items, couponNotice, setQty, remove, changeVariant, removeCoupon, clearNotice } = useBag();
  const { totals, coupon } = useTotals();

  if (items.length === 0) {
    return (
      <main className="page" id="main">
        <EmptyState emoji="🫙" title="Your bag is emptier than a Monday tiffin">
          <p>No chakna, no chai, no joy. Let's fix that.</p>
          <Link to="/" className="btn btn-primary">Continue shopping</Link>
        </EmptyState>
      </main>
    );
  }

  const deliveryProgress = Math.min(100, ((FREE_DELIVERY_FROM - totals.amountForFreeDelivery) / FREE_DELIVERY_FROM) * 100);

  return (
    <main className="page" id="main">
      <Link to="/" className="back-link">← Keep shopping</Link>
      <h1 className="page-title">Your bag</h1>

      <div className="split">
        <div className="stack">
          <div role="status">
            {couponNotice && (
              <p className="notice notice-warn">
                {couponNotice}
                <button className="link-btn" onClick={clearNotice}>Dismiss</button>
              </p>
            )}
          </div>

          <div className={`notice ${totals.amountForFreeDelivery > 0 ? 'notice-info' : 'notice-good'}`} style={{ display: 'block' }}>
            {totals.amountForFreeDelivery > 0
              ? `Add ${formatINR(totals.amountForFreeDelivery)} more for free delivery`
              : 'Yay! Delivery is free on this order 🚚'}
            <div className="progress" aria-hidden="true">
              <span style={{ width: `${deliveryProgress}%` }} />
            </div>
          </div>

          <ul className="panel bag-list" aria-label="Items in your bag">
            {items.map((item) => {
              const product = findProduct(item.productId);
              if (!product) return null;
              return (
                <li key={`${item.productId}-${item.variant}`} className="bag-item">
                  <ProductArt product={product} size="small" />
                  <div className="bag-item-main">
                    <div className="bag-item-top">
                      <div>
                        <p className="brand">{product.brand}</p>
                        <h2 className="product-name">{product.name}</h2>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p className="price">{formatINR(product.price * item.qty)}</p>
                        {product.mrp > product.price && <s className="mrp">{formatINR(product.mrp * item.qty)}</s>}
                      </div>
                    </div>
                    <div className="bag-item-controls">
                      <label>
                        <span className="sr-only">Variant of {product.name}</span>
                        <select value={item.variant} onChange={(e) => changeVariant(product.id, item.variant, e.target.value)}>
                          {product.variants.map((v) => (
                            <option key={v} value={v}>{v}</option>
                          ))}
                        </select>
                      </label>
                      <QtyStepper qty={item.qty} label={product.name} onChange={(q) => setQty(product.id, item.variant, q)} />
                      <button className="link-btn remove-btn" onClick={() => remove(product.id, item.variant)} aria-label={`Remove ${product.name}, ${item.variant}`}>
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <aside className="side stack">
          <section className="panel" aria-labelledby="coupon-heading">
            <h2 id="coupon-heading">Coupons</h2>
            {coupon ? (
              <div className="coupon-row">
                <div>
                  <span className="coupon-code">{coupon.code}</span>
                  <p className="ticket-save" style={{ marginTop: 6 }}>You save {formatINR(totals.couponDiscount)}</p>
                </div>
                <button className="link-btn" onClick={removeCoupon}>Remove</button>
              </div>
            ) : (
              <Link to="/coupons" className="btn btn-ghost btn-block">🎟️ Apply a coupon</Link>
            )}
            {coupon && <Link to="/coupons" className="link-btn" style={{ display: 'inline-flex', alignItems: 'center' }}>See all coupons</Link>}
          </section>

          <section className="panel" aria-labelledby="price-heading">
            <h2 id="price-heading">Price details</h2>
            <PriceBreakdown totals={totals} coupon={coupon} />
            <Link to="/checkout" className="btn btn-primary btn-block" style={{ marginTop: 16 }}>
              Checkout · {formatINR(totals.payable)}
            </Link>
          </section>
        </aside>
      </div>
    </main>
  );
}
