"use client";
import { useSyncExternalStore } from "react";

/** Wishlist and bag, kept in localStorage. Replace with real cart calls when a backend exists. */
type State = { wishlist: string[]; bag: string[]; toast: { id: number; text: string } | null };

const KEY = "fashionista-engine";
const EMPTY: State = { wishlist: [], bag: [], toast: null };
let state = EMPTY;
let loaded = false;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function read(): State {
  if (!loaded) {
    loaded = true;
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
      const list = (v: unknown) => (Array.isArray(v) ? v.filter((x) => typeof x === "string") : []);
      state = { ...EMPTY, wishlist: list(saved.wishlist), bag: list(saved.bag) };
    } catch {
      // storage blocked or corrupted: start empty
    }
  }
  return state;
}

function update(next: Partial<State>, message: string) {
  state = { ...read(), ...next, toast: { id: Date.now(), text: message } };
  try {
    localStorage.setItem(KEY, JSON.stringify({ wishlist: state.wishlist, bag: state.bag }));
  } catch {
    // still works for this visit
  }
  listeners.forEach((l) => l());
  clearTimeout(timer);
  timer = setTimeout(() => {
    state = { ...state, toast: null };
    listeners.forEach((l) => l());
  }, 2600);
}

export const addToBag = (id: string, name: string) => update({ bag: [...read().bag, id] }, `${name} added to your bag`);

export function toggleWishlist(id: string, name: string) {
  const { wishlist } = read();
  const has = wishlist.includes(id);
  update({ wishlist: has ? wishlist.filter((x) => x !== id) : [...wishlist, id] }, has ? `${name} removed from wishlist` : `${name} saved to wishlist`);
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export const useStore = () => useSyncExternalStore(subscribe, read, () => EMPTY);
