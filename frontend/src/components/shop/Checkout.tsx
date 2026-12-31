"use client";
import { Banknote, CreditCard } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { money } from "@/data/catalog";
import { couponText, type Coupon, type PaymentMethod } from "@/data/seed";
import { rules } from "@/data/site";
import { useMe } from "@/lib/session";
import { checkCoupon, openCodOrders, placeOrder, priceOf, quote, useShop } from "@/lib/shop";
import { AddressForm, AddressText } from "../account/AddressForm";
import { Empty, Note } from "../ui/bits";
import { Thumb, Totals } from "./BagLines";

const Step = ({ n, title, children }: { n: number; title: string; children: React.ReactNode }) => (
  <section aria-labelledby={`step-${n}`} className="panel p-5 md:p-6"><h2 id={`step-${n}`} className="tall mb-4 flex items-center gap-3 text-2xl font-medium"><span aria-hidden className="grid size-8 place-items-center bg-red text-lg text-white">{n}</span>{title}</h2>{children}</section>
);

export function Checkout() {
  const { bag, products, addresses, orders } = useShop();
  const me = useMe();
  const router = useRouter();
  const [picked, setPicked] = useState("");
  const [adding, setAdding] = useState(false);
  const [method, setMethod] = useState<PaymentMethod>("ONLINE");
  const [coupon, setCoupon] = useState<Coupon>();
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);

  if (placing) return <p role="status" className="wrap pb-24 text-lg text-dim">Placing your order…</p>;
  if (!bag.length) return <div className="wrap pb-16"><Empty title="Nothing to check out" text="Your bag is empty. Add a tee first." href="/shop" cta="Go to the shop" /></div>;

  const address = addresses.find((a) => a.id === picked) ?? addresses[0];
  const { subtotal, total } = quote(bag, products, coupon);
  const codFull = openCodOrders(orders, me.email) >= rules.codLimit;
  const options = [
    { id: "ONLINE" as const, icon: CreditCard, title: "Pay online", text: "UPI, cards and net banking", off: false },
    { id: "COD" as const, icon: Banknote, title: "Cash on delivery", text: codFull ? `You already have ${rules.codLimit} of these on the way. Please pay online.` : "Pay the delivery partner", off: codFull },
  ];

  function place() {
    if (!address || adding) return setError("Save a delivery address first.");
    const { id, error } = placeOrder({ email: me.email, address, method, code: coupon?.code });
    if (!id) return setError(error!);
    setPlacing(true);
    router.replace(`/checkout/placed?id=${id}`);
  }

  return (
    <div className="wrap grid gap-6 pb-16 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-8">
      <div className="grid content-start gap-5">
        <Note>Preview: online payment is not connected yet. No money is taken, no email is sent and nothing is shipped.</Note>
        <Step n={1} title="Delivery address">
          {adding || !address ? <AddressForm onSaved={(id) => { setPicked(id); setAdding(false); setError(""); }} onCancel={address && (() => setAdding(false))} /> : (
            <>
              <div role="radiogroup" aria-labelledby="step-1" className="grid gap-3 md:grid-cols-2">
                {addresses.map((a) => (
                  <label key={a.id} className={`flex gap-3 rounded-[4px] border p-4 ${a.id === address.id ? "border-red bg-red/10" : "border-line hover:border-fg"}`}>
                    <input type="radio" name="address" checked={a.id === address.id} onChange={() => setPicked(a.id)} className="check mt-0.5" /><span className="min-w-0 break-words"><AddressText address={a} /></span>
                  </label>
                ))}
              </div>
              <button type="button" onClick={() => setAdding(true)} className="btn-line btn-small mt-4">Add another address</button>
            </>
          )}
        </Step>
        <Step n={2} title="Payment">
          <div role="radiogroup" aria-labelledby="step-2" className="grid gap-3 md:grid-cols-2">
            {options.map(({ id, icon: Icon, title, text, off }) => (
              <label key={id} className={`flex items-start gap-3 rounded-[4px] border p-4 ${method === id ? "border-red bg-red/10" : "border-line hover:border-fg"}`}>
                <input type="radio" name="method" disabled={off} checked={method === id} onChange={() => setMethod(id)} className="check mt-0.5" />
                <span className="flex-1"><b className="font-semibold">{title}</b><span className="block text-[15px] text-dim">{text}</span></span><Icon aria-hidden className="size-6 text-dim" />
              </label>
            ))}
          </div>
        </Step>
      </div>

      <aside aria-label="Order summary" className="panel h-fit p-5 lg:sticky lg:top-6">
        <h2 className="tall mb-4 text-2xl font-medium">Your order</h2>
        <ul className="grid gap-4 border-b border-line pb-5">
          {bag.map((l) => {
            const name = l.design ? "Your custom tee" : products.find((p) => p.id === l.productId)?.name;
            return <li key={l.key} className="flex gap-3"><Thumb item={l} products={products} className="w-16" /><p className="flex-1 text-[15px]"><b className="block text-base font-semibold">{name}</b><span className="text-dim">{l.colour}, size {l.size}, qty {l.quantity}</span></p><p>{money(priceOf(l, products) * l.quantity)}</p></li>;
          })}
        </ul>

        {coupon ? (
          <p className="my-5 flex items-center justify-between gap-3 rounded-[4px] border border-ok/60 px-3 py-2"><span><b>{coupon.code}</b> <span className="text-dim">{couponText(coupon)}</span></span><button type="button" onClick={() => setCoupon(undefined)} className="link min-h-11 text-[15px]">Remove</button></p>
        ) : (
          <form noValidate className="my-5" onSubmit={(e) => { e.preventDefault(); const r = checkCoupon(code, subtotal); setCoupon(r.coupon); setCodeError(r.error ?? ""); }}>
            <label htmlFor="coupon" className="mb-1.5 block font-medium">Coupon code <span className="text-dim">(optional)</span></label>
            <div className="flex gap-2"><input id="coupon" value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setCodeError(""); }} autoComplete="off" aria-invalid={!!codeError} aria-describedby="coupon-note" className="field uppercase" /><button type="submit" disabled={!code.trim()} className="btn-line">Apply</button></div>
            <p id="coupon-note" role="alert" className="mt-1.5 text-sm text-flame empty:hidden">{codeError}</p>
          </form>
        )}
        <Totals coupon={coupon} />
        <p role="alert" className="mt-4 text-flame empty:hidden">{error}</p>
        <button type="button" onClick={place} className="btn mt-5 w-full">Place order, {money(total)}</button>
        <p className="mt-3 text-sm text-dim">Order updates go to {me.email}.</p>
      </aside>
    </div>
  );
}
