"use client";
import { Check } from "lucide-react";
import type { Order } from "@/data/seed";
import { dayTime, PATH } from "@/lib/shop";
import { STATUS_TEXT } from "../ui/bits";

/** What has happened to an order, and what comes next. Steps keep their place, so a change fills in or empties smoothly. */
export function Timeline({ order }: { order: Order }) {
  const ahead = PATH.includes(order.status) ? PATH.slice(PATH.indexOf(order.status) + 1) : order.status === "PENDING_PAYMENT" ? PATH : [];
  return (
    <ol className="grid">
      {[...order.history.map((h) => ({ ...h, done: true })), ...ahead.map((status) => ({ status, at: "", done: false }))].map((h, i, all) => (
        <li key={i} className="relative flex gap-4 pb-6 last:pb-0">
          {i < all.length - 1 && <span aria-hidden className="absolute bottom-0 left-[13px] top-7 w-0.5 bg-line"><span className={`block h-full origin-top bg-red transition-transform duration-500 ease-out-soft ${all[i + 1].done ? "" : "scale-y-0"}`} /></span>}
          <span aria-hidden className={`grid size-7 shrink-0 place-items-center rounded-full border-2 transition-colors delay-100 duration-300 ${h.done ? "border-red bg-red text-white" : "border-line"}`}>{h.done && <Check className="size-4 [&_path]:animate-draw" />}</span>
          <p className={`transition-colors duration-300 ${h.done ? "" : "text-dim"}`}><b className="block font-medium">{STATUS_TEXT[h.status][0]}</b><span className="text-[15px] text-dim">{h.done ? dayTime(h.at) : "Not yet"}</span></p>
        </li>
      ))}
    </ol>
  );
}
