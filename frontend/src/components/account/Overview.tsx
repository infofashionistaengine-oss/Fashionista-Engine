"use client";
import { Heart, MapPin, Package, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useMe } from "@/lib/session";
import { useShop } from "@/lib/shop";
import { Empty } from "../ui/bits";
import { OrderCard } from "./Orders";

export function Overview() {
  const { orders, returns, wishlist, addresses } = useShop();
  const me = useMe();
  const mine = orders.filter((o) => o.email === me.email);
  const boxes = [
    { href: "/account/orders", icon: Package, count: mine.length, label: "Orders" },
    { href: "/account/returns", icon: RotateCcw, count: returns.filter((r) => mine.some((o) => o.id === r.orderId)).length, label: "Returns" },
    { href: "/account/wishlist", icon: Heart, count: wishlist.length, label: "Saved tees" },
    { href: "/account/addresses", icon: MapPin, count: addresses.length, label: "Addresses" },
  ];
  return (
    <>
      <h1 className="poster text-5xl md:text-7xl">Good to see you{me.name && <>,<span className="block">{me.name.split(" ")[0]}</span></>}</h1>
      <ul className="mt-7 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {boxes.map(({ href, icon: Icon, count, label }) => <li key={href}><Link href={href} className="panel flex items-center justify-between p-4 transition-colors hover:border-red md:p-5"><span><span className="block text-4xl font-light leading-none">{count}</span><span className="label mt-2 block text-dim">{label}</span></span><Icon aria-hidden className="size-8 text-flame" strokeWidth={1.3} /></Link></li>)}
      </ul>
      <div className="mb-4 mt-10 flex items-end justify-between gap-4"><h2 className="tall text-3xl font-medium">Latest orders</h2>{mine.length > 0 && <Link href="/account/orders" className="link flex min-h-11 items-center">See all</Link>}</div>
      {mine.length ? <ul className="grid gap-4">{mine.slice(0, 2).map((o) => <li key={o.id}><OrderCard order={o} /></li>)}</ul> : <Empty title="No orders yet" text="Your orders and where they are will show here." href="/shop" cta="Go to the shop" />}
      <div className="wall mt-8 flex flex-wrap items-center justify-between gap-5 border border-line p-6"><p><b className="tall block text-3xl font-medium">Got an idea for a tee?</b>Put your own words or artwork on one.</p><Link href="/customize" className="btn">Open the studio</Link></div>
    </>
  );
}
