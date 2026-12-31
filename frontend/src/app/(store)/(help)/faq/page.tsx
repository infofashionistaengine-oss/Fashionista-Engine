import { ChevronDown } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { money } from "@/data/catalog";
import { rules } from "@/data/site";

export const metadata: Metadata = { title: "FAQ", description: "Answers about orders, delivery, returns and custom tees." };

const go = (href: string, text: string) => <Link href={href} className="link text-fg">{text}</Link>;
const groups: [string, [string, React.ReactNode][]][] = [
  ["Orders and payment", [
    ["Do I need a password?", "No. Enter your email and we send a 6-digit code. It works for 5 minutes."],
    ["How can I pay?", <>Online with UPI, cards or net banking, or in cash when the parcel arrives. You can have {rules.codLimit} cash orders on the way at a time.</>],
    ["Can I cancel an order?", <>Yes, until it is shipped. Open it in {go("/account/orders", "your orders")} and choose Cancel order.</>],
    ["Where is my order?", <>Sign in and open the order, or use {go("/track-order", "order tracking")} with your order number and email.</>],
  ]],
  ["Delivery and returns", [
    ["What does delivery cost?", <>Nothing on orders from {money(rules.freeShippingFrom)}. Below that it is {money(rules.shippingFee)}.</>],
    ["Can I return a tee?", <>Yes, ask within {rules.returnDays} days of delivery if it is unworn and has its tags. Custom tees can come back only if they arrive damaged or wrong. {go("/returns", "Read the return rules")}</>],
    ["Can I exchange a size?", "Return the tee and order the right size. That way the new size is not sold to someone else while your parcel travels back."],
  ]],
  ["Custom tees", [
    ["What can I put on a tee?", <>Text, one of our graphics, or your own artwork as a PNG, JPG or WebP up to 5 MB. Try it in {go("/customize", "the studio")}.</>],
    ["What will you not print?", "Work that belongs to someone else and that you have no permission to use, and anything hateful or illegal."],
    ["Will it look exactly like the preview?", "The place and size will. Colours can differ a little, because screens and fabric show them differently."],
    ["Can I order for a team or company?", <>Yes. {go("/corporate", "Send us the details")} and we will reply with a price.</>],
  ]],
];

export default function Faq() {
  return (
    <>
      <h1 className="poster text-6xl md:text-7xl">Questions</h1>
      <div className="mt-8 grid max-w-3xl gap-10">
        {groups.map(([title, items]) => (
          <section key={title} aria-label={title}><h2 className="tall mb-2 text-2xl font-medium">{title}</h2>
            {items.map(([q, a]) => <details key={q} className="group border-b border-line"><summary className="flex min-h-14 list-none items-center justify-between gap-4 py-3 text-lg font-medium">{q}<ChevronDown aria-hidden className="size-5 shrink-0 text-flame transition-transform group-open:rotate-180" /></summary><p className="max-w-[65ch] pb-5 text-dim">{a}</p></details>)}
          </section>
        ))}
        <p>Something else? {go("/contact", "Write to us")}.</p>
      </div>
    </>
  );
}
