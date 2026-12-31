"use client";
import { ChevronDown, RotateCcw, Truck } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { colours, colourStock, firstColour, money, sizes, teeOf, type Colour, type Size } from "@/data/catalog";
import { rules } from "@/data/site";
import { shake } from "@/lib/motion";
import { addToBag, ratingOf, stockOf, useShop } from "@/lib/shop";
import { Tee } from "../art/Tee";
import { PageHead, Stars } from "../ui/bits";
import { Quantity } from "../ui/form";
import { AddToBag } from "./AddToBag";
import { Like } from "./Like";
import { ProductGrid, SoldOut } from "./ProductCard";
import { Reviews } from "./Reviews";

const views = ["Front", "Close-up", "Back"] as const;

export function ProductPage({ id }: { id: string }) {
  const { products, collections, reviews } = useShop();
  const p = products.find((x) => x.id === id && x.isActive);
  const [picked, setPicked] = useState<Colour>();
  const [size, setSize] = useState<Size>();
  const [quantity, setQuantity] = useState(1);
  const [view, setView] = useState<(typeof views)[number]>("Front");
  const [error, setError] = useState("");
  const picture = useRef<HTMLDivElement>(null);
  const sizeRow = useRef<HTMLDivElement>(null);

  if (!p) return <PageHead eyebrow="Shop" title="Not available">This tee is no longer in the shop. <Link href="/shop" className="link text-fg">See all tees</Link></PageHead>;

  const colour = picked ?? firstColour(p);
  const left = size ? stockOf({ productId: p.id, colour, size }, products) : undefined;
  const others = p.colours.filter((c) => c !== colour && colourStock(p, c));
  const gone = colourStock(p, colour) === 0; // this colour is sold out in every size
  const pick = (c: Colour) => { setPicked(c); setQuantity(1); setError(""); };
  const swatch = (c: Colour) => <span className="size-8 rounded-full border border-fg/50" style={{ backgroundColor: colours[c].hex }} />;
  const collection = collections.find((c) => c.slug === p.collection);
  const { count, average } = ratingOf(reviews, p.id);
  const related = [...products.filter((x) => x.isActive && x.id !== p.id && x.collection === p.collection), ...products.filter((x) => x.isActive && x.collection !== p.collection)].slice(0, 4);

  const garment = (v: (typeof views)[number], className: string) => {
    const spec = teeOf(p, colour);
    if (v === "Back") return <Tee {...spec} shape={p.shape === "regular" ? "back" : "oversized"} print={undefined} polo={false} className={className} />;
    return <Tee {...spec} className={`${className} ${v === "Close-up" ? "origin-[50%_34%] scale-[1.9]" : ""}`} />;
  };

  return (
    <>
      <nav aria-label="Breadcrumb" className="wrap pt-6 text-[15px] text-dim">
        <Link href="/shop" className="hover:text-fg">Shop</Link> / {collection && <><Link href={`/collections/${collection.slug}`} className="hover:text-fg">{collection.name}</Link> / </>}<span className="text-fg">{p.name}</span>
      </nav>

      <div className="wrap grid gap-8 py-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(340px,1fr)] lg:gap-12">
        <div className="flex flex-col gap-3 lg:sticky lg:top-6 lg:h-fit xl:flex-row-reverse">
          <div ref={picture} role="img" aria-label={`${p.name} in ${colour}, ${view.toLowerCase()} view${gone ? ", sold out" : ""}`} className="wall relative aspect-square flex-1 overflow-hidden border border-line">
            <div key={`${colour} ${view === "Back"}`} className={`absolute inset-0 animate-fade ${gone ? "opacity-45 grayscale" : ""}`}>{garment(view, "absolute inset-0 m-auto w-[86%] transition-transform duration-500 ease-out-soft")}</div>
            {gone && <SoldOut key={colour} className="text-6xl md:text-7xl" />}
          </div>
          <div className="flex gap-3 xl:flex-col">
            {views.map((v) => (
              <button key={v} type="button" aria-label={`${v} view`} aria-pressed={view === v} onClick={() => setView(v)} className={`wall relative aspect-square w-20 overflow-hidden border-2 transition-colors xl:w-24 ${view === v ? "border-red" : "border-line hover:border-fg"}`}>{garment(v, "absolute inset-0 m-auto w-[84%]")}</button>
            ))}
          </div>
        </div>

        <div>
          <p className="eyebrow">{collection?.name}</p>
          <h1 className="poster mt-2 text-5xl md:text-7xl">{p.name}</h1>
          {count > 0 && <a href="#reviews" className="mt-3 flex w-fit items-center gap-2 text-dim hover:text-fg"><Stars rating={average} />{average.toFixed(1)} ({count} {count === 1 ? "review" : "reviews"})</a>}
          <p className="mt-4 text-3xl font-semibold">{money(p.price)}</p>
          <p className="text-[15px] text-dim">Price includes all taxes.</p>
          <p className="mt-4 max-w-[52ch] text-lg">{p.description}</p>

          <fieldset className="mt-6">
            <legend className="mb-2 font-medium">Colour: <span className="font-normal text-dim">{colour}</span></legend>
            <div className="flex flex-wrap gap-2">
              {p.colours.map((c) => { const none = !colourStock(p, c); return <button key={c} type="button" aria-label={none ? `${c}, sold out` : c} aria-pressed={c === colour} onClick={() => pick(c)} className={`relative grid size-11 place-items-center rounded-full border-2 transition duration-200 active:scale-90 ${c === colour ? "border-red" : "border-transparent hover:border-edge"}`}>{swatch(c)}{none && <span aria-hidden className="absolute h-0.5 w-10 -rotate-45 bg-fg shadow-[0_0_0_1px_#000]" />}</button>; })}
            </div>
          </fieldset>

          <fieldset className="mt-6">
            <legend className="mb-2 flex w-full justify-between font-medium">Size <Link href="/size-guide" className="link font-normal">Size guide</Link></legend>
            <div ref={sizeRow} className="flex flex-wrap gap-2">
              {sizes.map((s) => {
                const n = stockOf({ productId: p.id, colour, size: s }, products);
                return <button key={s} type="button" disabled={!n} aria-label={n ? s : `${s}, sold out`} aria-pressed={s === size} onClick={() => { setSize(s); setQuantity(1); setError(""); }} className={`label h-12 min-w-14 rounded-[4px] border px-3 text-lg transition duration-150 enabled:active:scale-95 ${s === size && n ? "border-red bg-red text-white" : n ? "border-edge hover:border-fg" : "struck border-line text-dim"}`}>{s}</button>;
              })}
            </div>
            <p role="status" className={`mt-2 min-h-6 text-[15px] ${error || left === 0 ? "text-flame" : left && left <= rules.lowStock ? "text-warn" : "text-dim"}`}>{error || (gone ? "" : left === undefined ? (sizes.some((s) => !p.stock[`${colour}/${s}`]) ? "Crossed-out sizes are sold out in this colour." : "") : left === 0 ? `Size ${size} is sold out in ${colour}. Pick another size or colour.` : left <= rules.lowStock ? `Only ${left} left` : "In stock")}</p>
          </fieldset>

          {gone ? (
            <div role="status" className="mt-2 animate-pop border-l-2 border-flame bg-flame/10 p-5">
              <p className="tall text-2xl font-medium">{others.length ? `Sold out in ${colour}` : "Sold out"}</p>
              {others.length ? (
                <><p className="mt-1 text-dim">Still in stock in {others.length === 1 ? "one other colour" : "these colours"}:</p>
                  <div className="mt-3 flex flex-wrap gap-2">{others.map((c) => <button key={c} type="button" onClick={() => { pick(c); setTimeout(() => sizeRow.current?.querySelector<HTMLElement>("button:enabled")?.focus({ preventScroll: true })); }} className="flex min-h-11 items-center gap-2.5 rounded-[4px] border border-edge pl-2 pr-4 transition active:scale-95 hover:border-fg">{swatch(c)}{c}</button>)}</div></>
              ) : <p className="mt-1 text-dim">Every colour and size is gone. Your wishlist always shows its current stock, or you can <a href="#more" className="link text-fg">look at similar tees</a>.</p>}
              <Like id={p.id} name={p.name} text={["Save for later", "Saved to wishlist"]} className="btn-line btn-small mt-4" />
            </div>
          ) : (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Quantity name={p.name} value={quantity} max={Math.min(rules.maxPerLine, left || 1)} onChange={setQuantity} />
              {left === 0 ? <button type="button" disabled className="btn-line min-w-52 flex-1 sm:flex-none">Sold out in {size}</button>
                : <AddToBag picture={picture} className="min-w-52 flex-1 sm:flex-none" onAdd={() => {
                  if (size) return addToBag({ productId: p.id, colour, size, quantity }, p.name);
                  setError("Pick a size first.");
                  shake(sizeRow.current);
                  return false;
                }} />}
              <Like id={p.id} name={p.name} className="icon-btn size-12 border border-edge" />
            </div>
          )}

          <ul className="mt-7 grid gap-3 border-y border-line py-5 text-[15px]">
            <li className="flex gap-3"><Truck aria-hidden className="size-5 shrink-0 text-flame" />Free delivery on orders from {money(rules.freeShippingFrom)}. Below that, {money(rules.shippingFee)}.</li>
            <li className="flex gap-3"><RotateCcw aria-hidden className="size-5 shrink-0 text-flame" />Ask for a return within {rules.returnDays} days of delivery.</li>
          </ul>
          {[
            ["Fit", p.shape === "oversized" ? "Wide body and dropped shoulders. Take your usual size for the big look, or one size down for a closer fit." : "Regular fit, true to size. Take one size up if you like it loose."],
            ["Care", "Wash inside out in cold water with similar colours. Dry in shade. Iron on the back of the print, never on it."],
            ["Make it yours", "Want your own words on this shape? The design studio starts with a blank tee."],
          ].map(([title, text]) => (
            <details key={title} className="group border-b border-line">
              <summary className="label flex min-h-13 list-none items-center justify-between text-[17px]">{title}<ChevronDown className="size-5 transition-transform group-open:rotate-180" /></summary>
              <p className="pb-5 text-dim">{text}{title === "Make it yours" && <> <Link href="/customize" className="link text-fg">Open the studio</Link></>}</p>
            </details>
          ))}
        </div>
      </div>

      <Reviews product={p} />

      <section id="more" aria-labelledby="more-title" className="wrap py-14">
        <h2 id="more-title" className="poster mb-6 text-5xl">Goes well with</h2>
        <ProductGrid products={related} />
      </section>
    </>
  );
}
