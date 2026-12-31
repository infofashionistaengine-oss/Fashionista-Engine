"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [["/faq", "FAQ"], ["/shipping", "Shipping"], ["/returns", "Returns"], ["/size-guide", "Size guide"], ["/track-order", "Track order"], ["/contact", "Contact us"], ["/privacy-policy", "Privacy policy"], ["/terms", "Terms"]];

export function HelpNav() {
  const path = usePathname();
  return (
    <nav aria-label="Help" className="min-w-0 lg:sticky lg:top-14 lg:h-fit">
      <p className="eyebrow mb-3">Support</p>
      <ul className="rail -mx-5 scroll-px-5 gap-2 px-5 md:-mx-9 md:scroll-px-9 md:px-9 lg:mx-0 lg:grid lg:gap-0.5 lg:px-0">{links.map(([href, label]) => <li key={href}><Link href={href} aria-current={path === href ? "page" : undefined} className={`label flex min-h-11 items-center whitespace-nowrap rounded-[4px] px-3.5 text-[17px] ${path === href ? "bg-red text-white" : "bg-panel hover:text-flame lg:bg-transparent"}`}>{label}</Link></li>)}</ul>
    </nav>
  );
}
