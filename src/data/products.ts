import type { Product } from '../types';

export const products: Product[] = [
  { id: 'p1', brand: 'Kadak Co.', name: 'Masala Chai Leaves', category: 'Chai', price: 349, mrp: 449, variants: ['250 g', '500 g pouch'], emoji: '🫖', color: '#F2B705' },
  { id: 'p2', brand: 'Kadak Co.', name: 'Elaichi Chai Premix', category: 'Chai', price: 229, mrp: 249, variants: ['Elaichi', 'Adrak', 'Kesar'], emoji: '☕', color: '#E9C46A' },
  { id: 'p3', brand: 'Tapri Tales', name: 'Kulhad Set of 6', category: 'Chai', price: 499, mrp: 799, variants: ['Terracotta', 'Glazed blue'], emoji: '🏺', color: '#E76F51' },
  { id: 'p4', brand: 'Crunch Mandi', name: 'Ratlami Sev', category: 'Namkeen', price: 129, mrp: 150, variants: ['Classic', 'Extra teekha'], emoji: '🌶️', color: '#D7263D' },
  { id: 'p5', brand: 'Crunch Mandi', name: 'Bhujia Bomb', category: 'Namkeen', price: 179, mrp: 220, variants: ['Aloo', 'Moong', 'Lehsun'], emoji: '💥', color: '#F4A261' },
  { id: 'p6', brand: 'Bombay Box', name: 'Banana Chips', category: 'Namkeen', price: 199, mrp: 199, variants: ['Salted', 'Peri peri', 'Pudina'], emoji: '🍌', color: '#FFD60A' },
  { id: 'p7', brand: 'Bombay Box', name: 'Chakli Spirals', category: 'Namkeen', price: 159, mrp: 210, variants: ['Butter', 'Masala'], emoji: '🌀', color: '#2A9D8F' },
  { id: 'p8', brand: 'Halwai Hub', name: 'Kaju Katli Box', category: 'Mithai', price: 899, mrp: 1099, variants: ['Classic silver', 'Kesar'], emoji: '💎', color: '#CDB4DB' },
  { id: 'p9', brand: 'Halwai Hub', name: 'Motichoor Laddoo', category: 'Mithai', price: 549, mrp: 599, variants: ['Box of 12', 'Sugar free'], emoji: '🟠', color: '#FB8500' },
  { id: 'p10', brand: 'Gur Gully', name: 'Gajak Slabs', category: 'Mithai', price: 299, mrp: 399, variants: ['Til', 'Peanut'], emoji: '🥜', color: '#BC6C25' },
  { id: 'p11', brand: 'Nani Ka Jar', name: 'Aam Ka Achaar', category: 'Achaar', price: 399, mrp: 449, variants: ['Punjabi style', 'Andhra style'], emoji: '🥭', color: '#FFB703' },
  { id: 'p12', brand: 'Nani Ka Jar', name: 'Nimbu Mirchi Achaar', category: 'Achaar', price: 349, mrp: 349, variants: ['Sweet', 'Spicy'], emoji: '🍋', color: '#B5E48C' },
  { id: 'p13', brand: 'Dunk Dept.', name: 'Osmania Biscuits', category: 'Biscuits', price: 249, mrp: 299, variants: ['Classic', 'Fruit'], emoji: '🍪', color: '#DDA15E' },
  { id: 'p14', brand: 'Dunk Dept.', name: 'Nankhatai Tin', category: 'Biscuits', price: 2499, mrp: 3299, variants: ['Ghee', 'Atta'], emoji: '🥮', color: '#A3B18A' },
];

export const categories = ['All', 'Chai', 'Namkeen', 'Mithai', 'Achaar', 'Biscuits'] as const;

export function findProduct(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}
