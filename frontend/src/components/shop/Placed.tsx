"use client";
import { Check } from "lucide-react";
import Link from "next/link";
import { money } from "@/data/catalog";
import { useMe } from "@/lib/session";
import { useShop } from "@/lib/shop";
import { AddressText } from "../account/AddressForm";
import { Empty, Note } from "../ui/bits";
import { TotalRows, Thumb } from "./BagLines";

export function Placed({ id }: { id: string }) {
  const { orders, products } = useShop();
  const me = useMe();
  const order = orders.find((o) => o.id === id && o.email === me.email);
  if (!order) return <div className="wrap py-16"><Empty title="Order not found" text="We can’t find this order in your account." href="/account/orders" cta="See your orders" /></div>;
  return (
    <div className="wrap max-w-[1080px] py-12 lg:py-16">
      <span className="grid size-14 animate-stamp place-items-center rounded-full bg-red"><Check aria-hidden strokeWidth={3} className="size-7 [&_path]:animate-draw" /></span>
      <h1 className="poster animate-rise mt-5 text-6xl md:text-8xl">Order placed</h1>
      <p className="mt-3 text-lg">Thank you, {order.customer}. Your order number is <b className="font-semibold">{order.id}</b>.</p>
      <div className="mt-6"><Note>Preview: this is a sample order. No money was taken and nothing will be shipped.</Note></div>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <ul className="panel grid content-start gap-4 p-5">
          {order.items.map((i, n) => <li key={n} className="flex gap-3"><Thumb item={i} products={products} className="w-16" /><p className="flex-1"><b className="block font-semibold">{i.title}</b><span className="text-[15px] text-dim">{i.colour}, size {i.size}, qty {i.quantity}</span></p><p>{money(i.price * i.quantity)}</p></li>)}
        </ul>
        <div className="panel p-5"><TotalRows {...order} code={order.coupon} /><h2 className="label mb-1 mt-6">Going to</h2><p><AddressText address={order.address} /></p><h2 className="label mb-1 mt-5">Payment</h2><p className="text-dim">{order.paymentMethod === "COD" ? "Cash on delivery" : "Online"}</p></div>
      </div>
      <div className="mt-8 flex flex-wrap gap-3"><Link href={`/account/orders/${order.id}`} className="btn">Track this order</Link><Link href="/shop" className="btn-line">Keep shopping</Link></div>
    </div>
  );
}
