"use client";
import { ArrowLeft, Printer } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { money } from "@/data/catalog";
import { contact } from "@/data/site";
import { PREVIEW, useSession } from "@/lib/session";
import { day, useShop } from "@/lib/shop";
import { Empty, Note } from "../ui/bits";

/** White on purpose: this page is made to be printed or saved as a PDF from the browser. */
export function Invoice({ id }: { id: string }) {
  const { user } = useSession();
  const order = useShop().orders.find((o) => o.id === id && (PREVIEW || user?.role === "ADMIN" || o.email === user?.email));
  const router = useRouter();
  const back = <button type="button" onClick={() => router.back()} className="btn-line btn-small"><ArrowLeft />Back</button>;
  if (!order) return <main id="main" className="wrap grid gap-5 py-12"><div>{back}</div><Empty title="No invoice" text="We can’t find this order." href="/account/orders" cta="See your orders" /></main>;
  return (
    <main id="main" className="mx-auto max-w-[860px] px-4 py-8 print:max-w-none print:p-0">
      <div className="no-print mb-5 grid gap-4"><div className="flex flex-wrap gap-3">{back}<button type="button" onClick={() => window.print()} className="btn btn-small"><Printer />Print or save as PDF</button></div>
        <Note>This is a sample layout, not a tax invoice. It needs the registered business name, address{contact.gstin ? "" : ", GSTIN"}, HSN code and tax split before it can be used. Ask your accountant.</Note></div>
      <article className="bg-white p-6 text-[#141416] md:p-10">
        <header className="flex flex-wrap items-start justify-between gap-6 border-b-4 border-[#d30a16] pb-6">
          <Image src="/brand/fe-logo.png" alt="Fashionista Engine" width={1288} height={402} sizes="240px" loading="eager" className="h-auto w-56" />
          <div className="text-right"><h1 className="poster text-4xl">{contact.gstin ? "Tax invoice" : "Order invoice"}</h1><p className="mt-1">{order.id}</p><p>{day(order.createdAt)}</p></div>
        </header>
        <div className="grid gap-6 py-6 sm:grid-cols-2">
          <div><h2 className="label text-[#5c5c62]">Sold by</h2><p><b>Fashionista Engine</b><br />{contact.address}<br />{contact.email}{contact.gstin && <><br />GSTIN {contact.gstin}</>}</p></div>
          <div><h2 className="label text-[#5c5c62]">Delivered to</h2><p className="break-words"><b>{order.address.name}</b><br />{order.address.line1}<br />{order.address.city}, {order.address.state} {order.address.pincode}<br />+91 {order.address.phone}</p></div>
        </div>
        <div className="overflow-x-auto"><table className="w-full border-collapse text-left">
          <thead><tr className="border-y border-[#141416]">{["Item", "Qty", "Price", "Amount"].map((h, i) => <th key={h} scope="col" className={`label py-2 ${i ? "pl-3 text-right" : ""}`}>{h}</th>)}</tr></thead>
          <tbody>{order.items.map((i, n) => <tr key={n} className="border-b border-[#d9d9dc]"><td className="py-3"><b className="font-semibold">{i.title}</b><br /><span className="text-[15px] text-[#5c5c62]">{i.colour}, size {i.size}</span></td><td className="pl-3 text-right">{i.quantity}</td><td className="pl-3 text-right">{money(i.price)}</td><td className="pl-3 text-right">{money(i.price * i.quantity)}</td></tr>)}</tbody>
        </table></div>
        <dl className="ml-auto mt-5 grid max-w-xs grid-cols-[1fr_auto] gap-y-1.5">
          <dt>Subtotal</dt><dd className="text-right">{money(order.subtotal)}</dd>
          {order.discount > 0 && <><dt>Discount{order.coupon && ` (${order.coupon})`}</dt><dd className="text-right">−{money(order.discount)}</dd></>}
          <dt>Delivery</dt><dd className="text-right">{order.shipping ? money(order.shipping) : "Free"}</dd>
          <dt className="border-t border-[#141416] pt-2 text-lg font-semibold">Total</dt><dd className="border-t border-[#141416] pt-2 text-right text-lg font-semibold">{money(order.total)}</dd>
        </dl>
        <p className="mt-8 border-t border-[#d9d9dc] pt-4 text-[15px] text-[#5c5c62]">{order.paymentMethod === "COD" ? "Cash on delivery" : order.status === "PENDING_PAYMENT" ? "Payment pending" : "Paid online"}. Prices include all taxes.</p>
      </article>
    </main>
  );
}
