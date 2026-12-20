import { Link, Navigate } from 'react-router-dom';
import { formatDate, formatDateTime, formatINR } from '../lib/format';
import { useBag } from '../store/bagStore';
import { useCheckout } from '../store/checkoutStore';

export default function SuccessPage() {
  const order = useCheckout((s) => s.lastOrder);
  const clear = useBag((s) => s.clear);

  if (!order) return <Navigate to="/" replace />;

  return (
    <main className="page" id="main">
      <div className="success">
        <svg className="check" width="120" height="120" viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="45" />
          <path d="M30 52 L44 66 L71 37" />
        </svg>
        <div>
          <h1 className="page-title" style={{ marginBottom: 8 }}>Order placed!</h1>
          <p>Your chakna is being packed. Put the kettle on, it arrives by {formatDate(order.deliveryBy)}.</p>
        </div>

        <section className="panel receipt" aria-labelledby="receipt-heading">
          <h2 id="receipt-heading">Receipt</h2>
          <dl>
            <dt>Order ID</dt>
            <dd className="mono">{order.id}</dd>
            <dt>Amount paid</dt>
            <dd className="mono">{formatINR(order.amount)}</dd>
            <dt>Payment</dt>
            <dd>{order.methodLabel}</dd>
            <dt>Placed on</dt>
            <dd>{formatDateTime(order.placedAt)}</dd>
            <dt>Arriving by</dt>
            <dd>{formatDate(order.deliveryBy)}</dd>
            <dt>Deliver to</dt>
            <dd>{order.address.line}, {order.address.city} {order.address.pincode}</dd>
          </dl>
          <h3 style={{ margin: '18px 0 8px' }}>Items</h3>
          <ul>
            {order.items.map((item) => (
              <li key={`${item.name}-${item.variant}`}>
                <span>{item.name} <small>({item.variant}) × {item.qty}</small></span>
                <span className="mono">{formatINR(item.lineTotal)}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* The bag is already emptied when the order is placed; clearing again keeps this button honest. */}
        <Link to="/" className="btn btn-primary" onClick={clear}>Continue shopping</Link>
      </div>
    </main>
  );
}
