"use client";
import Link from "next/link";
import { useState } from "react";
import { SAMPLE_EMAIL, useShop } from "@/lib/shop";
import { PREVIEW } from "@/lib/session";
import { Timeline } from "../account/Timeline";
import { Note, StatusPill } from "../ui/bits";
import { Field, isEmail, needed, useForm } from "../ui/form";

export function TrackOrder() {
  const { orders } = useShop();
  const [asked, setAsked] = useState<{ id: string; email: string }>();
  const form = useForm({ id: "", email: "" }, { id: needed("Enter your order number, like FE-1018."), email: isEmail });
  const order = asked && orders.find((o) => o.id === asked.id && o.email === asked.email);
  return (
    <div className="wrap grid gap-8 pb-16 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)]">
      <form noValidate onSubmit={form.submit((v) => setAsked({ id: v.id.toUpperCase(), email: v.email.toLowerCase() }))} className="panel grid h-fit gap-4 p-5 md:p-6">
        <Field label="Order number" required placeholder="FE-1018" autoComplete="off" {...form.on("id")} />
        <Field label="Email used for the order" required type="email" autoComplete="email" {...form.on("email")} />
        <button type="submit" className="btn w-fit">Track order</button>
        {PREVIEW && <Note>Preview: try FE-1018 with {SAMPLE_EMAIL}.</Note>}
      </form>
      <div aria-live="polite">
        {asked && !order && <p className="panel p-6">We can’t find an order with that number and email. Check both, or <Link href="/contact" className="link">write to us</Link>.</p>}
        {order && <section aria-label={`Order ${order.id}`} className="panel p-5 md:p-7"><h2 className="tall mb-6 flex flex-wrap items-center gap-4 text-3xl font-medium">{order.id}<StatusPill status={order.status} /></h2><Timeline order={order} /></section>}
      </div>
    </div>
  );
}
