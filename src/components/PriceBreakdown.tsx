import type { Coupon } from '../types';
import type { Totals } from '../lib/pricing';
import { formatINR } from '../lib/format';

// Used on the bag and on checkout, fed by the same computeTotals(), so the numbers always match.
export default function PriceBreakdown({ totals, coupon }: { totals: Totals; coupon: Coupon | null }) {
  return (
    <>
      <dl className="breakdown">
        <div>
          <dt>Total MRP ({totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'})</dt>
          <dd>{formatINR(totals.totalMRP)}</dd>
        </div>
        <div>
          <dt>Discount on MRP</dt>
          <dd className="minus">−{formatINR(totals.productDiscount)}</dd>
        </div>
        <div>
          <dt>Coupon {coupon && totals.couponDiscount > 0 ? `(${coupon.code})` : ''}</dt>
          <dd className="minus">−{formatINR(totals.couponDiscount)}</dd>
        </div>
        <div>
          <dt>Delivery</dt>
          <dd>{totals.delivery === 0 ? 'FREE' : formatINR(totals.delivery)}</dd>
        </div>
        <div className="total">
          <dt>Amount payable</dt>
          <dd>{formatINR(totals.payable)}</dd>
        </div>
      </dl>
      {totals.savings > 0 && <p className="savings">You're saving {formatINR(totals.savings)} on this order 🎉</p>}
    </>
  );
}
