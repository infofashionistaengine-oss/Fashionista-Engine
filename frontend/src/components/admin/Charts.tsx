"use client";
import { useState } from "react";
import { money } from "@/data/catalog";
import { isSale, type Order } from "@/data/seed";
import { dateKey, day, shortDay } from "@/lib/shop";

/** Sales for each of the last `count` days, ending on the day of the newest order */
export function salesByDay(orders: Order[], count: number) {
  const last = orders.length ? Math.max(...orders.map((o) => Date.parse(dateKey(o.createdAt)))) : Date.parse("2026-12-31");
  return Array.from({ length: count }, (_, i) => {
    const key = new Date(last - (count - 1 - i) * 86_400_000).toISOString().slice(0, 10);
    const mine = orders.filter((o) => isSale(o) && dateKey(o.createdAt) === key);
    return { key, orders: mine.length, total: mine.reduce((n, o) => n + o.total, 0) };
  });
}
const step = (max: number) => { const raw = max / 4 || 1; const p = 10 ** Math.floor(Math.log10(raw)); return p * [1, 2, 2.5, 5, 10].find((m) => m * p >= raw)!; };

/** One series, so no legend. Hover, tap or use the arrow keys to read a day; the same numbers are in the table below. */
export function SalesChart({ days }: { days: ReturnType<typeof salesByDay> }) {
  const [at, setAt] = useState<number>();
  const gap = step(Math.max(...days.map((d) => d.total)) / 100);
  const top = gap * 4;
  const every = Math.ceil(days.length / 7);
  const shown = at === undefined ? undefined : days[at];
  return (
    <figure>
      <div role="group" aria-label={`Sales by day, ${shortDay(days[0].key)} to ${shortDay(days.at(-1)!.key)}. Use the arrow keys to read each day.`} tabIndex={0} onBlur={() => setAt(undefined)} onPointerLeave={() => setAt(undefined)}
        onKeyDown={(e) => { const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (move) { e.preventDefault(); setAt((n) => Math.min(days.length - 1, Math.max(0, n === undefined ? (move > 0 ? 0 : days.length - 1) : n + move))); } }} className="relative h-64 pl-14">
        {[0, 1, 2, 3, 4].map((n) => <div key={n} aria-hidden className={`absolute left-14 right-0 border-t ${n ? "border-line" : "border-edge"}`} style={{ bottom: `${n * 25}%` }}><span className="absolute -top-2.5 right-full mr-2 text-[13px] leading-5 tabular-nums text-dim">{n ? `₹${(gap * n).toLocaleString("en-IN")}` : "0"}</span></div>)}
        <div className="relative flex h-full items-end">
          {days.map((d, i) => (
            <div key={d.key} onPointerEnter={() => setAt(i)} onPointerDown={() => setAt(i)} className="relative flex h-full flex-1 items-end justify-center">
              <span aria-hidden className={`block w-[62%] max-w-6 animate-grow-y rounded-t-[4px] transition-colors ${at === i ? "bg-fg" : "bg-[#e0222d]"}`} style={{ height: `${(d.total / 100 / top) * 100}%`, minHeight: d.total ? 2 : 0, animationDelay: `${Math.min(i, 14) * 25}ms` }} />
            </div>
          ))}
        </div>
        <p role="status" className={shown ? "pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-[4px] border border-edge bg-black px-3 py-2 text-[15px] shadow-lift" : "sr-only"} style={shown ? (at! < days.length / 2 ? { left: `calc(3.5rem + (100% - 3.5rem) * ${(at! + 1) / days.length})` } : { right: `calc((100% - 3.5rem) * ${1 - at! / days.length})` }) : undefined}>
          {shown && <><b className="block font-semibold">{money(shown.total)}</b><span className="text-dim">{day(shown.key)}, {shown.orders} {shown.orders === 1 ? "order" : "orders"}</span></>}
        </p>
      </div>
      <div aria-hidden className="mt-2 flex pl-14 text-[13px] text-dim">{days.map((d, i) => <span key={d.key} className="flex-1 whitespace-nowrap text-center">{(days.length - 1 - i) % every === 0 ? shortDay(d.key) : ""}</span>)}</div>
      <details className="mt-4"><summary className="link w-fit py-2 text-[15px]">Show as a table</summary>
        <div className="mt-2 max-h-72 overflow-y-auto"><table className="table"><thead><tr><th scope="col">Day</th><th scope="col" className="text-right">Orders</th><th scope="col" className="text-right">Sales</th></tr></thead><tbody>{days.map((d) => <tr key={d.key}><td>{day(d.key)}</td><td className="text-right">{d.orders}</td><td className="text-right">{money(d.total)}</td></tr>)}</tbody></table></div></details>
    </figure>
  );
}

/** Ranked list with a thin bar. Every row shows its own number, so it needs no axis. */
export function Ranked({ rows, format }: { rows: { name: string; value: number; note?: string }[]; format: (n: number) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (!rows.length) return <p className="text-dim">Nothing sold in this time.</p>;
  return <ol className="grid gap-4">{rows.map((r) => <li key={r.name}><p className="flex justify-between gap-4"><span>{r.name}{r.note && <span className="text-dim"> {r.note}</span>}</span><b className="font-semibold tabular-nums">{format(r.value)}</b></p><span aria-hidden className="mt-1.5 block h-2 animate-grow-x rounded-r-[4px] bg-[#e0222d] transition-[width] duration-500" style={{ width: `${(r.value / max) * 100}%` }} /></li>)}</ol>;
}

export const Stat = ({ label, value, note }: { label: string; value: string; note?: string }) => <div className="panel p-4 md:p-5"><p className="label text-dim">{label}</p><p className="mt-2 text-3xl font-medium leading-none md:text-4xl">{value}</p>{note && <p className="mt-2 text-[15px] text-dim">{note}</p>}</div>;
