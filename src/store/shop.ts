import { create } from 'zustand'
import { persist } from 'zustand/middleware'
interface Shop { cart: Record<number, number>; wish: number[]; setQty: (id: number, q: number) => void; toggle: (id: number) => void; clear: () => void }
export const useShop = create<Shop>()(persist(set => ({
  cart: {}, wish: [],
  setQty: (id, q) => set(s => { const cart = { ...s.cart }; if (q > 0) cart[id] = q; else delete cart[id]; return { cart } }),
  toggle: id => set(s => ({ wish: s.wish.includes(id) ? s.wish.filter(x => x !== id) : [...s.wish, id] })),
  clear: () => set({ cart: {} }),
}), { name: 'moh-shop' }))
