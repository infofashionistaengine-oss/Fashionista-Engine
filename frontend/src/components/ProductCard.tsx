"use client";
import { Heart, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { rupees, type Product } from "@/data/catalog";
import { addToBag, toggleWishlist, useStore } from "@/lib/store";
import { Tee } from "./art/Tee";

export function ProductCard({ product: p, boxed = false }: { product: Product; boxed?: boolean }) {
  const liked = useStore().wishlist.includes(p.id);
  return (
    <article className={`group relative h-full ${boxed ? "rounded-md bg-white p-2.5 pb-4 shadow-card" : ""}`}>
      <div className="relative aspect-[3/4] overflow-hidden bg-linear-to-b from-[#edf1f6] to-[#d9e1ea]">
        <Tee {...p.tee} className="absolute inset-x-0 top-1/2 m-auto w-[92%] -translate-y-1/2 transition-transform duration-500 ease-out-soft group-hover:scale-107 group-hover:-rotate-2" />
      </div>
      {p.badge && <span className="slant absolute left-0 top-3 px-3 py-1 text-xs font-bold">{p.badge}</span>}
      {/* On phones the bag button sits beside the price, so the print stays visible */}
      <button type="button" aria-label={`Save ${p.name} to wishlist`} aria-pressed={liked} onClick={() => toggleWishlist(p.id, p.name)} className={`round-btn absolute z-10 ${boxed ? "right-3.5 top-3.5 md:right-4 md:top-16" : "right-1.5 top-1.5 md:top-[54px]"}`}><Heart className={`size-[18px] ${liked ? "fill-ink" : ""}`} /></button>
      <button type="button" aria-label={`Add ${p.name} to bag`} onClick={() => addToBag(p.id, p.name)} className={`round-btn absolute z-10 md:bottom-auto ${boxed ? "bottom-2.5 right-2.5 md:right-4 md:top-4" : "-bottom-1 right-0 md:right-1.5 md:top-1.5"}`}><ShoppingBag className="size-[18px]" /></button>
      <p className="mt-3 text-xs font-bold uppercase tracking-widest">{p.line}</p>
      <h3 className="truncate text-sm text-steel">
        <Link href={`/tee/${p.id}`} title={p.name} className="after:absolute after:inset-0">{p.name}</Link>
      </h3>
      <p className="mt-1 text-sm font-bold">{rupees(p.price)}</p>
    </article>
  );
}
