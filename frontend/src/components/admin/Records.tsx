"use client";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { money, rs, type Collection } from "@/data/catalog";
import { couponText, isSale, type Coupon } from "@/data/seed";
import { slug } from "@/data/site";
import { dateKey, day, saveCollection, saveCoupon, setEnquiryDone, setReviewHidden, shortDay, useShop } from "@/lib/shop";
import { Popup } from "../ui/Confirm";
import { Pill, Stars } from "../ui/bits";
import { Area, Field, needed, Select, useForm } from "../ui/form";
import { Photo } from "../ui/Photo";
import { Check, DownloadCsv, Head, SearchField, TableBox, Tabs } from "./kit";

export function Reviews() {
  const { reviews, products } = useShop();
  const [show, setShow] = useState<"all" | "live" | "hidden">("all");
  const list = reviews.filter((r) => show === "all" || r.hidden === (show === "hidden"));
  return (
    <>
      <Head title="Reviews" />
      <div className="mb-5"><Tabs label="Show" value={show} onChange={setShow} options={[["all", "All", reviews.length], ["live", "Showing", reviews.filter((r) => !r.hidden).length], ["hidden", "Hidden", reviews.filter((r) => r.hidden).length]]} /></div>
      {list.length ? <ul className="grid gap-4 xl:grid-cols-2">{list.map((r) => <li key={r.id} className="panel flex flex-col gap-3 p-5"><p className="flex flex-wrap items-center justify-between gap-3"><Link href={`/tee/${r.productId}#reviews`} className="tall flex min-h-11 items-center text-xl font-medium hover:text-flame">{products.find((p) => p.id === r.productId)?.name ?? r.productId}</Link><Stars rating={r.rating} /></p><p className="flex-1 whitespace-pre-line break-words">{r.text}</p><p className="flex flex-wrap items-center justify-between gap-3 text-[15px] text-dim"><span>{r.name}, {day(r.createdAt)}</span><span className="flex items-center gap-3">{r.hidden && <Pill tone="off">Hidden</Pill>}<button type="button" onClick={() => setReviewHidden(r.id, !r.hidden)} className="btn-line btn-small">{r.hidden ? "Show" : "Hide"}</button></span></p></li>)}</ul> : <p className="panel px-5 py-12 text-center text-dim">No reviews here.</p>}
      <p className="mt-5 text-[15px] text-dim">Hide reviews that are abusive or not about the tee. Hiding honest bad reviews can break consumer rules.</p>
    </>
  );
}

function CouponForm({ coupon, close }: { coupon?: Coupon; close: () => void }) {
  const { coupons } = useShop();
  const [live, setLive] = useState(coupon?.isActive ?? true);
  const whole = (v: string, min: number, max: number) => !(/^\d+$/.test(v) && +v >= min && +v <= max);
  const form = useForm({ code: coupon?.code ?? "", type: coupon?.type ?? "PERCENT", value: coupon ? String(coupon.type === "FLAT" ? coupon.value / 100 : coupon.value) : "", minOrder: coupon ? String(coupon.minOrder / 100) : "0", usageLimit: String(coupon?.usageLimit ?? 100), expiresAt: coupon?.expiresAt ?? "" }, {
    code: (v) => (!/^[A-Za-z0-9]{3,20}$/.test(v) ? "Use 3 to 20 letters and numbers, no spaces." : !coupon && coupons.some((c) => c.code === v.toUpperCase()) && "This code already exists."),
    value: (v, all) => (all.type === "PERCENT" ? whole(v, 1, 90) && "Enter a percentage from 1 to 90." : whole(v, 1, 100_000) && "Enter an amount from ₹1."),
    minOrder: (v) => whole(v, 0, 1_000_000) && "Enter 0 or more.", usageLimit: (v) => whole(v, 1, 1_000_000) && "Enter 1 or more.", expiresAt: needed("Pick the last day it works."),
  });
  return (
    <form noValidate className="grid gap-4 sm:grid-cols-2" onSubmit={form.submit((f) => { saveCoupon({ code: f.code.toUpperCase(), type: f.type as Coupon["type"], value: f.type === "FLAT" ? rs(+f.value) : +f.value, minOrder: rs(+f.minOrder), usageLimit: +f.usageLimit, used: coupon?.used ?? 0, expiresAt: f.expiresAt, isActive: live }, !coupon); close(); if (!coupon) form.reset(); })}>
      <Field label="Code" required disabled={!!coupon} autoComplete="off" maxLength={20} className="sm:col-span-2" {...form.on("code")} />
      <Select label="Type" options={[["PERCENT", "Percent off"], ["FLAT", "Rupees off"]]} {...form.on("type")} />
      <Field label={form.values.type === "PERCENT" ? "Percent" : "Rupees"} required inputMode="numeric" {...form.on("value")} />
      <Field label="Smallest order in rupees" required inputMode="numeric" {...form.on("minOrder")} />
      <Field label="How many times it can be used" required inputMode="numeric" {...form.on("usageLimit")} />
      <Field label="Last day" required type="date" {...form.on("expiresAt")} />
      <div className="self-end"><Check checked={live} onChange={(e) => setLive(e.target.checked)}>Working</Check></div>
      <button type="submit" className="btn w-fit sm:col-span-2">Save coupon</button>
    </form>
  );
}

