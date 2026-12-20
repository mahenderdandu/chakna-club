import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import type { Order } from '../types';
import { findProduct } from '../data/products';
import { formatINR } from '../lib/format';
import { useBag, useTotals } from '../store/bagStore';
import { useCheckout } from '../store/checkoutStore';
import AddressSection from '../components/AddressSection';
import PaymentSection, { initialPayment, isPaymentValid, paymentLabel, type PaymentState } from '../components/PaymentSection';
import PriceBreakdown from '../components/PriceBreakdown';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, clear } = useBag();
  const { totals, coupon } = useTotals();
  const { addresses, selectedAddressId, saveOrder } = useCheckout();
  const [payment, setPayment] = useState<PaymentState>(initialPayment);
  const [status, setStatus] = useState<'idle' | 'processing' | 'failed' | 'done'>('idle');

  // Nothing to pay for. ('done' means we just emptied the bag ourselves and are leaving for /success.)
  if (items.length === 0 && status !== 'done') return <Navigate to="/bag" replace />;

  const canPay = isPaymentValid(payment, totals.payable) && status !== 'processing' && status !== 'done';

  function pay() {
    if (!canPay) return; // blocks double taps: the second tap sees status 'processing'
    setStatus('processing');

    // Mock payment gateway: wait a moment, then succeed (or fail for fail@upi).
    setTimeout(() => {
      if (payment.method === 'upi' && payment.upiApp === 'id' && payment.upiId.trim().toLowerCase() === 'fail@upi') {
        setStatus('failed');
        return;
      }
      const placedAt = new Date();
      const deliveryBy = new Date(placedAt);
      deliveryBy.setDate(deliveryBy.getDate() + 3);
      const order: Order = {
        id: `CC-${placedAt.getTime().toString(36).toUpperCase()}`,
        placedAt: placedAt.toISOString(),
        items: items.map((i) => {
          const product = findProduct(i.productId)!;
          return { name: product.name, variant: i.variant, qty: i.qty, lineTotal: product.price * i.qty };
        }),
        amount: totals.payable,
        methodLabel: paymentLabel(payment),
        address: addresses.find((a) => a.id === selectedAddressId) ?? addresses[0],
        deliveryBy: deliveryBy.toISOString(),
      };
      setStatus('done');
      saveOrder(order); // stored, so a refresh on the success page still works
      clear(); // empty the bag now, so going back can't pay for the same order twice
      navigate('/success', { replace: true });
    }, 1800);
  }

  const payLabel = status === 'processing' ? 'Processing…' : `Pay ${formatINR(totals.payable)}`;
  const payButton = (
    <button className="btn btn-primary btn-block" disabled={!canPay} onClick={pay} aria-busy={status === 'processing'}>
      {status === 'processing' && <span className="spinner" aria-hidden="true" />}
      {payLabel}
    </button>
  );

  return (
    <main className="page" id="main">
      <Link to="/bag" className="back-link">← Back to bag</Link>
      <h1 className="page-title">Checkout</h1>

      <div className="split">
        <div className="stack">
          <AddressSection />
          <div role="alert">
            {status === 'failed' && (
              <p className="notice notice-warn">
                Payment failed. Your bank said no, but no money was taken. Try again or pick another method.
              </p>
            )}
          </div>
          <PaymentSection
            value={payment}
            onChange={(p) => { setPayment(p); if (status === 'failed') setStatus('idle'); }}
            payable={totals.payable}
            disabled={status === 'processing'}
          />
        </div>

        <aside className="side panel" aria-labelledby="summary-heading">
          <h2 id="summary-heading">Order summary</h2>
          <ul className="receipt" style={{ listStyle: 'none', padding: 0, margin: '0 0 14px', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {items.map((i) => {
              const product = findProduct(i.productId)!;
              return (
                <li key={`${i.productId}-${i.variant}`} style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                  <span>{product.name} <small>({i.variant}) × {i.qty}</small></span>
                  <span className="mono">{formatINR(product.price * i.qty)}</span>
                </li>
              );
            })}
          </ul>
          <PriceBreakdown totals={totals} coupon={coupon} />
          <div className="desktop-only" style={{ marginTop: 16, flexDirection: 'column', gap: 10 }}>
            {payButton}
            <p className="secure-note">🔒 Mock payment. No real money moves.</p>
          </div>
        </aside>
      </div>

      {/* Mobile only: the amount and Pay button stay pinned to the bottom of the screen */}
      <div className="pay-bar">
        <div className="pay-bar-amount">
          <small>To pay</small>
          <strong>{formatINR(totals.payable)}</strong>
        </div>
        {payButton}
      </div>
    </main>
  );
}
