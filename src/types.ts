export type Category = 'Chai' | 'Namkeen' | 'Mithai' | 'Achaar' | 'Biscuits';

export interface Product {
  id: string;
  brand: string;
  name: string;
  category: Category;
  price: number; // selling price in rupees
  mrp: number; // printed price in rupees
  variants: string[]; // flavours or pack types; all variants cost the same
  emoji: string; // used for the product illustration
  color: string; // background colour of the illustration
}

export interface BagItem {
  productId: string;
  variant: string;
  qty: number;
}

export type Coupon =
  | {
      code: string;
      title: string;
      description: string;
      type: 'flat';
      amount: number; // rupees off
      minOrder: number;
      expiresOn: string; // YYYY-MM-DD, valid until the end of that day
    }
  | {
      code: string;
      title: string;
      description: string;
      type: 'percent';
      percent: number;
      maxDiscount: number; // cap in rupees
      minOrder: number;
      expiresOn: string;
    };

export interface Address {
  id: string;
  name: string;
  phone: string;
  line: string;
  city: string;
  pincode: string;
}

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod';

export interface Order {
  id: string;
  placedAt: string; // ISO date-time
  items: { name: string; variant: string; qty: number; lineTotal: number }[];
  amount: number;
  methodLabel: string;
  address: Address;
  deliveryBy: string; // ISO date
}