export function Coupons() {
  const { coupons } = useShop();
  return (
    <>
      <Head title="Coupons"><Popup wide button={<><Plus />Add coupon</>} buttonClass="btn btn-small" title="New coupon">{(close) => <CouponForm close={close} />}</Popup></Head>
      <TableBox label="Coupons" head={["Code", "What it gives", ["Used", "text-right"], "Last day", "Status", "Action"]} empty="No coupons yet.">
        {coupons.map((c) => { const [tone, text] = !c.isActive ? ["off", "Off"] as const : c.expiresAt < dateKey(new Date().toISOString()) ? ["bad", "Expired"] as const : c.used >= c.usageLimit ? ["bad", "Used up"] as const : ["good", "Working"] as const; return <tr key={c.code}><td className="font-semibold">{c.code}</td><td className="min-w-52">{couponText(c)}</td><td className="whitespace-nowrap text-right">{c.used} of {c.usageLimit}</td><td className="whitespace-nowrap">{day(c.expiresAt)}</td><td><Pill tone={tone}>{text}</Pill></td><td><Popup wide button="Edit" label={`Edit ${c.code}`} title={c.code}>{(close) => <CouponForm key={JSON.stringify(c)} coupon={c} close={close} />}</Popup></td></tr>; })}
      </TableBox>
    </>
  );
}

function CollectionForm({ collection, close }: { collection?: Collection; close: () => void }) {
  const { collections } = useShop();
  const form = useForm({ name: collection?.name ?? "", text: collection?.text ?? "" }, { name: (v) => (!slug(v) ? "Enter a name in English letters." : !collection && collections.some((c) => c.slug === slug(v)) && "This collection already exists."), text: needed("Say in one line what it is about.") });
  return (
    <form noValidate className="grid gap-4" onSubmit={form.submit((f) => { saveCollection({ slug: slug(f.name), art: "/art/drop-graphic.jpg", focus: "50% 20%", ...collection, ...f }, !collection); close(); if (!collection) form.reset(); })}>
      <Field label="Name" required maxLength={40} {...form.on("name")} /><Area label="One line about it" required maxLength={160} {...form.on("text")} />
      <button type="submit" className="btn w-fit">Save collection</button>
    </form>
  );
}

