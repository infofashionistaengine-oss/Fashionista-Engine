"use client";
import { useState } from "react";
import { money, totalStock } from "@/data/catalog";
import { isSale } from "@/data/seed";
import { dateKey, day, useShop } from "@/lib/shop";
import { Ranked, SalesChart, salesByDay, Stat } from "./Charts";
import { bestSellers, lowStock } from "./Dashboard";
import { DownloadCsv, Head, Tabs } from "./kit";

export function Reports() {
  const { orders, products, collections } = useShop();
  const [span, setSpan] = useState<"7" | "14" | "30">("14");
  const days = salesByDay(orders, Number(span));
  const inSpan = orders.filter((o) => dateKey(o.createdAt) >= days[0].key);
  const sales = inSpan.filter(isSale);
  const total = sales.reduce((n, o) => n + o.total, 0);
  const share = (n: number) => `${inSpan.length ? Math.round((n / inSpan.length) * 100) : 0}%`;
  const byCollection = collections.map((c) => ({ name: c.name, value: sales.flatMap((o) => o.items).filter((i) => products.find((p) => p.id === i.productId)?.collection === c.slug).reduce((n, i) => n + i.price * i.quantity, 0) }));
  const custom = sales.flatMap((o) => o.items).filter((i) => i.design).reduce((n, i) => n + i.price * i.quantity, 0);
  const box = "panel min-w-0 p-5 md:p-6";
  return (
    <>
      <Head title="Reports"><DownloadCsv name={`sales-${span}-days`} rows={() => [["Day", "Orders", "Sales"], ...days.map((d) => [d.key, d.orders, d.total / 100])]} /></Head>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><Tabs label="Time" value={span} onChange={setSpan} options={[["7", "7 days"], ["14", "14 days"], ["30", "30 days"]]} /><p className="text-dim">{day(days[0].key)} to {day(days.at(-1)!.key)}</p></div>
      <div className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Stat label="Sales" value={money(total)} note={`${sales.length} orders`} /><Stat label="Average order" value={money(sales.length ? Math.round(total / sales.length / 100) * 100 : 0)} />
        <Stat label="Cash on delivery" value={share(inSpan.filter((o) => o.paymentMethod === "COD").length)} note="Of all orders" /><Stat label="Cancelled or returned" value={share(inSpan.filter((o) => ["CANCELLED", "RETURN_REQUESTED", "RETURNED", "REFUNDED"].includes(o.status)).length)} note="Of all orders" />
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <section aria-labelledby="r-sales" className={`${box} xl:col-span-2`}><h2 id="r-sales" className="tall mb-5 text-2xl font-medium">Sales by day</h2><SalesChart key={span} days={days} /></section>
        <section aria-labelledby="r-best" className={box}><h2 id="r-best" className="tall mb-5 text-2xl font-medium">Tees sold</h2><Ranked rows={bestSellers(inSpan).slice(0, 8)} format={(n) => String(n)} /></section>
        <section aria-labelledby="r-col" className={box}><h2 id="r-col" className="tall mb-5 text-2xl font-medium">Sales by collection</h2><Ranked rows={[...byCollection, { name: "Custom tees", value: custom }].filter((r) => r.value).sort((a, b) => b.value - a.value)} format={money} /></section>
        <section aria-labelledby="r-stock" className={`${box} xl:col-span-2`}><h2 id="r-stock" className="tall mb-4 text-2xl font-medium">Stock today</h2><dl className="grid gap-4 sm:grid-cols-3">{[["Pieces in stock", products.reduce((n, p) => n + totalStock(p), 0).toLocaleString("en-IN")], ["Worth at shop price", money(products.reduce((n, p) => n + totalStock(p) * p.price, 0))], ["Sizes low or sold out", String(lowStock(products).length)]].map(([k, v]) => <div key={k}><dt className="text-dim">{k}</dt><dd className="mt-1 text-3xl font-medium">{v}</dd></div>)}</dl></section>
      </div>
    </>
  );
}
