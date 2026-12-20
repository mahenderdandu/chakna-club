import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { BagItem } from '../types';
import { products } from '../data/products';
import { findCoupon } from '../data/coupons';
import { computeTotals, couponProblem } from '../lib/pricing';

interface BagState {
  items: BagItem[];
  couponCode: string | null;
  couponNotice: string | null; // shown on the bag when a coupon is removed for the shopper
  add: (productId: string, variant: string) => void;
  setQty: (productId: string, variant: string, qty: number) => void;
  remove: (productId: string, variant: string) => void;
  changeVariant: (productId: string, from: string, to: string) => void;
  applyCoupon: (code: string) => void;
  removeCoupon: () => void;
  clearNotice: () => void;
  clear: () => void;
}

const sameLine = (item: BagItem, productId: string, variant: string) =>
  item.productId === productId && item.variant === variant;

// After the bag changes, drop a coupon that no longer qualifies and tell the shopper why.
function checkCoupon(items: BagItem[], couponCode: string | null) {
  const coupon = couponCode ? findCoupon(couponCode) : undefined;
  if (!coupon) return { items, couponCode: null };
  const { subtotal } = computeTotals(items, products, null);
  const problem = couponProblem(coupon, subtotal, new Date());
  if (problem === null) return { items, couponCode };
  return { items, couponCode: null, couponNotice: `${coupon.code} was removed. ${problem}.` };
}

export const useBag = create<BagState>()(
  persist(
    (set, get) => ({
      items: [],
      couponCode: null,
      couponNotice: null,

      add: (productId, variant) => {
        const items = get().items;
        const existing = items.find((i) => sameLine(i, productId, variant));
        const next = existing
          ? items.map((i) => (i === existing ? { ...i, qty: i.qty + 1 } : i))
          : [...items, { productId, variant, qty: 1 }];
        set({ items: next });
      },

      setQty: (productId, variant, qty) => {
        if (qty < 1) return;
        const next = get().items.map((i) => (sameLine(i, productId, variant) ? { ...i, qty } : i));
        set(checkCoupon(next, get().couponCode));
      },

      remove: (productId, variant) => {
        const next = get().items.filter((i) => !sameLine(i, productId, variant));
        set(checkCoupon(next, get().couponCode));
      },

      // If the new variant is already in the bag, the two lines merge into one.
      changeVariant: (productId, from, to) => {
        const items = get().items;
        const moving = items.find((i) => sameLine(i, productId, from));
        const target = items.find((i) => sameLine(i, productId, to));
        if (!moving || from === to) return;
        const next = target
          ? items
              .filter((i) => i !== moving)
              .map((i) => (i === target ? { ...i, qty: i.qty + moving.qty } : i))
          : items.map((i) => (i === moving ? { ...i, variant: to } : i));
        set({ items: next });
      },

      applyCoupon: (code) => set({ couponCode: code, couponNotice: null }),
      removeCoupon: () => set({ couponCode: null }),
      clearNotice: () => set({ couponNotice: null }),
      clear: () => set({ items: [], couponCode: null, couponNotice: null }),
    }),
    { name: 'chakna-bag' }, // saved to localStorage so the bag survives a refresh
  ),
);

// Convenience hook: the current totals and coupon, computed the same way on every screen.
export function useTotals() {
  const items = useBag((s) => s.items);
  const couponCode = useBag((s) => s.couponCode);
  const coupon = couponCode ? (findCoupon(couponCode) ?? null) : null;
  return { coupon, totals: computeTotals(items, products, coupon) };
}
