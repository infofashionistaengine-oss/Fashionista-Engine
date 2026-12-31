import type { Params } from "@/components/shop/Listing";

export type Search = Promise<Record<string, string | string[] | undefined>>;
const KEYS = ["for", "in", "size", "colour", "price", "new", "sort", "q"] as const;

/** Keeps the filters we know, one value each and not too long */
export const flat = (search: Awaited<Search>): Params =>
  Object.fromEntries(KEYS.flatMap((k) => { const v = [search[k]].flat()[0]; return v ? [[k, v.slice(0, 60)]] : []; }));
