"use client";
import Link from "next/link";
import { useState } from "react";
import { filters, justIn, type Filter } from "@/data/catalog";
import { ProductCard } from "../ProductCard";
import { Rail } from "../Rail";

export function JustIn() {
  const [filter, setFilter] = useState<Filter>("All");
  const items = filter === "All" ? justIn : justIn.filter((p) => p.tags.includes(filter));

  return (
    <section aria-labelledby="justin-title" className="mt-7 bg-mist pb-8 pt-4">
      <h2 id="justin-title" className="mx-4 border-b border-line pb-3 text-center font-display text-xl font-bold md:mx-11 md:text-2xl">Just In</h2>
      <div className="rail my-5 gap-3 px-5 [scroll-padding-inline:20px] md:justify-center" role="group" aria-label="Filter new tees">
        {filters.map((f) => (
          <button key={f} type="button" aria-pressed={f === filter} onClick={() => setFilter(f)} className={`slant min-h-11 px-6 text-sm font-medium ${f === filter ? "font-bold" : "[--slant-bg:transparent] [--slant-line:var(--color-ink)] hover:[--slant-bg:#fff]"}`}>{f}</button>
        ))}
      </div>
      <div className="ml-4 bg-white py-5 shadow-card md:ml-11 lg:mx-16">
        <Rail key={filter} label="New tees" outset={64} className="animate-pop gap-5 px-4 [scroll-padding-inline:16px] md:gap-7 lg:px-6 lg:[scroll-padding-inline:24px]">
          <li className="flex w-40 flex-col items-center justify-center text-center md:w-44" aria-live="polite">
            <span className="hidden font-display text-2xl font-bold md:block">Just in</span>
            <span className="font-display text-7xl font-black italic leading-none tabular-nums">{items.length}</span>
            <span className="mt-2 text-lg leading-tight">new {items.length === 1 ? "design" : "designs"} just landed</span>
            <Link href="/new" className="shop-link mt-5">Shop now</Link>
          </li>
          {items.map((p) => <li key={p.id} className="w-[43vw] max-w-[190px] md:w-[190px]"><ProductCard product={p} /></li>)}
        </Rail>
      </div>
    </section>
  );
}
