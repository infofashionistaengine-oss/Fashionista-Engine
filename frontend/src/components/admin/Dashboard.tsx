"use client";
import Link from "next/link";
import { money, sizes, type Product } from "@/data/catalog";
import { isSale, type Order } from "@/data/seed";
import { rules } from "@/data/site";
import { shortDay, useShop } from "@/lib/shop";
import { StatusPill } from "../ui/bits";
import { Ranked, SalesChart, salesByDay, Stat } from "./Charts";
import { Head, TableBox } from "./kit";

export const lowStock = (products: Product[]) => products.filter((p) => p.isActive).flatMap((p) => p.colours.flatMap((c) => sizes.map((s) => ({ product: p, colour: c, size: s, left: p.stock[`${c}/${s}`] ?? 0 })))).filter((x) => x.left <= rules.lowStock).sort((a, b) => a.left - b.left);
export function bestSellers(orders: Order[]) {
  const sold = new Map<string, number>();
  for (const o of orders.filter(isSale)) for (const i of o.items) sold.set(i.title, (sold.get(i.title) ?? 0) + i.quantity);
  return [...sold].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}

const Box = ({ title, link, children }: { title: string; link?: [string, string]; children: React.ReactNode }) => <section aria-label={title} className="panel min-w-0 p-5 md:p-6"><div className="mb-5 flex items-center justify-between gap-4"><h2 className="tall text-2xl font-medium">{title}</h2>{link && <Link href={link[0]} className="link flex min-h-11 items-center text-[15px]">{link[1]}</Link>}</div>{children}</section>;

export function Dashboard() {
  const { orders, products, returns, enquiries } = useShop();
  const days = salesByDay(orders, 14);
  const from = days[0].key;
  const total = days.reduce((n, d) => n + d.total, 0);
  const count = days.reduce((n, d) => n + d.orders, 0);
  const low = lowStock(products);
  const todo = [
    { href: "/admin/orders?status=CONFIRMED", count: orders.filter((o) => o.status === "CONFIRMED").length, text: ["order to pack", "orders to pack"] },
    { href: "/admin/orders?status=PACKED", count: orders.filter((o) => o.status === "PACKED").length, text: ["order to ship", "orders to ship"] },
    { href: "/admin/returns", count: returns.filter((r) => r.status === "REQUESTED").length, text: ["return to check", "returns to check"] },
    { href: "/admin/enquiries", count: enquiries.filter((e) => !e.done).length, text: ["enquiry to answer", "enquiries to answer"] },
  ];
  return (
    <>
      <Head title="Dashboard" />
      <ul className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">{todo.map((t) => <li key={t.href}><Link href={t.href} className={`flex h-full min-h-16 items-center gap-3 rounded-[4px] border px-4 py-3 transition-colors hover:border-fg ${t.count ? "border-red bg-red/15" : "border-line"}`}><b className="text-3xl font-medium">{t.count}</b><span className="leading-tight">{t.text[t.count === 1 ? 0 : 1]}</span></Link></li>)}</ul>
      <div className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Stat label="Sales" value={money(total)} note="Last 14 days" /><Stat label="Orders" value={String(count)} note="Without cancelled and refunded" />
        <Stat label="Average order" value={money(count ? Math.round(total / count / 100) * 100 : 0)} note="Last 14 days" /><Stat label="Low or sold out" value={String(low.length)} note={`Sizes with ${rules.lowStock} or fewer left`} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Box title="Sales by day" link={["/admin/reports", "Open reports"]}><SalesChart days={days} /></Box>
        <Box title="Best sellers"><Ranked rows={bestSellers(orders.filter((o) => o.createdAt.slice(0, 10) >= from)).slice(0, 6)} format={(n) => `${n} sold`} /></Box>
        <section aria-label="Latest orders" className="min-w-0"><div className="mb-3 flex items-center justify-between"><h2 className="tall text-2xl font-medium">Latest orders</h2><Link href="/admin/orders" className="link flex min-h-11 items-center text-[15px]">All orders</Link></div>
          <TableBox label="Latest orders" head={["Order", "Customer", "Date", ["Total", "text-right"], "Status"]} empty="No orders yet.">{orders.slice(0, 6).map((o) => <tr key={o.id}><td><Link href={`/admin/orders/${o.id}`} className="link font-medium">{o.id}</Link></td><td>{o.customer}</td><td className="whitespace-nowrap">{shortDay(o.createdAt)}</td><td className="text-right">{money(o.total)}</td><td><StatusPill status={o.status} /></td></tr>)}</TableBox></section>
        <Box title="Running low" link={["/admin/stock?low=1", "Update stock"]}><ul className="divide-y divide-line">{low.slice(0, 7).map((x) => <li key={`${x.product.id}${x.colour}${x.size}`} className="flex items-center justify-between gap-4 py-2.5"><span>{x.product.name}<span className="block text-[15px] text-dim">{x.colour}, {x.size}</span></span><b className={`whitespace-nowrap font-semibold ${x.left ? "text-warn" : "text-flame"}`}>{x.left ? `${x.left} left` : "Sold out"}</b></li>)}</ul></Box>
      </div>
    </>
  );
}
