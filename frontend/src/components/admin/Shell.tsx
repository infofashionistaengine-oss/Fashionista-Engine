"use client";
import { Boxes, ChartColumn, FolderOpen, LayoutDashboard, Mail, Menu, Package, RotateCcw, Shirt, Star, Store, TicketPercent, Users, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useSession } from "@/lib/session";
import { resetSamples, unsaved, useShop } from "@/lib/shop";
import { SignOut } from "../panel/SignOut";
import { Confirm } from "../ui/Confirm";

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { user } = useSession();
  const shop = useShop();
  const { orders, returns, enquiries } = shop;
  const drawer = useRef<HTMLDialogElement>(null);
  useEffect(() => { drawer.current?.close(); }, [path]);

  const waiting = { orders: orders.filter((o) => o.status === "CONFIRMED").length, returns: returns.filter((r) => r.status === "REQUESTED").length, enquiries: enquiries.filter((e) => !e.done).length };
  const groups = [
    [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }, { href: "/admin/orders", label: "Orders", icon: Package, count: waiting.orders }, { href: "/admin/returns", label: "Returns", icon: RotateCcw, count: waiting.returns }],
    [{ href: "/admin/products", label: "Products", icon: Shirt }, { href: "/admin/stock", label: "Stock", icon: Boxes, count: unsaved(shop).length, what: "not saved" }, { href: "/admin/collections", label: "Collections", icon: FolderOpen }],
    [{ href: "/admin/customers", label: "Customers", icon: Users }, { href: "/admin/reviews", label: "Reviews", icon: Star }, { href: "/admin/enquiries", label: "Enquiries", icon: Mail, count: waiting.enquiries }],
    [{ href: "/admin/coupons", label: "Coupons", icon: TicketPercent }, { href: "/admin/reports", label: "Reports", icon: ChartColumn }],
  ];
  const menu = (
    <nav aria-label="Admin" className="grid gap-3">
      {groups.map((g, i) => (
        <ul key={i} className="border-t border-line pt-3 first:border-t-0 first:pt-0">
          {g.map(({ href, label, icon: Icon, count = 0, what = "waiting" }: { href: string; label: string; icon: typeof Menu; count?: number; what?: string }) => {
            const on = href === "/admin" ? path === href : path.startsWith(href);
            return <li key={href}><Link href={href} aria-current={on ? "page" : undefined} aria-label={count ? `${label}, ${count} ${what}` : undefined} className={`label flex min-h-11 items-center gap-3 rounded-[4px] px-3 text-[17px] transition-colors ${on ? "bg-red text-white" : "hover:text-flame"}`}><Icon aria-hidden className="size-[18px]" strokeWidth={1.7} />{label}{count > 0 && <span key={count} className={`ml-auto grid h-5 min-w-5 animate-stamp place-items-center rounded-full px-1.5 text-xs ${what !== "waiting" ? "bg-warn text-black" : on ? "bg-white text-black" : "bg-red text-white"}`}>{count}</span>}</Link></li>;
          })}
        </ul>
      ))}
      <Link href="/" className="label flex min-h-11 items-center gap-3 border-t border-line px-3 pt-3 text-[17px] text-dim hover:text-flame"><Store aria-hidden className="size-[18px]" strokeWidth={1.7} />View the shop</Link>
      {user && <div><SignOut className="label -mt-3 flex min-h-11 items-center gap-3 px-3 text-[17px] text-dim hover:text-flame" /></div>}
    </nav>
  );

  return (
    <div className="lg:pl-60">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 overflow-y-auto border-r border-fg/25 bg-black p-4 [scrollbar-width:thin] lg:block">
        <Link href="/admin" className="mb-5 flex items-center gap-3 px-2 pt-2"><Image src="/brand/fe-mark.png" alt="" width={320} height={368} sizes="40px" loading="eager" className="h-11 w-auto" /><span className="tall text-2xl font-medium">Admin</span></Link>
        {menu}
      </aside>
      <header className="sticky top-0 z-40 flex h-16 items-center gap-2 border-b border-line bg-black px-2 lg:hidden">
        <button type="button" aria-label="Open admin menu" onClick={() => drawer.current?.showModal()} className="icon-btn"><Menu strokeWidth={1.6} /></button>
        <Image src="/brand/fe-mark.png" alt="" width={320} height={368} sizes="34px" loading="eager" className="h-9 w-auto" /><span className="tall text-xl font-medium">Admin</span>
      </header>
      <dialog ref={drawer} aria-label="Admin menu" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }} className="drawer m-0 h-dvh max-h-none w-[80vw] max-w-xs border-r border-line bg-black">
        <div className="p-4"><div className="mb-3 flex items-center justify-between"><span className="tall px-2 text-2xl font-medium">Admin</span><button type="button" aria-label="Close menu" onClick={() => drawer.current?.close()} className="icon-btn"><X /></button></div>{menu}</div>
      </dialog>

      <main id="main" className="mx-auto max-w-[1500px] px-4 pb-16 pt-6 md:px-8 lg:pt-8">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-l-2 border-warn bg-warn/10 px-4 py-2.5 text-[15px]">
          <p>Sample data, saved only in this browser. {user?.role === "ADMIN" ? `Signed in as ${user.email}.` : "Real orders will show here once the shop’s API is built."}</p>
          <Confirm button="Reset samples" buttonClass="link min-h-11" title="Reset the sample data?" text="Every change you made in the shop, the customer panel and this panel is removed from this browser." yes="Reset" onYes={resetSamples} />
        </div>
        {children}
      </main>
    </div>
  );
}
