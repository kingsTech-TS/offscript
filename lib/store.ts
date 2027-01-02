"use client";

import { useSyncExternalStore } from "react";

type State = { cart: Record<string, number>; wishlist: string[]; lastOrder?: string };

const KEY = "offscript-store";
const EMPTY: State = { cart: {}, wishlist: [] };

let state: State | null = null;
const listeners = new Set<() => void>();

function read(): State {
  if (!state) {
    try {
      state = { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
    } catch {
      state = EMPTY;
    }
  }
  return state!;
}

function write(next: State) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage can be blocked; the bag still works for this visit.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    state = null;
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const useStore = () => useSyncExternalStore(subscribe, read, () => EMPTY);

export function setQuantity(slug: string, quantity: number) {
  const { cart, ...rest } = read();
  const next = { ...cart };
  if (quantity > 0) next[slug] = quantity;
  else delete next[slug];
  write({ ...rest, cart: next });
}

export const addToCart = (slug: string) =>
  setQuantity(slug, (read().cart[slug] ?? 0) + 1);

export function toggleWishlist(slug: string) {
  const { wishlist, ...rest } = read();
  write({
    ...rest,
    wishlist: wishlist.includes(slug)
      ? wishlist.filter((item) => item !== slug)
      : [...wishlist, slug],
  });
}

/** Empties the cart after payment, but only the first time it sees an order. Returns whether it did. */
export function clearCartFor(orderId: string) {
  const { wishlist, lastOrder } = read();
  if (lastOrder === orderId) return false;
  write({ cart: {}, wishlist, lastOrder: orderId });
  return true;
}
