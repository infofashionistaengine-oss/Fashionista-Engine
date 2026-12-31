"use client";
import { SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { colourNames, colours, rs, sizes, totalStock, type Colour, type Product } from "@/data/catalog";
import { useShop } from "@/lib/shop";
import { matches } from "../SearchBox";
import { Empty } from "../ui/bits";
import { Select } from "../ui/form";
import { ProductGrid } from "./ProductCard";

/** Every filter lives in the address, so a filtered list can be shared, reloaded and reached with Back. */
export type Params = Partial<Record<"for" | "in" | "size" | "colour" | "price" | "new" | "sort" | "q", string>>;
const prices: [string, string, (p: number) => boolean][] = [
  ["under-750", "Under ₹750", (p) => p < rs(750)], ["750-999", "₹750 to ₹999", (p) => p >= rs(750) && p <= rs(999)], ["over-999", "₹1,000 and up", (p) => p > rs(999)],
];
const sorts: [string, string][] = [["", "Newest first"], ["low", "Price: low to high"], ["high", "Price: high to low"]];

export function Listing({ params, base = "/shop", within }: { params: Params; base?: string; /** only this collection */ within?: string }) {
  const { products, collections } = useShop();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const href = (change: Params) => {
    const next = Object.entries({ ...params, ...change }).filter(([, v]) => v) as [string, string][];
    return next.length ? `${base}?${new URLSearchParams(next)}` : base;
  };

  const test = (p: Product) =>
    p.isActive && (!within || p.collection === within) && (!params.in || p.collection === params.in) && (!params.q || matches(p, params.q))
    && (!params.for || p.audience.some((a) => a.toLowerCase() === params.for)) && (!params.new || !!p.isNew)
    && (!params.colour || p.colours.some((c) => c.toLowerCase() === params.colour))
    && (!params.size || p.colours.some((c) => (!params.colour || c.toLowerCase() === params.colour) && (p.stock[`${c}/${params.size}`] ?? 0) > 0))
    && (!params.price || !!prices.find(([k]) => k === params.price)?.[2](p.price));
  const list = products.filter(test);
  if (params.sort) list.sort((a, b) => (params.sort === "low" ? a.price - b.price : b.price - a.price));
  else list.sort((a, b) => Number(!totalStock(a)) - Number(!totalStock(b)) || Number(!!b.isNew) - Number(!!a.isNew)); // sold-out tees go last

  const groups: { title: string; key: keyof Params; options: { value: string; text: string; hex?: string }[] }[] = [
    { title: "For", key: "for", options: [{ value: "men", text: "Men" }, { value: "women", text: "Women" }] },
    ...(within ? [] : [{ title: "Collection", key: "in" as const, options: collections.map((c) => ({ value: c.slug, text: c.name })) }]),
    { title: "Size in stock", key: "size", options: sizes.map((s) => ({ value: s, text: s })) },
    { title: "Colour", key: "colour", options: colourNames.map((c: Colour) => ({ value: c.toLowerCase(), text: c, hex: colours[c].hex })) },
    { title: "Price", key: "price", options: prices.map(([value, text]) => ({ value, text })) },
    { title: "Fresh", key: "new", options: [{ value: "1", text: "New arrivals" }] },
  ];
  const active = [...groups.flatMap((g) => g.options.filter((o) => params[g.key] === o.value).map((o) => ({ key: g.key, text: o.text }))), ...(params.q ? [{ key: "q" as const, text: `“${params.q}”` }] : [])];
  const none = Object.fromEntries(active.map((a) => [a.key, undefined])) as Params;

  return (
    <div className="wrap grid gap-6 pb-16 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-10">
      <div>
        <button type="button" aria-expanded={open} aria-controls="filters" onClick={() => setOpen(!open)} className="btn-line w-full lg:hidden"><SlidersHorizontal />{open ? "Hide filters" : `Filters${active.length ? ` (${active.length})` : ""}`}</button>
        <nav id="filters" aria-label="Filters" className={`${open ? "grid" : "hidden"} mt-5 gap-6 sm:grid-cols-2 lg:mt-0 lg:grid lg:grid-cols-1`}>
          {groups.map((g) => (
            <div key={g.key}>
              <p className="label mb-2.5 border-b border-line pb-2">{g.title}</p>
              <ul className="flex flex-wrap gap-2">
                {g.options.map((o) => {
                  const on = params[g.key] === o.value;
                  return (
                    <li key={o.value}>
                      <Link href={href({ [g.key]: on ? undefined : o.value })} scroll={false} rel="nofollow" aria-current={on ? "true" : undefined} className={`flex min-h-11 items-center gap-2 rounded-[4px] border px-3 text-[15px] transition-colors lg:min-h-9 ${on ? "border-red bg-red text-white" : "border-line hover:border-fg"}`}>
                        {o.hex && <span aria-hidden className="size-3.5 rounded-full border border-fg/50" style={{ backgroundColor: o.hex }} />}{o.text}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <p role="status" className="mr-2 text-dim">{list.length} {list.length === 1 ? "tee" : "tees"}</p>
            {active.map((a) => <Link key={a.key} href={href({ [a.key]: undefined })} scroll={false} aria-label={`Remove filter ${a.text}`} className="flex min-h-11 items-center gap-1.5 lg:min-h-9 rounded-[4px] bg-panel-2 px-3 text-[15px] hover:text-flame">{a.text}<X className="size-4" /></Link>)}
            {active.length > 1 && <Link href={href(none)} scroll={false} className="link flex min-h-11 items-center lg:min-h-9 px-2 text-[15px]">Clear all</Link>}
          </div>
          <Select label="Sort by" hideLabel options={sorts} value={params.sort ?? ""} onChange={(e) => router.replace(href({ sort: e.target.value }), { scroll: false })} className="w-52" />
        </div>
        <h2 className="sr-only">Results</h2>
        {list.length ? <ProductGrid products={list} /> : <Empty title="Nothing here yet" text="No tee matches all of these filters. Take one off, or design your own in the studio." href={href(none)} cta="Clear filters" />}
      </div>
    </div>
  );
}
