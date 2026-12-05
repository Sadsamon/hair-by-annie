"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const KEY = "hba-cart-v1";
export type CartLine = { id: string; quantity: number };

type CartContext = {
  lines: CartLine[];
  count: number;
  ready: boolean;
  add: (id: string, quantity?: number) => void;
  setQuantity: (id: string, quantity: number) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const Ctx = createContext<CartContext | null>(null);

function read(): CartLine[] {
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((l) => l && typeof l.id === "string" && Number.isInteger(l.quantity) && l.quantity >= 1 && l.quantity <= 20)
      .slice(0, 20)
      .map((l) => ({ id: l.id, quantity: l.quantity }));
  } catch {
    return [];
  }
}

// The cart lives in the visitor's browser only. Prices are never stored here:
// the server looks them up again when the order is sent.
export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLines(read());
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) setLines(read());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const save = useCallback((next: CartLine[]) => {
    setLines(next);
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  }, []);

  const value = useMemo<CartContext>(
    () => ({
      lines,
      ready,
      count: lines.reduce((n, l) => n + l.quantity, 0),
      add: (id, quantity = 1) => {
        const current = read();
        const found = current.find((l) => l.id === id);
        if (found) found.quantity = Math.min(20, found.quantity + quantity);
        else current.push({ id, quantity: Math.min(20, quantity) });
        save(current.slice(0, 20));
      },
      setQuantity: (id, quantity) =>
        save(read().map((l) => (l.id === id ? { ...l, quantity: Math.min(20, Math.max(1, quantity)) } : l))),
      remove: (id) => save(read().filter((l) => l.id !== id)),
      clear: () => save([]),
    }),
    [lines, ready, save],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart(): CartContext {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}
