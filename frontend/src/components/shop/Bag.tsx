"use client";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { money } from "@/data/catalog";
import { rules } from "@/data/site";
import { quote, stockOf, useShop } from "@/lib/shop";
import { Empty } from "../ui/bits";
import { BagLines, Totals } from "./BagLines";
import { ProductGrid } from "./ProductCard";

export function Bag() {
  const { bag, products, wishlist } = useShop();
  const { subtotal, shipping } = quote(bag, products);
  const blocked = bag.some((l) => stockOf(l, products) < l.quantity);
  const saved = products.filter((p) => p.isActive && wishlist.includes(p.id)).slice(0, 4);
  return (
    <div className="wrap pb-16">
      {bag.length === 0 ? <Empty title="Your bag is empty" text="Pick a tee from the shop, or design one with your own words." href="/shop" cta="Go to the shop" /> : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
          <BagLines />
          <aside aria-label="Order summary" className="panel h-fit p-5 lg:sticky lg:top-6">
            <h2 className="tall mb-4 text-2xl font-medium">Summary</h2>
            <Totals />
            {shipping > 0 && <p className="mt-4 text-[15px] text-dim">Add {money(rules.freeShippingFrom - subtotal)} more for free delivery.</p>}
            {blocked ? <p className="mt-5 text-flame">Fix the sizes marked in red to go on.</p> : <Link href="/checkout" className="btn mt-5 w-full">Checkout<ArrowRight /></Link>}
            <Link href="/shop" className="link mt-4 flex min-h-11 items-center justify-center">Keep shopping</Link>
          </aside>
        </div>
      )}
      {saved.length > 0 && <section aria-labelledby="saved-title" className="mt-14"><h2 id="saved-title" className="poster mb-6 text-5xl">From your wishlist</h2><ProductGrid products={saved} /></section>}
    </div>
  );
}

export function WishlistItems() {
  const { products, wishlist } = useShop();
  const saved = wishlist.flatMap((id) => products.filter((p) => p.id === id && p.isActive));
  return saved.length ? <><h2 className="sr-only">Saved tees</h2><ProductGrid products={saved} /></> : <Empty title="Nothing saved yet" text="Tap the heart on any tee to keep it here with its current price and stock." href="/shop" cta="Find something" />;
}
