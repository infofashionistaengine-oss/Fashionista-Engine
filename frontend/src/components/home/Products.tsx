"use client";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { totalStock, type Product } from "@/data/catalog";
import { useShop } from "@/lib/shop";
import { ProductCard } from "../shop/ProductCard";

const inStockFirst = (list: Product[]) => list.toSorted((a, b) => Number(!totalStock(a)) - Number(!totalStock(b)));

/** New tees in a row that slides with the arrows, a swipe, a trackpad or the Tab key */
export function NewArrivals() {
  const { products } = useShop();
  const list = inStockFirst(products.filter((p) => p.isActive && p.isNew));
  const rail = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  function look() {
    const el = rail.current;
    if (!el) return;
    const room = el.scrollWidth - el.clientWidth;
    const seen = Math.min(1, el.clientWidth / el.scrollWidth);
    if (bar.current) Object.assign(bar.current.style, { width: `${seen * 100}%`, transform: `translateX(${room > 0 ? (el.scrollLeft / room) * (1 / seen - 1) * 100 : 0}%)` });
    const next = { start: el.scrollLeft < 8, end: el.scrollLeft > room - 8 };
    setEdge((old) => (old.start === next.start && old.end === next.end ? old : next));
  }
  useEffect(() => {
    const watch = new ResizeObserver(look);
    watch.observe(rail.current!);
    return () => watch.disconnect();
  }, [list.length]);
  const go = (way: 1 | -1) => rail.current?.scrollBy({ left: way * rail.current.clientWidth * 0.8 });

  if (!list.length) return null;
  return (
    <section aria-labelledby="new-title" className="border-t border-fg/20 py-10 lg:py-12">
      <div className="wrap reveal mb-6 flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Just in</p><h2 id="new-title" className="poster mt-2 text-6xl">New arrivals</h2></div>
        <div className="flex items-center gap-2">
          <Link href="/shop?new=1" className="link mr-3 flex min-h-11 items-center">See all</Link>
          {([[-1, "Earlier tees", ArrowLeft, edge.start], [1, "More tees", ArrowRight, edge.end]] as const).map(([way, label, Icon, off]) => (
            <button key={way} type="button" aria-label={label} aria-disabled={off} onClick={() => go(way)} className={`icon-btn border transition ${off ? "border-line text-dim/60" : "border-fg/70 hover:border-red hover:bg-red hover:text-white"}`}><Icon className="size-5" /></button>
          ))}
        </div>
      </div>
      <ul ref={rail} onScroll={look} className="rail wrap scroll-px-5 gap-3 py-2 motion-safe:scroll-smooth md:scroll-px-9 md:gap-4 xl:scroll-px-14">
        {list.map((p) => <li key={p.id} className="w-[64vw] max-w-[270px] lg:w-[clamp(220px,19vw,320px)] lg:max-w-none"><ProductCard product={p} /></li>)}
      </ul>
      <div className="wrap mt-5"><span aria-hidden className="block h-0.5 overflow-hidden bg-line"><span ref={bar} className="block h-full w-1/3 bg-red" /></span></div>
    </section>
  );
}

/** Eight tees at a time, by collection */
export function ShopGrid() {
  const { products, collections } = useShop();
  const [tab, setTab] = useState("");
  const live = products.filter((p) => p.isActive);
  const tabs = [{ slug: "", name: "All tees" }, ...collections.filter((c) => live.some((p) => p.collection === c.slug))];
  const mine = inStockFirst(live.filter((p) => !tab || p.collection === tab));
  // "All tees" shows a mix: the first tees of every collection in turn
  const mixed = tab ? mine : mine.map((p) => ({ p, turn: mine.filter((x) => x.collection === p.collection).indexOf(p) })).sort((a, b) => a.turn - b.turn).map((x) => x.p);
  if (!live.length) return null;
  return (
    <section aria-labelledby="grid-title" className="wrap py-10 lg:py-14">
      <div className="reveal mb-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div><p className="eyebrow">Shop the range</p><h2 id="grid-title" className="poster mt-2 text-6xl">Find your tee</h2></div>
        <div role="group" aria-label="Collection" className="rail -mx-5 max-w-[100vw] scroll-px-2 gap-1 px-2 md:mx-0 md:px-0">
          {tabs.map((c) => (
            <button key={c.slug} type="button" aria-pressed={tab === c.slug} onClick={() => setTab(c.slug)} className={`tall relative min-h-11 whitespace-nowrap px-3 text-lg font-light tracking-wider transition-colors after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:origin-left after:bg-red after:transition-transform after:duration-300 ${tab === c.slug ? "text-flame" : "after:scale-x-0 hover:text-flame hover:after:scale-x-100"}`}>{c.name}</button>
          ))}
        </div>
      </div>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
        {mixed.slice(0, 8).map((p, i) => <li key={`${tab}/${p.id}`} className="animate-rise" style={{ animationDelay: `${i * 45}ms` }}><ProductCard product={p} /></li>)}
      </ul>
      <p className="mt-8 text-center"><Link href={tab ? `/collections/${tab}` : "/shop"} className="btn">See all {mine.length} {mine.length === 1 ? "tee" : "tees"}<ArrowRight /></Link></p>
    </section>
  );
}
