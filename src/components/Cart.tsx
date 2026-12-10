"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

export type CartItem = { slug: string; title: string; price_inr: number; image?: string };
type Ctx = { items: CartItem[]; add: (i: CartItem) => void; remove: (slug: string) => void; clear: () => void };
const C = createContext<Ctx>({ items: [], add: () => {}, remove: () => {}, clear: () => {} });
const KEY = "crdc-cart-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  useEffect(() => { try { setItems(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch { /* storage unavailable */ } }, []);
  const save = useCallback((next: CartItem[]) => { setItems(next); try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ } }, []);
  const add = (i: CartItem) => save(items.some((x) => x.slug === i.slug) ? items : [...items, i]);
  const remove = (slug: string) => save(items.filter((x) => x.slug !== slug));
  const clear = () => save([]);
  return <C.Provider value={{ items, add, remove, clear }}>{children}</C.Provider>;
}
export const useCart = () => useContext(C);
