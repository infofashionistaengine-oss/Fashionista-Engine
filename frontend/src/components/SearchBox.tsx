"use client";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { money, teeOf, type Product } from "@/data/catalog";
import { useShop } from "@/lib/shop";
import { Tee } from "./art/Tee";

export function matches(p: Product, query: string) {
  const text = `${p.name} ${p.collection.replace(/-/g, " ")} ${p.audience.join(" ")} ${p.colours.join(" ")} ${p.description}`.toLowerCase();
  return query.toLowerCase().split(/\s+/).filter(Boolean).every((word) => text.includes(word));
}

export function SearchBox({ onGo }: { onGo: () => void }) {
  const router = useRouter();
  const { products } = useShop();
  const [query, setQuery] = useState("");
  const q = query.trim();
  const hits = q ? products.filter((p) => p.isActive && matches(p, q)).slice(0, 5) : [];

  return (
    <form role="search" onSubmit={(e) => { e.preventDefault(); if (q) { onGo(); router.push(`/shop?q=${encodeURIComponent(q)}`); } }}>
      <label htmlFor="site-search" className="label text-dim">Search T-shirts</label>
      <div className="mt-1 flex border-b-2 border-fg/60 focus-within:border-red">
        <input id="site-search" type="search" autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Oversized, red, chai…" className="h-14 min-w-0 flex-1 bg-transparent text-2xl outline-none placeholder:text-dim/70" />
        <button type="submit" aria-label="Search" className="icon-btn size-14"><ArrowRight /></button>
      </div>
      <div role="status" className="mt-3 text-dim empty:hidden">{q && !hits.length ? `No tees match “${q}”.` : ""}</div>
      {hits.length > 0 && (
        <ul className="mt-3">
          {hits.map((p) => (
            <li key={p.id}>
              <Link href={`/tee/${p.id}`} onClick={onGo} className="flex items-center gap-4 border-b border-line py-2.5 hover:text-flame">
                <span className="wall w-14 shrink-0 p-1"><Tee {...teeOf(p)} className="w-full" /></span>
                <span className="min-w-0 flex-1 truncate font-medium">{p.name}</span>
                <span>{money(p.price)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
