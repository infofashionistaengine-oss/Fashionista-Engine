"use client";
import { FileText } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { money, skuOf } from "@/data/catalog";
import { STATUSES, type Order, type OrderStatus } from "@/data/seed";
import { dateKey, dayTime, shortDay, useShop } from "@/lib/shop";
import { AddressText } from "../account/AddressForm";
import { Timeline } from "../account/Timeline";
import { Thumb, TotalRows } from "../shop/BagLines";
import { Empty, STATUS_TEXT } from "../ui/bits";
import { DownloadCsv, Head, SearchField, TableBox, Tabs } from "./kit";
import { ReturnActions } from "./Returns";
import { NextStep, StatusMenu } from "./StatusMenu";

const pay = (o: Order) => (o.paymentMethod === "COD" ? "Cash on delivery" : "Online");

export function Orders({ start }: { start: string }) {
  const { orders } = useShop();
  const [status, setStatus] = useState<OrderStatus | "ALL">((STATUSES as readonly string[]).includes(start) ? (start as OrderStatus) : "ALL");
  const [q, setQ] = useState("");
  const words = q.trim().toLowerCase();
  const list = orders.filter((o) => (status === "ALL" || o.status === status) && (!words || `${o.id} ${o.customer} ${o.email} ${o.address.phone} ${o.address.city}`.toLowerCase().includes(words)));
  return (
    <>
      <Head title="Orders"><SearchField label="Order, name, email, phone" value={q} onChange={setQ} /><DownloadCsv name="orders" rows={() => [["Order", "Date", "Customer", "Email", "Status", "Payment", "Subtotal", "Discount", "Delivery", "Total"], ...list.map((o) => [o.id, dateKey(o.createdAt), o.customer, o.email, STATUS_TEXT[o.status][0], pay(o), o.subtotal / 100, o.discount / 100, o.shipping / 100, o.total / 100])]} /></Head>
      <div className="mb-5"><Tabs label="Status" value={status} onChange={setStatus} options={[["ALL", "All", orders.length], ...STATUSES.map((s): [OrderStatus, string, number] => [s, STATUS_TEXT[s][0], orders.filter((o) => o.status === s).length]).filter(([s, , n]) => n || s === status)]} /></div>
      <TableBox label="Orders" head={["Order", "Date", "Customer", ["Tees", "text-right"], ["Total", "text-right"], "Payment", "Status"]} empty="No orders match.">
        {list.map((o) => <tr key={o.id} className="hover:bg-panel-2"><td><Link href={`/admin/orders/${o.id}`} className="link inline-flex min-h-11 items-center whitespace-nowrap font-medium">{o.id}</Link></td><td className="whitespace-nowrap">{shortDay(o.createdAt)}</td><td>{o.customer}<span className="block text-dim">{o.address.city}</span></td><td className="text-right">{o.items.reduce((n, i) => n + i.quantity, 0)}</td><td className="text-right">{money(o.total)}</td><td className="whitespace-nowrap">{pay(o)}</td><td><StatusMenu order={o} /></td></tr>)}
      </TableBox>
    </>
  );
}

export function OrderDetail({ id }: { id: string }) {
  const { orders, products, returns } = useShop();
  const o = orders.find((x) => x.id === id);
  if (!o) return <><Head title="Order" back={["/admin/orders", "All orders"]} /><Empty title="Order not found" text={`There is no order ${id}.`} /></>;
  const request = returns.find((r) => r.orderId === o.id);
  return (
    <>
      <Head title={o.id} back={["/admin/orders", "All orders"]}><Link href={`/invoice/${o.id}`} className="btn-line btn-small"><FileText />Invoice</Link><NextStep order={o} /></Head>
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2"><span aria-hidden className="label text-dim">Status</span><StatusMenu order={o} big /><p className="text-dim">Placed {dayTime(o.createdAt)}</p></div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="grid min-w-0 content-start gap-5">
          {request?.status === "REQUESTED" && <section aria-label="Return request" className="rounded-[4px] border border-warn bg-warn/10 p-5"><h2 className="tall text-xl font-medium">Return requested</h2><p className="mb-4 mt-1">{request.reason}{request.note && `. “${request.note}”`}</p><ReturnActions request={request} /></section>}
          <TableBox label="Items" head={["Item", "SKU", ["Qty", "text-right"], ["Price", "text-right"], ["Amount", "text-right"]]} empty="No items.">
            {o.items.map((i, n) => <tr key={n}><td><span className="flex min-w-52 items-center gap-3"><Thumb item={i} products={products} className="w-14" /><span><b className="font-medium">{i.title}</b><span className="block text-dim">{i.colour}, {i.size}{i.design && <span className="block break-words">{i.design.summary}</span>}</span></span></span></td><td className="whitespace-nowrap text-dim">{i.design ? "Made to order" : skuOf({ id: i.productId }, i.colour, i.size)}</td><td className="text-right">{i.quantity}</td><td className="text-right">{money(i.price)}</td><td className="text-right">{money(i.price * i.quantity)}</td></tr>)}
          </TableBox>
          <div className="grid gap-5 md:grid-cols-2">
            <section className="panel p-5"><h2 className="label mb-2">Customer</h2><p>{o.customer}</p><a href={`mailto:${o.email}`} className="link break-words">{o.email}</a><h2 className="label mb-2 mt-5">Deliver to</h2><p className="break-words"><AddressText address={o.address} /></p></section>
            <section className="panel p-5"><h2 className="label mb-2">Payment: {pay(o)}</h2><TotalRows {...o} code={o.coupon} /></section>
          </div>
        </div>
        <section aria-label="Progress" className="panel h-fit p-5">
          <Timeline order={o} />
          {o.changes && <details className="mt-5 border-t border-line pt-2"><summary className="link w-fit py-2 text-[15px]">All changes ({o.changes.length})</summary><ul className="grid gap-2 pt-1 text-[15px]">{o.changes.map((c, i) => <li key={i}>{STATUS_TEXT[c.from][0]} to {STATUS_TEXT[c.to][0].toLowerCase()}<span className="block text-dim">{dayTime(c.at)}</span></li>).reverse()}</ul></details>}
        </section>
      </div>
    </>
  );
}
