"use client";
import { ArrowLeft, FileText } from "lucide-react";
import Link from "next/link";
import { money } from "@/data/catalog";
import type { Order } from "@/data/seed";
import { rules } from "@/data/site";
import { useMe } from "@/lib/session";
import { canCancel, canReturn, day, requestReturn, setOrderStatus, useShop } from "@/lib/shop";
import { Thumb, TotalRows } from "../shop/BagLines";
import { Confirm, Popup } from "../ui/Confirm";
import { Empty, Pill, StatusPill } from "../ui/bits";
import { Area, needed, Select, useForm } from "../ui/form";
import { AddressText } from "./AddressForm";
import { Timeline } from "./Timeline";

export const PageTitle = ({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) => <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><h1 className="poster text-5xl md:text-6xl">{children}</h1>{right}</div>;

export function OrderCard({ order: o }: { order: Order }) {
  const { products } = useShop();
  const pieces = o.items.reduce((n, i) => n + i.quantity, 0);
  return (
    <article className="panel relative flex flex-wrap items-center gap-x-5 gap-y-4 p-4 transition-colors hover:border-red md:p-5">
      <div className="flex gap-2">{o.items.slice(0, 3).map((i, n) => <Thumb key={n} item={i} products={products} className="w-16 md:w-20" />)}</div>
      <div className="min-w-0 flex-1 basis-52"><h2 className="tall text-xl font-medium"><Link href={`/account/orders/${o.id}`} className="after:absolute after:inset-0">{o.id}</Link></h2><p className="text-[15px] text-dim">{day(o.createdAt)}. {pieces} {pieces === 1 ? "tee" : "tees"}, {money(o.total)}</p></div>
      <StatusPill status={o.status} />
    </article>
  );
}

export function Orders() {
  const { orders } = useShop();
  const me = useMe();
  const mine = orders.filter((o) => o.email === me.email);
  return <><PageTitle>My orders</PageTitle>{mine.length ? <ul className="grid gap-4">{mine.map((o) => <li key={o.id}><OrderCard order={o} /></li>)}</ul> : <Empty title="No orders yet" text="Your orders and where they are will show here." href="/shop" cta="Go to the shop" />}</>;
}

const reasons = ["Size does not fit", "Colour looks different", "Print or fabric is damaged", "Wrong tee was sent", "Something else"];

function ReturnForm({ order, close }: { order: Order; close: () => void }) {
  const form = useForm({ reason: "", note: "" }, { reason: needed("Pick a reason."), note: (v, all) => all.reason === "Something else" && !v && "Tell us what went wrong." });
  return (
    <form noValidate onSubmit={form.submit((v) => { requestReturn(order.id, v.reason, v.note); close(); })} className="grid gap-4">
      <p className="text-dim">This is for the whole order. We check the request, then arrange a pickup. Tees must be unworn with their tags on.</p>
      <Select label="Reason" options={[["", "Pick a reason"], ...reasons]} {...form.on("reason")} />
      <Area label="Anything else we should know?" required={form.values.reason === "Something else"} maxLength={500} {...form.on("note")} />
      <button type="submit" className="btn w-fit">Request return</button>
    </form>
  );
}

export function OrderPage({ id }: { id: string }) {
  const { orders, returns, products } = useShop();
  const me = useMe();
  const o = orders.find((x) => x.id === id && x.email === me.email);
  const back = <Link href="/account/orders" className="mb-3 flex min-h-11 w-fit items-center gap-2 text-dim hover:text-fg"><ArrowLeft className="size-4" />All orders</Link>;
  if (!o) return <>{back}<Empty title="Order not found" text="We can’t find this order in your account." /></>;
  const request = returns.find((r) => r.orderId === o.id);
  return (
    <>
      {back}
      <PageTitle right={<StatusPill status={o.status} />}>{o.id}</PageTitle>
      <p className="-mt-3 mb-6 text-dim">Placed on {day(o.createdAt)}. {o.paymentMethod === "COD" ? "Cash on delivery" : "Paid online"}.</p>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-5">
          <ul className="panel divide-y divide-line">
            {o.items.map((i, n) => {
              const live = products.some((p) => p.id === i.productId && p.isActive);
              return (
                <li key={n} className="flex gap-4 p-4 md:p-5"><Thumb item={i} products={products} className="w-20 md:w-24" />
                  <div className="min-w-0 flex-1"><p className="tall text-xl font-medium">{live ? <Link href={`/tee/${i.productId}`} className="hover:text-flame">{i.title}</Link> : i.title}</p><p className="text-dim">{i.colour}, size {i.size}, qty {i.quantity}{i.design && <span className="block break-words">{i.design.summary}</span>}</p>{o.deliveredAt && live && <Link href="/account/reviews" className="link mt-1 inline-flex min-h-11 items-center">Write a review</Link>}</div>
                  <p className="font-semibold">{money(i.price * i.quantity)}</p></li>
              );
            })}
          </ul>
          <div className="flex flex-wrap gap-3">
            {o.status !== "PENDING_PAYMENT" && o.status !== "CANCELLED" && <Link href={`/invoice/${o.id}`} className="btn-line btn-small"><FileText />Invoice</Link>}
            {canCancel(o) && <Confirm button="Cancel order" title={`Cancel ${o.id}?`} text={o.paymentMethod === "ONLINE" && o.status !== "PENDING_PAYMENT" ? "We stop the order and send your money back to the way you paid." : "We stop the order. You have not paid anything yet."} yes="Cancel order" no="Keep order" onYes={() => setOrderStatus(o.id, "CANCELLED", `${o.id} is cancelled`)} />}
            {canReturn(o) && <Popup button="Request a return" title={`Return ${o.id}`}>{(close) => <ReturnForm order={o} close={close} />}</Popup>}
          </div>
          {o.status === "DELIVERED" && !canReturn(o) && <p className="text-[15px] text-dim">{o.items.every((i) => i.design) ? "Custom tees are made for you, so they can’t be returned unless they arrive damaged or wrong." : `The ${rules.returnDays}-day return window for this order has closed.`} <Link href="/contact" className="link">Contact us</Link></p>}
          {request && <div className="panel p-5"><h2 className="label mb-1 flex items-center gap-3">Return {request.id}<ReturnPill status={request.status} /></h2><p className="text-dim">{request.reason}{request.note && `. ${request.note}`}</p></div>}
        </div>
        <div className="grid content-start gap-5">
          <section aria-label="Order progress" className="panel p-5"><Timeline order={o} /></section>
          <section aria-label="Payment and address" className="panel p-5"><TotalRows {...o} code={o.coupon} /><h2 className="label mb-1 mt-6">Going to</h2><p><AddressText address={o.address} /></p></section>
        </div>
      </div>
    </>
  );
}

const RETURN_TEXT = { REQUESTED: ["Waiting for a check", "wait"], APPROVED: ["Approved, refund on the way", "go"], REJECTED: ["Not accepted", "bad"], REFUNDED: ["Refunded", "good"] } as const;
export const ReturnPill = ({ status }: { status: keyof typeof RETURN_TEXT }) => <Pill tone={RETURN_TEXT[status][1]}>{RETURN_TEXT[status][0]}</Pill>;

export function Returns() {
  const { orders, returns } = useShop();
  const me = useMe();
  const mine = returns.filter((r) => orders.some((o) => o.id === r.orderId && o.email === me.email));
  return (
    <>
      <PageTitle>My returns</PageTitle>
      <p className="mb-6 max-w-[60ch] text-dim">To return something, open a delivered order within {rules.returnDays} days. <Link href="/returns" className="link text-fg">Read the return rules</Link></p>
      {mine.length ? (
        <ul className="grid gap-4">{mine.map((r) => <li key={r.id} className="panel relative flex flex-wrap items-center justify-between gap-4 p-5 transition-colors hover:border-red"><div><h2 className="tall text-xl font-medium">{r.id}</h2><p className="text-[15px] text-dim">For <Link href={`/account/orders/${r.orderId}`} className="text-fg after:absolute after:inset-0">{r.orderId}</Link>, asked on {day(r.createdAt)}</p><p className="mt-1">{r.reason}</p></div><ReturnPill status={r.status} /></li>)}</ul>
      ) : <Empty title="No returns" text="You have not asked for any returns." href="/account/orders" cta="See your orders" />}
    </>
  );
}
