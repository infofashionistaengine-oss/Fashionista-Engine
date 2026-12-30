"use client";
import { Heart, House, Search, Shirt, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";

export function BottomNav() {
  const pathname = usePathname();
  const { wishlist } = useStore();
  const item = "relative flex min-h-14 flex-1 flex-col items-center justify-center gap-1 rounded-full text-xs font-medium";
  const on = (href: string) => (pathname === href ? "bg-white font-bold" : "");

  return (
    <nav aria-label="Quick links" className="fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 flex rounded-full bg-[#e9eef5]/95 p-1.5 shadow-lift backdrop-blur md:hidden">
      <Link href="/" className={`${item} ${on("/")}`} aria-current={pathname === "/" ? "page" : undefined}><House className="size-5" />Home</Link>
      <Link href="/wishlist" className={`${item} ${on("/wishlist")}`}>
        <Heart className={`size-5 ${wishlist.length ? "fill-gold" : ""}`} />Wishlist
      </Link>
      <Link href="/#studio" className={item}><span className="slant grid h-7 w-12 place-items-center"><Shirt className="size-5" /></span>Design</Link>
      <button type="button" className={item} onClick={() => { window.scrollTo({ top: 0 }); document.getElementById("mobile-search")?.focus({ preventScroll: true }); }}><Search className="size-5" />Search</button>
      <Link href="/account" className={`${item} ${on("/account")}`}><UserRound className="size-5" />Profile</Link>
    </nav>
  );
}
