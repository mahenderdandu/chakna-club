import type { BagItem, Coupon, Product } from '../types';
import { formatDate, formatINR } from './format';

export const FREE_DELIVERY_FROM = 999;
export const DELIVERY_FEE = 49;
export const COD_LIMIT = 5000;

export interface Totals {
  itemCount: number;
  totalMRP: number;
  productDiscount: number; // MRP minus selling price
  subtotal: number; // sum of selling prices
  couponDiscount: number;
  delivery: number;
  payable: number;
  amountForFreeDelivery: number; // 0 when delivery is already free
  savings: number;
}

// A coupon is valid until the end of its expiry day.
export function isExpired(coupon: Coupon, now: Date): boolean {
  return now > new Date(`${coupon.expiresOn}T23:59:59`);
}

// Returns null when the coupon can be used, otherwise a message that says why not.
export function couponProblem(coupon: Coupon, subtotal: number, now: Date): string | null {
  if (isExpired(coupon, now)) return `Expired on ${formatDate(coupon.expiresOn)}`;
  if (subtotal < coupon.minOrder) {
    return `Add ${formatINR(coupon.minOrder - subtotal)} more to unlock (min order ${formatINR(coupon.minOrder)})`;
  }
  return null;
}

// How much a coupon takes off a given subtotal. Assumes the coupon is valid.
export function couponValue(coupon: Coupon, subtotal: number): number {
  if (coupon.type === 'flat') return Math.min(coupon.amount, subtotal);
  return Math.min(Math.round((subtotal * coupon.percent) / 100), coupon.maxDiscount);
}

// The single source of truth for money. Every screen calls this.
export function computeTotals(
  items: BagItem[],
  products: Product[],
  coupon: Coupon | null,
  now: Date = new Date(),
): Totals {
  let itemCount = 0;
  let totalMRP = 0;
  let subtotal = 0;

  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) continue;
    itemCount += item.qty;
    totalMRP += product.mrp * item.qty;
    subtotal += product.price * item.qty;
  }

  const couponDiscount =
    coupon && couponProblem(coupon, subtotal, now) === null ? couponValue(coupon, subtotal) : 0;

  // Free delivery is judged on what the shopper pays for the items, after the coupon.
  const afterCoupon = subtotal - couponDiscount;
  const delivery = itemCount === 0 || afterCoupon >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
  const amountForFreeDelivery = itemCount === 0 ? 0 : Math.max(0, FREE_DELIVERY_FROM - afterCoupon);
  const productDiscount = totalMRP - subtotal;

  return {
    itemCount,
    totalMRP,
    productDiscount,
    subtotal,
    couponDiscount,
    delivery,
    payable: afterCoupon + delivery,
    amountForFreeDelivery,
    savings: productDiscount + couponDiscount,
  };
}
