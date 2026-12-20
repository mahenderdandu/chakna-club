import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Address, Order } from '../types';

interface CheckoutState {
  addresses: Address[];
  selectedAddressId: string;
  lastOrder: Order | null;
  addAddress: (address: Omit<Address, 'id'>) => void;
  selectAddress: (id: string) => void;
  saveOrder: (order: Order) => void;
}

// Mock saved addresses. Nothing leaves the browser.
const savedAddresses: Address[] = [
  { id: 'home', name: 'Bunny', phone: '9876543210', line: 'Flat 12B, Gulmohar Residency, MG Road', city: 'Bengaluru', pincode: '560001' },
  { id: 'work', name: 'Bunny', phone: '9876543210', line: '3rd floor, Tapri Towers, HSR Layout', city: 'Bengaluru', pincode: '560102' },
];

export const useCheckout = create<CheckoutState>()(
  persist(
    (set, get) => ({
      addresses: savedAddresses,
      selectedAddressId: 'home',
      lastOrder: null,
      addAddress: (address) => {
        const id = `addr-${Date.now()}`;
        set({ addresses: [...get().addresses, { ...address, id }], selectedAddressId: id });
      },
      selectAddress: (id) => set({ selectedAddressId: id }),
      saveOrder: (order) => set({ lastOrder: order }),
    }),
    { name: 'chakna-checkout' },
  ),
);
