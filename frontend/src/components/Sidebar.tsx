"use client";
import { Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { footerMenu, mainNav } from "@/data/site";
import { useShop } from "@/lib/shop";
import { SearchBox } from "./SearchBox";

/** Laptops: the black column on the left. Phones and tablets: a top bar with a menu drawer. */
export function Sidebar() {
  const pathname = usePathname();
  const { bag } = useShop();
  const drawer = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLDialogElement>(null);
  const count = bag.reduce((n, l) => n + l.quantity, 0);
  const isOn = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href) || (href === "/shop" && pathname.startsWith("/tee/")));

  useEffect(() => { drawer.current?.close(); search.current?.close(); }, [pathname]);

  const icons = (
    <>
      <button type="button" aria-label="Search" onClick={() => search.current?.showModal()} className="icon-btn"><Search strokeWidth={1.6} /></button>
      <Link href="/account" aria-label="My account" className="icon-btn hidden sm:grid"><UserRound strokeWidth={1.6} /></Link>
      <Link href="/bag" data-bag aria-label={count ? `Bag, ${count} ${count === 1 ? "item" : "items"}` : "Bag"} className="icon-btn">
        <ShoppingBag strokeWidth={1.6} />
        {count > 0 && <span key={count} className="animate-stamp absolute right-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-red px-1 text-xs font-semibold text-white">{count}</span>}
      </Link>
    </>
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-[136px] flex-col overflow-y-auto border-r border-fg/25 bg-black py-7 pl-8 pr-2 [scrollbar-width:none] lg:flex">
        <Link href="/" aria-label="Fashionista Engine home" className="w-fit shrink-0"><Image src="/brand/fe-mark.png" alt="" width={320} height={368} sizes="54px" loading="eager" className="h-[62px] w-auto" /></Link>
        <nav aria-label="Main" className="mt-7">
          <ul>
            {mainNav.map((l) => (
              <li key={l.href}><Link href={l.href} aria-current={isOn(l.href) ? "page" : undefined} className={`label relative flex min-h-[46px] items-center whitespace-nowrap text-[17px] transition duration-200 before:absolute before:-left-8 before:h-6 before:w-1 before:origin-center before:bg-red before:transition-transform before:duration-300 hover:translate-x-1 hover:text-flame ${isOn(l.href) ? "text-flame" : "before:scale-y-0"}`}>{l.label}</Link></li>
            ))}
          </ul>
        </nav>
        <div className="-ml-2.5 mt-6 flex flex-col">{icons}</div>
        <div aria-hidden className="mt-5 hidden min-h-0 flex-1 flex-col items-start gap-4 pl-2.5 [@media(min-height:900px)]:flex">
          <span className="w-px flex-1 bg-fg/35" />
          <span className="font-label text-xs uppercase tracking-[0.34em] text-dim [writing-mode:vertical-rl] rotate-180">Fashionista Engine</span>
          <span className="h-10 w-0.5 bg-red" />
        </div>
      </aside>

      <header className="sticky top-0 z-50 flex h-16 items-center gap-1 border-b border-line bg-black px-2 lg:hidden">
        <button type="button" aria-label="Open menu" onClick={() => drawer.current?.showModal()} className="icon-btn"><Menu strokeWidth={1.6} /></button>
        <Link href="/" className="mr-auto"><Image src="/brand/fe-logo-light.png" alt="Fashionista Engine home" width={1288} height={402} sizes="150px" loading="eager" className="h-11 w-auto" /></Link>
        {icons}
      </header>

      <dialog ref={drawer} aria-label="Menu" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }} className="drawer m-0 h-dvh max-h-none w-[88vw] max-w-sm border-r border-line bg-black">
        <div className="flex h-16 items-center justify-between border-b border-line pl-5 pr-2">
          <Image src="/brand/fe-mark.png" alt="" width={320} height={368} sizes="40px" className="h-10 w-auto" />
          <button type="button" aria-label="Close menu" onClick={() => drawer.current?.close()} className="icon-btn"><X /></button>
        </div>
        <nav aria-label="Menu" className="px-5 pb-24 pt-3">
          {mainNav.map((l) => <Link key={l.href} href={l.href} aria-current={isOn(l.href) ? "page" : undefined} className={`tall flex min-h-14 items-center border-b border-line text-2xl font-semibold ${isOn(l.href) ? "text-flame" : ""}`}>{l.label}</Link>)}
          <div className="mt-6 grid grid-cols-2 gap-6">
            {footerMenu.map((g) => (
              <div key={g.title}>
                <p className="label mb-1 text-flame">{g.title}</p>
                {g.links.map(([label, href]) => <Link key={href} href={href} onClick={() => drawer.current?.close()} className="block py-2.5 text-[15px] text-dim">{label}</Link>)}
              </div>
            ))}
          </div>
        </nav>
      </dialog>

      <dialog ref={search} aria-label="Search" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }} className="mt-0 w-full max-w-3xl border border-t-0 border-line bg-black p-5 md:p-8">
        <div className="flex items-start gap-2">
          <div className="flex-1"><SearchBox onGo={() => search.current?.close()} /></div>
          <button type="button" aria-label="Close search" onClick={() => search.current?.close()} className="icon-btn"><X /></button>
        </div>
      </dialog>
    </>
  );
}
