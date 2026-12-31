"use client";
import { Heart, House, MapPin, Package, RotateCcw, Star, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMe } from "@/lib/session";
import { SignOut } from "../panel/SignOut";
import { Note } from "../ui/bits";

const links = [
  { href: "/account/overview", label: "Overview", icon: House }, { href: "/account/orders", label: "Orders", icon: Package }, { href: "/account/returns", label: "Returns", icon: RotateCcw },
  { href: "/account/addresses", label: "Addresses", icon: MapPin }, { href: "/account/wishlist", label: "Wishlist", icon: Heart }, { href: "/account/reviews", label: "Reviews", icon: Star }, { href: "/account/profile", label: "Profile", icon: UserRound },
];

export function AccountNav() {
  const path = usePathname();
  const { name, email, isSample } = useMe();
  return (
    <div className="min-w-0 lg:sticky lg:top-12 lg:h-fit">
      <p className="eyebrow">My account</p>
      <p className={`mt-2 break-words ${name ? "tall text-2xl font-medium" : "text-[17px]"}`}>{name || email}</p>
      <nav aria-label="Account" className="mt-5">
        <ul className="rail -mx-5 scroll-px-5 gap-2 px-5 md:-mx-9 md:scroll-px-9 md:px-9 lg:mx-0 lg:grid lg:gap-0.5 lg:px-0">
          {links.map(({ href, label, icon: Icon }) => {
            const on = path.startsWith(href);
            return <li key={href}><Link href={href} aria-current={on ? "page" : undefined} className={`label flex min-h-11 items-center gap-3 whitespace-nowrap rounded-[4px] px-3.5 text-[17px] transition-colors ${on ? "bg-red text-white" : "bg-panel hover:text-flame lg:bg-transparent"}`}><Icon aria-hidden className="size-[18px]" strokeWidth={1.7} />{label}</Link></li>;
          })}
        </ul>
      </nav>
      {!isSample && <div className="mt-3 border-line lg:border-t lg:pt-3"><SignOut className="label flex min-h-11 items-center gap-3 px-3.5 text-[17px] text-dim hover:text-flame" /></div>}
      <div className="mt-6"><Note>{isSample ? "Preview: this is a sample customer. Changes stay in this browser." : "Preview: you are signed in, but orders and addresses are kept only in this browser for now."}</Note></div>
    </div>
  );
}
