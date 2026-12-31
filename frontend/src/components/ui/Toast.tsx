"use client";
import { Check } from "lucide-react";
import Link from "next/link";
import { useShop } from "@/lib/shop";
import { Thumb } from "../shop/BagLines";

export function Toast() {
  const { toast, products } = useShop();
  return (
    <div role="status" className="no-print pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex justify-center px-4 lg:bottom-8">
      {toast && (
        <div key={toast.id} style={{ animation: `pop 0.28s var(--ease-out-soft), leave 0.25s ${toast.ms - 250}ms forwards` }} className="relative overflow-hidden border-l-4 border-red bg-fg font-medium text-bg shadow-lift">
          {toast.line ? (
            <div className="pointer-events-auto flex items-center gap-4 py-2.5 pl-2.5 pr-3">
              <Thumb item={toast.line} products={products} className="w-14" />
              <p><span className="flex items-center gap-2"><Check aria-hidden className="size-5 shrink-0 text-red [&_path]:animate-draw" strokeWidth={3} />{toast.text}</span><span className="block text-[15px] font-normal text-bg/75">{toast.line.colour}, size {toast.line.size}, qty {toast.line.quantity}</span></p>
              <Link href="/bag" className="label flex min-h-11 items-center px-2 text-red underline underline-offset-4">View bag</Link>
            </div>
          ) : <p className="px-5 py-3">{toast.text}</p>}
          {toast.line && <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-red" style={{ animation: `grow-x ${toast.ms}ms linear reverse forwards` }} />}
        </div>
      )}
    </div>
  );
}
