"use client";
import { useEffect, useSyncExternalStore } from "react";
import { api, ApiError, type User } from "./api";
import { SAMPLE_EMAIL, useShop } from "./shop";

/**
 * While the panels run on sample data they open without a sign-in: always in `npm run dev`, and in a deployed
 * preview only when NEXT_PUBLIC_PREVIEW=1. Anywhere else they need a real sign-in, and /admin needs an admin.
 * This only decides what the page shows. Real data stays safe because the API checks the session on every call.
 */
export const PREVIEW = process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_PREVIEW === "1";

type Session = { status: "loading" | "in" | "out" | "error"; user: User | null; message: string };
const START: Session = { status: "loading", user: null, message: "" };
let session = START;
let asked = false;
const listeners = new Set<() => void>();
const set = (next: Session) => { session = next; listeners.forEach((l) => l()); };

export const signedIn = (user: User) => set({ status: "in", user, message: "" });

export async function askWhoIAm() {
  asked = true;
  set(START);
  try {
    signedIn((await api<{ user: User }>("/auth/me")).user);
  } catch (err) {
    const { code, message } = err as ApiError;
    set({ status: code === "NOT_SIGNED_IN" ? "out" : "error", user: null, message });
  }
}

/** Returns a message when it did not work */
export async function signOut(): Promise<string | undefined> {
  try {
    await api("/auth/logout", { method: "POST" });
  } catch (err) {
    // The session already ended, so there is nothing left to sign out of
    if ((err as ApiError).code !== "NOT_SIGNED_IN") return (err as ApiError).message;
  }
  set({ status: "out", user: null, message: "" });
}

export function useSession() {
  useEffect(() => { if (!asked) askWhoIAm(); }, []);
  return useSyncExternalStore((l) => { listeners.add(l); return () => void listeners.delete(l); }, () => session, () => START);
}

/** Whose records to show: the signed-in customer, or the sample customer in the preview */
export function useMe() {
  const { user } = useSession();
  const { name } = useShop();
  return { email: user?.email ?? SAMPLE_EMAIL, name: user ? user.name ?? "" : name, isSample: !user };
}
