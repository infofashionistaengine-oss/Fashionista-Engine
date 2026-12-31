"use client";
import { Heart, House, LayoutGrid, Shirt, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { label: "Home", href: "/", icon: House },
  { label: "Shop", href: "/shop", icon: LayoutGrid },
  { label: "Design", href: "/customize", icon: Shirt },
  { label: "Wishlist", href: "/wishlist", icon: Heart },
  { label: "Account", href: "/account", icon: UserRound },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Quick links" className="no-print fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-black pb-[env(safe-area-inset-bottom)] lg:hidden">
      {items.map(({ label, href, icon: Icon }) => {
        const on = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`relative flex min-h-15 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors duration-200 active:[&_svg]:scale-85 ${on ? "text-flame" : "text-fg"}`}>
            <span aria-hidden className={`absolute inset-x-5 top-0 h-0.5 bg-red transition-transform duration-300 ease-out-soft ${on ? "" : "scale-x-0"}`} />
            <Icon className={`size-[22px] transition-transform duration-300 ease-out-soft ${on ? "-translate-y-0.5" : ""}`} strokeWidth={1.6} />{label}
          </Link>
        );
      })}
    </nav>
  );
}
