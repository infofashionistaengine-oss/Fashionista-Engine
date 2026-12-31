"use client";
import Link from "next/link";
import { colours, colourStock, firstColour, money, teeOf, totalStock, type Product } from "@/data/catalog";
import { ratingOf, useShop } from "@/lib/shop";
import { Tee } from "../art/Tee";
import { Stars } from "../ui/bits";
import { Like } from "./Like";

/** The stamp across a picture. Its box must be `relative`. */
export const SoldOut = ({ className = "text-4xl" }: { className?: string }) => <span aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center"><span className="-rotate-6"><span className={`poster block animate-stamp border-y-2 border-flame bg-black/80 px-5 pb-1.5 pt-2 tracking-wide text-fg ${className}`}>Sold out</span></span></span>;

export function ProductCard({ product: p }: { product: Product }) {
  const { reviews } = useShop();
  const { count, average } = ratingOf(reviews, p.id);
  const gone = totalStock(p) === 0;
  const badge = gone ? "" : p.collection === "limited-drops" ? "Limited" : p.isNew ? "New" : "";
  return (
    <article className="group relative h-full border border-line bg-panel transition duration-300 ease-out-soft after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-red after:transition-transform after:duration-300 hover:-translate-y-1 hover:border-fg/50 hover:shadow-lift hover:after:scale-x-100">
      <div className="wall relative aspect-[4/5] overflow-hidden">
        <Tee {...teeOf(p, firstColour(p))} className={`absolute inset-x-0 top-1/2 m-auto w-[88%] -translate-y-1/2 transition duration-500 ease-out-soft group-hover:scale-106 ${gone ? "opacity-45 grayscale" : ""}`} />
        {gone && <SoldOut />}
        {badge && <span className="label absolute left-0 top-3 bg-red px-3 py-1 text-sm text-white">{badge}</span>}
      </div>
      <Like id={p.id} name={p.name} className="icon-btn absolute right-1.5 top-1.5 z-10 bg-black/55" />
      <div className="p-3.5 md:p-4">
        <h3 className="tall text-lg font-normal leading-tight tracking-wide md:text-xl"><Link href={`/tee/${p.id}`} className="after:absolute after:inset-0">{p.name}</Link></h3>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <p className={gone ? "text-dim" : "font-semibold"}>{money(p.price)}{gone && <span className="text-flame"> Sold out</span>}</p>
          <ul aria-label="Colours" className="flex gap-1.5">{p.colours.map((c) => { const none = !colourStock(p, c); return <li key={c} title={none ? `${c}, sold out` : c} className={`size-3.5 rounded-full border border-fg/50 ${none ? "opacity-35" : ""}`} style={{ backgroundColor: colours[c].hex }}><span className="sr-only">{none ? `${c}, sold out` : c}</span></li>; })}</ul>
        </div>
        {count > 0 && <p className="mt-2 flex items-center gap-2 text-sm text-dim"><Stars rating={average} className="size-3.5" />({count})</p>}
      </div>
    </article>
  );
}

export function ProductGrid({ products, className = "md:grid-cols-3 2xl:grid-cols-4" }: { products: Product[]; className?: string }) {
  return <ul className={`reveal-each grid grid-cols-2 gap-3 md:gap-4 ${className}`}>{products.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}</ul>;
}
