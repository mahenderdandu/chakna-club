import { describe, expect, it } from 'vitest';
import { computeTotals, couponProblem, couponValue } from './pricing';
import type { Coupon, Product } from '../types';

const now = new Date('2026-12-20T10:00:00');

const products: Product[] = [
  { id: 'a', brand: 'B', name: 'A', category: 'Chai', price: 300, mrp: 400, variants: ['x'], emoji: '', color: '' },
  { id: 'b', brand: 'B', name: 'B', category: 'Chai', price: 1000, mrp: 1000, variants: ['x'], emoji: '', color: '' },
];

const flat100: Coupon = { code: 'F', title: '', description: '', type: 'flat', amount: 100, minOrder: 500, expiresOn: '2027-01-01' };
const pct15: Coupon = { code: 'P', title: '', description: '', type: 'percent', percent: 15, maxDiscount: 300, minOrder: 0, expiresOn: '2027-01-01' };
const expired: Coupon = { ...flat100, expiresOn: '2026-12-19' };

describe('computeTotals', () => {
  it('returns zeros for an empty bag, with no delivery fee', () => {
    const t = computeTotals([], products, null, now);
    expect(t).toMatchObject({ itemCount: 0, payable: 0, delivery: 0, amountForFreeDelivery: 0 });
  });

  it('adds MRP, discount and delivery below ₹999', () => {
    const t = computeTotals([{ productId: 'a', variant: 'x', qty: 2 }], products, null, now);
    expect(t.totalMRP).toBe(800);
    expect(t.productDiscount).toBe(200);
    expect(t.subtotal).toBe(600);
    expect(t.delivery).toBe(49);
    expect(t.payable).toBe(649);
    expect(t.amountForFreeDelivery).toBe(399);
  });

  it('gives free delivery at exactly ₹999 and above', () => {
    const t = computeTotals([{ productId: 'b', variant: 'x', qty: 1 }], products, null, now);
    expect(t.delivery).toBe(0);
    expect(t.payable).toBe(1000);
  });

  it('judges free delivery after the coupon', () => {
    // 1000 - 100 = 900, so delivery comes back
    const t = computeTotals([{ productId: 'b', variant: 'x', qty: 1 }], products, flat100, now);
    expect(t.couponDiscount).toBe(100);
    expect(t.delivery).toBe(49);
    expect(t.payable).toBe(949);
  });

  it('ignores a coupon when the bag is below its minimum', () => {
    const t = computeTotals([{ productId: 'a', variant: 'x', qty: 1 }], products, flat100, now);
    expect(t.couponDiscount).toBe(0);
  });

  it('ignores an expired coupon', () => {
    const t = computeTotals([{ productId: 'b', variant: 'x', qty: 1 }], products, expired, now);
    expect(t.couponDiscount).toBe(0);
  });
});

describe('couponValue', () => {
  it('caps percentage coupons', () => {
    expect(couponValue(pct15, 1000)).toBe(150);
    expect(couponValue(pct15, 5000)).toBe(300);
  });

  it('never takes off more than the subtotal', () => {
    expect(couponValue({ ...flat100, amount: 500 }, 300)).toBe(300);
  });
});

describe('couponProblem', () => {
  it('explains what is missing in Indian rupee format', () => {
    expect(couponProblem({ ...flat100, minOrder: 1499 }, 259, now)).toBe('Add ₹1,240 more to unlock (min order ₹1,499)');
  });

  it('is valid until the end of the expiry day', () => {
    expect(couponProblem({ ...flat100, expiresOn: '2026-12-20' }, 600, now)).toBeNull();
    expect(couponProblem(expired, 600, now)).toMatch(/^Expired on/);
  });
});
