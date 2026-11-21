// Cart + orders for the pooja items store. The cart and order history are
// kept on-device (AsyncStorage); when Supabase is configured, placed orders
// are also written to the `orders` table (see ../../../schema.sql) so the
// fulfilment team can see them. Payment is Cash on Delivery for now —
// an online gateway (e.g. Razorpay) is a follow-up.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { DELIVERY_FEE, FREE_DELIVERY_ABOVE, getProduct } from '@/data/store';
import { useAuth } from '@/lib/auth-context';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export type CartLine = { productId: string; qty: number };
export type Address = { name: string; phone: string; line1: string; city: string; pincode: string };
export type Order = {
  id: string;
  createdAt: string;
  lines: (CartLine & { price: number })[];
  subtotal: number;
  delivery: number;
  total: number;
  address: Address;
  deliveryDate: string;
  payment: 'cod';
  status: 'placed' | 'confirmed' | 'delivered';
};

const CART_KEY = 'vedic-vidhi.cart';
const ORDERS_KEY = 'vedic-vidhi.orders';
const ADDRESS_KEY = 'vedic-vidhi.address';

type StoreState = {
  cart: CartLine[];
  count: number;
  subtotal: number;
  delivery: number;
  total: number;
  orders: Order[];
  savedAddress: Address | null;
  add: (productId: string, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  addMany: (lines: CartLine[]) => void;
  clear: () => void;
  placeOrder: (address: Address, deliveryDate: string) => Promise<Order>;
};

const Ctx = createContext<StoreState | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [cart, setCart] = useState<CartLine[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [savedAddress, setSavedAddress] = useState<Address | null>(null);

  useEffect(() => {
    AsyncStorage.multiGet([CART_KEY, ORDERS_KEY, ADDRESS_KEY]).then((rows) => {
      const [c, o, a] = rows.map(([, v]) => (v ? JSON.parse(v) : null));
      if (c) setCart(c);
      if (o) setOrders(o);
      if (a) setSavedAddress(a);
    });
  }, []);

  const persistCart = (next: CartLine[]) => {
    setCart(next);
    AsyncStorage.setItem(CART_KEY, JSON.stringify(next));
  };

  const setQty = useCallback(
    (productId: string, qty: number) => {
      persistCart(
        qty > 0 ? cart.map((l) => (l.productId === productId ? { ...l, qty } : l)) : cart.filter((l) => l.productId !== productId),
      );
    },
    [cart],
  );

  const add = useCallback(
    (productId: string, qty = 1) => {
      const cur = cart.find((l) => l.productId === productId)?.qty ?? 0;
      const next = cart.some((l) => l.productId === productId)
        ? cart.map((l) => (l.productId === productId ? { ...l, qty: cur + qty } : l))
        : [...cart, { productId, qty }];
      persistCart(next);
    },
    [cart],
  );

  const addMany = useCallback(
    (lines: CartLine[]) => {
      const next = [...cart];
      for (const ln of lines) {
        const i = next.findIndex((x) => x.productId === ln.productId);
        if (i >= 0) next[i] = { ...next[i], qty: Math.max(next[i].qty, ln.qty) };
        else next.push(ln);
      }
      persistCart(next);
    },
    [cart],
  );

  const clear = useCallback(() => persistCart([]), []);

  const subtotal = cart.reduce((s, l) => s + (getProduct(l.productId)?.price ?? 0) * l.qty, 0);
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
  const total = subtotal + delivery;
  const count = cart.reduce((s, l) => s + l.qty, 0);

  const placeOrder = useCallback(
    async (address: Address, deliveryDate: string) => {
      const order: Order = {
        id: `VPG${Date.now().toString(36).toUpperCase()}`,
        createdAt: new Date().toISOString(),
        lines: cart.map((l) => ({ ...l, price: getProduct(l.productId)?.price ?? 0 })),
        subtotal,
        delivery,
        total,
        address,
        deliveryDate,
        payment: 'cod',
        status: 'placed',
      };
      const nextOrders = [order, ...orders];
      setOrders(nextOrders);
      setSavedAddress(address);
      await AsyncStorage.multiSet([
        [ORDERS_KEY, JSON.stringify(nextOrders)],
        [ADDRESS_KEY, JSON.stringify(address)],
      ]);
      persistCart([]);
      if (isSupabaseConfigured && user) {
        const { error } = await supabase.from('orders').insert({
          id: order.id,
          user_id: user.id,
          lines: order.lines,
          subtotal: order.subtotal,
          delivery_fee: order.delivery,
          total: order.total,
          address: order.address,
          delivery_date: order.deliveryDate,
          payment_method: order.payment,
          status: order.status,
        });
        if (error) console.warn('[store] order sync failed — kept locally:', error.message);
      }
      return order;
    },
    [cart, orders, subtotal, delivery, total, user],
  );

  const value = useMemo(
    () => ({ cart, count, subtotal, delivery, total, orders, savedAddress, add, setQty, addMany, clear, placeOrder }),
    [cart, count, subtotal, delivery, total, orders, savedAddress, add, setQty, addMany, clear, placeOrder],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
