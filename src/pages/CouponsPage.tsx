import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Coupon } from '../types';
import { coupons, findCoupon } from '../data/coupons';
import { formatDate, formatINR } from '../lib/format';
import { couponProblem, couponValue } from '../lib/pricing';
import { useBag, useTotals } from '../store/bagStore';

function stubText(c: Coupon) {
  return c.type === 'flat' ? `₹${c.amount} OFF` : `${c.percent}% OFF`;
}

export default function CouponsPage() {
  const navigate = useNavigate();
  const applyCoupon = useBag((s) => s.applyCoupon);
  const { totals, coupon: applied } = useTotals();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const now = new Date();
  const subtotal = totals.subtotal;

  const available = coupons.filter((c) => couponProblem(c, subtotal, now) === null);
  const unavailable = coupons.filter((c) => couponProblem(c, subtotal, now) !== null);
  // The "best offer" is the available coupon that saves the most right now.
  const best = available.reduce<Coupon | null>(
    (top, c) => (top === null || couponValue(c, subtotal) > couponValue(top, subtotal) ? c : top),
    null,
  );

  function apply(c: Coupon) {
    applyCoupon(c.code); // replaces any coupon already applied: one at a time
    navigate('/bag');
  }

  function handleManual(e: React.FormEvent) {
    e.preventDefault();
    if (code.trim() === '') return setError('Type a code first.');
    const c = findCoupon(code);
    if (!c) return setError(`Hmm, "${code.trim().toUpperCase()}" isn't one of ours. Check the spelling?`);
    const problem = couponProblem(c, subtotal, now);
    if (problem) return setError(`${c.code} can't be applied. ${problem}.`);
    apply(c);
  }

  function renderTicket(c: Coupon, problem: string | null) {
    const isBest = best?.code === c.code;
    const isApplied = applied?.code === c.code;
    return (
      <li key={c.code}>
        <article className={`ticket ${problem ? 'ticket--off' : ''} ${isBest ? 'ticket--best' : ''}`}>
          {isBest && <span className="best-badge">Best offer</span>}
          <div className="ticket-stub" aria-hidden="true">{stubText(c)}</div>
          <div className="ticket-body">
            <span className="coupon-code" style={{ alignSelf: 'flex-start' }}>{c.code}</span>
            <h3>{c.title}</h3>
            <p>{c.description}</p>
            <p className="ticket-meta">
              Min order {formatINR(c.minOrder)} · Valid till {formatDate(c.expiresOn)}
            </p>
            {problem ? (
              <p className="ticket-reason">{problem}</p>
            ) : (
              <div className="ticket-actions">
                <span className="ticket-save">Saves {formatINR(couponValue(c, subtotal))}</span>
                <button className="btn btn-primary" style={{ marginLeft: 'auto' }} disabled={isApplied} onClick={() => apply(c)}>
                  {isApplied ? 'Applied' : 'Apply'}
                </button>
              </div>
            )}
          </div>
        </article>
      </li>
    );
  }

  return (
    <main className="page" id="main">
      <Link to="/bag" className="back-link">← Back to bag</Link>
      <h1 className="page-title">Coupons</h1>
      <p style={{ marginBottom: 16 }}>
        Your bag: <strong className="mono">{formatINR(subtotal)}</strong>. One coupon per order.
      </p>

      <form className="panel manual-coupon" onSubmit={handleManual} noValidate>
        <label className="field">
          <span className="field-label">Have a code?</span>
          <input
            value={code}
            onChange={(e) => { setCode(e.target.value); setError(''); }}
            placeholder="e.g. CHAI100"
            aria-invalid={error !== ''}
            aria-describedby="coupon-error"
            autoComplete="off"
          />
          <span id="coupon-error" className="field-error" role="alert">{error}</span>
        </label>
        <button className="btn btn-primary" style={{ marginTop: 28 }}>Apply</button>
      </form>

      <h2 className="section-label" style={{ marginTop: 24 }}>Available ({available.length})</h2>
      {available.length === 0 ? (
        <p>Nothing unlocked yet. Add a little more to your bag and the deals below open up.</p>
      ) : (
        <ul className="coupon-list">{available.map((c) => renderTicket(c, null))}</ul>
      )}

      <h2 className="section-label" style={{ marginTop: 28 }}>Unavailable ({unavailable.length})</h2>
      <ul className="coupon-list">{unavailable.map((c) => renderTicket(c, couponProblem(c, subtotal, now)))}</ul>
    </main>
  );
}
