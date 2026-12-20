import type { Coupon } from '../types';

export const coupons: Coupon[] = [
  { code: 'FIRSTSIP', title: '10% off your first order', description: 'New to the club? Your first chai is on us (well, 10% of it).', type: 'percent', percent: 10, maxDiscount: 150, minOrder: 299, expiresOn: '2027-03-31' },
  { code: 'CHAI100', title: 'Flat ₹100 off', description: 'A hundred rupees off. That is a lot of cutting chai.', type: 'flat', amount: 100, minOrder: 599, expiresOn: '2027-03-31' },
  { code: 'SNACK15', title: '15% off, up to ₹300', description: 'For the serious snackers.', type: 'percent', percent: 15, maxDiscount: 300, minOrder: 999, expiresOn: '2027-01-31' },
  { code: 'FEAST250', title: 'Flat ₹250 off', description: 'Stocking up for the whole family? Good call.', type: 'flat', amount: 250, minOrder: 1999, expiresOn: '2027-02-28' },
  { code: 'SHAADI20', title: '20% off, up to ₹600', description: 'Wedding season sized orders only.', type: 'percent', percent: 20, maxDiscount: 600, minOrder: 3999, expiresOn: '2027-04-30' },
  { code: 'DIWALI300', title: 'Flat ₹300 off', description: 'Our Diwali special. The lights are off now.', type: 'flat', amount: 300, minOrder: 1499, expiresOn: '2026-11-15' },
];

export function findCoupon(code: string): Coupon | undefined {
  const wanted = code.trim().toUpperCase();
  return coupons.find((c) => c.code === wanted);
}
