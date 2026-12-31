import { Info, Star } from "lucide-react";
import Link from "next/link";
import type { OrderStatus } from "@/data/seed";

/** Top of a page: small red label, big title, one line of text */
export function PageHead({ eyebrow, title, children, serif }: { eyebrow: string; title: string; children?: React.ReactNode; serif?: boolean }) {
  return (
    <header className="wrap pb-8 pt-10 lg:pt-14">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className={serif ? "mt-3 max-w-[18ch] font-serif text-4xl uppercase leading-tight md:text-6xl" : "poster mt-3 text-6xl md:text-8xl"}>{title}</h1>
      {children && <div className="mt-4 max-w-[62ch] text-lg text-dim">{children}</div>}
    </header>
  );
}

export function Empty({ title, text, href, cta }: { title: string; text: string; href?: string; cta?: string }) {
  return (
    <div className="panel grid justify-items-center gap-3 px-6 py-14 text-center">
      <p className="tall text-3xl font-medium">{title}</p>
      <p className="max-w-[46ch] text-dim">{text}</p>
      {href && <Link href={href} className="btn mt-3">{cta}</Link>}
    </div>
  );
}

export function Stars({ rating, className = "size-4" }: { rating: number; className?: string }) {
  return (
    <span role="img" aria-label={`${rating.toFixed(1).replace(".0", "")} out of 5 stars`} className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} aria-hidden className={`${className} ${n <= Math.round(rating) ? "fill-flame text-flame" : "text-edge"}`} />)}
    </span>
  );
}

/** Says plainly what the preview does not do yet */
export function Note({ children }: { children: React.ReactNode }) {
  return <p className="flex gap-3 border-l-2 border-warn bg-warn/10 px-4 py-3 text-[15px]"><Info aria-hidden className="mt-0.5 size-[18px] shrink-0 text-warn" /><span>{children}</span></p>;
}

const TONES = { wait: "border-warn text-warn", go: "border-fg/60 text-fg", good: "border-ok text-ok", bad: "border-flame text-flame", off: "border-edge text-dim" };
export function Pill({ tone, className = "px-2 py-0.5 text-sm", children }: { tone: keyof typeof TONES; className?: string; children: React.ReactNode }) {
  return <span className={`label inline-block whitespace-nowrap rounded-[3px] border ${className} ${TONES[tone]}`}>{children}</span>;
}
export const STATUS_TEXT: Record<OrderStatus, [string, keyof typeof TONES]> = {
  PENDING_PAYMENT: ["Payment pending", "wait"], CONFIRMED: ["Confirmed", "go"], PACKED: ["Packed", "go"], SHIPPED: ["Shipped", "go"], DELIVERED: ["Delivered", "good"],
  CANCELLED: ["Cancelled", "off"], RETURN_REQUESTED: ["Return requested", "wait"], RETURNED: ["Returned", "off"], REFUNDED: ["Refunded", "off"],
};
export const StatusPill = ({ status }: { status: OrderStatus }) => <Pill tone={STATUS_TEXT[status][1]}>{STATUS_TEXT[status][0]}</Pill>;
