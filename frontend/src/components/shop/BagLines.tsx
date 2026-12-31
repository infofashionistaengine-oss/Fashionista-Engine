"use client";
import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { colours, money, teeOf, type Product } from "@/data/catalog";
import type { Coupon, OrderItem } from "@/data/seed";
import { rules } from "@/data/site";
import { priceOf, quote, removeLine, setQuantity, stockOf, useShop, type BagLine } from "@/lib/shop";
import { Tee } from "../art/Tee";
import { Quantity } from "../ui/form";

/** Small picture of a bag line or an order item */
export function Thumb({ item, products, className = "w-20" }: { item: Pick<OrderItem, "productId" | "colour" | "design">; products: Product[]; className?: string }) {
  const p = products.find((x) => x.id === item.productId);
  return <span className={`wall block shrink-0 self-start p-1.5 ${className}`}>{item.design ? <Tee {...item.design.tee} className="w-full" /> : p ? <Tee {...teeOf(p, item.colour)} className="w-full" /> : <Tee color={colours[item.colour].hex} className="w-full" />}</span>;
}

export function BagLines() {
  const { bag, products } = useShop();
  return (
    <ul className="panel divide-y divide-line">
      {bag.map((l) => <Line key={l.key} line={l} products={products} />)}
    </ul>
  );
}

function Line({ line: l, products }: { line: BagLine; products: Product[] }) {
  const p = products.find((x) => x.id === l.productId);
  const name = l.design ? "Your custom tee" : p?.name ?? "This tee";
  const left = stockOf(l, products);
  const price = priceOf(l, products);
  const [leaving, setLeaving] = useState(false);
  return (
    <li className={`grid transition-all duration-250 ease-out-soft ${leaving ? "-translate-x-6 grid-rows-[0fr] opacity-0" : "grid-rows-[1fr]"}`}><div className="min-h-0 overflow-hidden"><div className="flex gap-4 p-4 md:gap-6 md:p-5">
      <Thumb item={l} products={products} className="w-24 md:w-32" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex justify-between gap-4">
          <h2 className="tall text-xl font-medium md:text-2xl">{l.design ? name : <Link href={`/tee/${l.productId}`} className="hover:text-flame">{name}</Link>}</h2>
          <p className="font-semibold">{money(price * l.quantity)}</p>
        </div>
        <p className="text-dim">{l.colour}, size {l.size}{l.design && <span className="block">{l.design.summary}</span>}</p>
        {left < l.quantity && <p className="text-flame">{left === 0 ? "This size just sold out. Please remove it." : `Only ${left} left. Please lower the quantity.`}</p>}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
          <Quantity name={name} value={l.quantity} max={Math.min(rules.maxPerLine, left)} onChange={(n) => setQuantity(l.key, n)} />
          <button type="button" aria-label={`Remove ${name}`} disabled={leaving} onClick={() => { setLeaving(true); setTimeout(() => removeLine(l.key), 230); }} className="flex min-h-11 items-center gap-2 text-[15px] text-dim hover:text-flame"><Trash2 className="size-4" />Remove</button>
        </div>
      </div>
    </div></div></li>
  );
}

export function Totals({ coupon }: { coupon?: Coupon }) {
  const { bag, products } = useShop();
  return <TotalRows {...quote(bag, products, coupon)} code={coupon?.code} />;
}
export function TotalRows({ subtotal, discount, shipping, total, code }: ReturnType<typeof quote> & { code?: string }) {
  return (
    <dl className="grid grid-cols-[1fr_auto] gap-y-2.5">
      <dt className="text-dim">Subtotal</dt><dd className="text-right">{money(subtotal)}</dd>
      {discount > 0 && <><dt className="text-dim">Discount{code && ` (${code})`}</dt><dd className="text-right text-ok">−{money(discount)}</dd></>}
      <dt className="text-dim">Delivery</dt><dd className="text-right">{shipping ? money(shipping) : "Free"}</dd>
      <dt className="mt-1 border-t border-line pt-3 text-lg font-semibold">Total</dt><dd className="mt-1 border-t border-line pt-3 text-right text-lg font-semibold">{money(total)}</dd>
    </dl>
  );
}