export function Collections() {
  const { collections, products } = useShop();
  return (
    <>
      <Head title="Collections"><Popup button={<><Plus />Add collection</>} buttonClass="btn btn-small" title="New collection">{(close) => <CollectionForm close={close} />}</Popup></Head>
      <ul className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">{collections.map((c) => <li key={c.slug} className="panel overflow-hidden"><div className="relative aspect-[16/8]"><Photo photo={{ src: c.art, alt: "", focus: c.focus }} decorative sizes="(min-width: 640px) 40vw, 100vw" /></div><div className="p-5"><h2 className="tall text-2xl font-medium">{c.name}</h2><p className="mt-1 text-dim">{c.text}</p><div className="mt-4 flex flex-wrap items-center gap-3"><span className="mr-auto">{products.filter((p) => p.collection === c.slug).length} products</span><Link href={`/collections/${c.slug}`} aria-label={`See ${c.name} in the shop`} className="btn-line btn-small">See</Link><Popup button="Edit" label={`Edit ${c.name}`} title={c.name}>{(close) => <CollectionForm key={c.name + c.text} collection={c} close={close} />}</Popup></div></div></li>)}</ul>
    </>
  );
}

export function Customers() {
  const { orders } = useShop();
  const [q, setQ] = useState("");
  const people = [...Map.groupBy(orders, (o) => o.email)].map(([email, mine]) => ({ email, name: mine[0].customer, city: mine[0].address.city, count: mine.length, spent: mine.filter(isSale).reduce((n, o) => n + o.total, 0), last: mine.reduce((a, o) => (o.createdAt > a ? o.createdAt : a), "") })).filter((p) => `${p.name} ${p.email} ${p.city}`.toLowerCase().includes(q.trim().toLowerCase())).sort((a, b) => b.spent - a.spent);
  return (
    <>
      <Head title="Customers"><SearchField label="Name, email or city" value={q} onChange={setQ} /><DownloadCsv name="customers" rows={() => [["Name", "Email", "City", "Orders", "Spent", "Last order"], ...people.map((p) => [p.name, p.email, p.city, p.count, p.spent / 100, dateKey(p.last)])]} /></Head>
      <TableBox label="Customers" head={["Customer", "City", ["Orders", "text-right"], ["Spent", "text-right"], "Last order"]} empty="No customers match.">
        {people.map((p) => <tr key={p.email}><td><b className="font-medium">{p.name}</b><span className="block text-dim">{p.email}</span></td><td>{p.city}</td><td className="text-right">{p.count}</td><td className="text-right">{money(p.spent)}</td><td className="whitespace-nowrap">{shortDay(p.last)}</td></tr>)}
      </TableBox>
      <p className="mt-5 text-[15px] text-dim">This list holds personal details. Download it only when you need it, and do not share the file.</p>
    </>
  );
}

export function Enquiries() {
  const { enquiries } = useShop();
  const [show, setShow] = useState<"open" | "done" | "all">("open");
  const list = enquiries.filter((e) => show === "all" || e.done === (show === "done"));
  return (
    <>
      <Head title="Enquiries" />
      <div className="mb-5"><Tabs label="Show" value={show} onChange={setShow} options={[["open", "To answer", enquiries.filter((e) => !e.done).length], ["done", "Done", enquiries.filter((e) => e.done).length], ["all", "All"]]} /></div>
      {list.length ? <ul className="grid gap-4">{list.map((e) => <li key={e.id} className="panel p-5"><p className="flex flex-wrap items-center gap-3"><b className="tall text-xl font-medium">{e.name}</b><Pill tone={e.kind === "Corporate" ? "go" : "off"}>{e.kind}</Pill><span className="ml-auto text-[15px] text-dim">{e.id}, {day(e.createdAt)}</span></p><p className="my-3 max-w-[80ch] whitespace-pre-line break-words">{e.message}</p><p className="flex flex-wrap items-center gap-x-5 gap-y-2"><a href={`mailto:${e.email}`} className="link">{e.email}</a>{e.phone && <a href={`tel:+91${e.phone}`} className="link">+91 {e.phone}</a>}<button type="button" onClick={() => setEnquiryDone(e.id, !e.done)} className="btn-line btn-small ml-auto">{e.done ? "Open again" : "Mark as done"}</button></p></li>)}</ul> : <p className="panel px-5 py-12 text-center text-dim">Nothing waiting for you.</p>}
    </>
  );
}
