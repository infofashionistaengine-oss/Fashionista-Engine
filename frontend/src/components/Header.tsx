"use client";
import { ChevronDown, Heart, Menu, ShoppingBag, UserRound, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { byId } from "@/data/catalog";
import { menu, slug, topLinks, type MenuItem } from "@/data/site";
import { useStore } from "@/lib/store";
import { Tee } from "./art/Tee";
import { SearchBox } from "./SearchBox";

const PROMO: Record<string, string> = { Women: "bindaas", Men: "gully", Kids: "rocket" };

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const drawer = useRef<HTMLDialogElement>(null);
  const { wishlist, bag } = useStore();

  useEffect(() => { setOpen(null); drawer.current?.close(); }, [pathname]);

  return (
    <>
      {/* Desktop */}
      <header className="sticky top-0 z-50 hidden bg-white xl:block" onMouseLeave={() => setOpen(null)} onKeyDown={(e) => { if (e.key === "Escape") setOpen(null); }}>
        <div className="bg-ink text-white">
          <nav aria-label="Help" className="wrap flex h-7 items-center text-xs font-medium uppercase">
            {topLinks.map((l, i) => (
              <Link key={l.label} href={l.href} className={`px-3 hover:text-gold ${i === 0 ? "pl-0" : "border-l border-white/40"}`}>{l.label}</Link>
            ))}
            <span className="ml-auto normal-case text-white/85">Printed one at a time, made for you</span>
          </nav>
        </div>
        <div className="wrap flex h-[88px] items-center gap-10">
          <Link href="/" className="shrink-0"><Image src="/brand/logo.png" alt="Fashionista Engine home" width={1376} height={438} sizes="230px" loading="eager" className="h-[70px] w-auto" /></Link>
          <nav aria-label="Shop" className="flex h-full flex-1 justify-center">
            <ul className="flex h-full gap-7 2xl:gap-9">
              {menu.map((m) => (
                <li key={m.label} className="h-full" onMouseEnter={() => setOpen(m.columns ? m.label : null)}>
                  <Link
                    href={m.href}
                    aria-expanded={m.columns ? open === m.label : undefined}
                    onFocus={() => setOpen(m.columns ? m.label : null)}
                    onClick={() => setOpen(null)}
                    className="group relative flex h-full items-center whitespace-nowrap text-sm font-medium uppercase"
                  >
                    {m.label}
                    <span className={`absolute inset-x-0 bottom-0 h-1.5 origin-left -skew-x-12 bg-gold transition-transform duration-200 ${open === m.label ? "" : "scale-x-0 group-hover:scale-x-100"}`} />
                  </Link>
                  {open === m.label && m.columns && <MegaMenu item={m} close={() => setOpen(null)} />}
                </li>
              ))}
            </ul>
          </nav>
          <div className="w-44 shrink-0"><SearchBox variant="line" /></div>
          <div className="flex shrink-0 gap-1">
            <IconLink href="/wishlist" label="Wishlist" count={wishlist.length}><Heart /></IconLink>
            <IconLink href="/account" label="My account"><UserRound /></IconLink>
            <IconLink href="/bag" label="Bag" count={bag.length}><ShoppingBag /></IconLink>
          </div>
        </div>
      </header>
      <div aria-hidden className={`pointer-events-none fixed inset-0 z-40 hidden bg-ink/55 transition-opacity duration-200 xl:block ${open ? "opacity-100" : "opacity-0"}`} />

      {/* Mobile: the logo row scrolls away, search and tabs stay */}
      <header className="sticky -top-16 z-50 bg-ink text-white xl:hidden">
        <div className="flex h-16 items-center gap-1 px-2">
          <button type="button" aria-label="Open menu" onClick={() => drawer.current?.showModal()} className="grid size-11 place-items-center"><Menu /></button>
          <Link href="/"><Image src="/brand/logo-light.png" alt="Fashionista Engine home" width={1376} height={438} sizes="170px" loading="eager" className="h-12 w-auto" /></Link>
          <span className="ml-auto hidden md:flex">
            <IconLink href="/wishlist" label="Wishlist" count={wishlist.length}><Heart /></IconLink>
            <IconLink href="/account" label="My account"><UserRound /></IconLink>
          </span>
          <span className="ml-auto md:ml-0"><IconLink href="/bag" label="Bag" count={bag.length}><ShoppingBag /></IconLink></span>
        </div>
        <div className="px-4 pt-1"><SearchBox variant="box" inputId="mobile-search" /></div>
        <nav aria-label="Shop" className="grid grid-cols-4 text-center text-sm font-medium">
          {[{ label: "Home", href: "/" }, ...menu.slice(0, 3)].map((l) => {
            const active = pathname === l.href;
            return (
              <Link key={l.label} href={l.href} aria-current={active ? "page" : undefined} className={`relative py-3 ${active ? "font-bold text-gold" : ""}`}>
                {l.label}
                {active && <span className="absolute inset-x-5 bottom-0 h-1 -skew-x-12 bg-gold" />}
              </Link>
            );
          })}
        </nav>
      </header>

      <dialog ref={drawer} aria-label="Menu" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }} className="m-0 h-dvh max-h-none w-[86vw] max-w-sm bg-white text-ink">
        <div className="flex h-16 items-center justify-between border-b border-line pl-4 pr-2">
          <Image src="/brand/logo.png" alt="" width={1376} height={438} sizes="150px" className="h-11 w-auto" />
          <button type="button" aria-label="Close menu" onClick={() => drawer.current?.close()} className="grid size-11 place-items-center"><X /></button>
        </div>
        <nav aria-label="All categories" className="px-4 pb-10">
          {menu.map((m) => m.columns ? (
            <details key={m.label} name="mobile-menu" className="group border-b border-line">
              <summary className="flex min-h-13 list-none items-center justify-between font-display font-bold">{m.label}<ChevronDown className="size-5 transition-transform group-open:rotate-180" /></summary>
              <div className="grid grid-cols-2 gap-5 pb-5">
                {m.columns.map((c) => (
                  <div key={c.title}>
                    <p className="mb-1 text-sm font-bold">{c.title}</p>
                    {c.links.map((l) => <Link key={l} href={`${m.href}/${slug(l)}`} className="block py-2 text-sm text-steel">{l}</Link>)}
                  </div>
                ))}
              </div>
            </details>
          ) : (
            <Link key={m.label} href={m.href} className="flex min-h-13 items-center border-b border-line font-display font-bold">{m.label}</Link>
          ))}
          {topLinks.map((l) => <Link key={l.label} href={l.href} onClick={() => drawer.current?.close()} className="block py-3 text-sm">{l.label}</Link>)}
        </nav>
      </dialog>
    </>
  );
}

function IconLink({ href, label, count = 0, children }: { href: string; label: string; count?: number; children: React.ReactNode }) {
  return (
    <Link href={href} aria-label={count ? `${label}, ${count} ${count === 1 ? "item" : "items"}` : label} className="relative grid size-11 place-items-center transition-colors hover:text-gold xl:hover:bg-mist xl:hover:text-ink">
      {children}
      {count > 0 && <span className="absolute right-0 top-0.5 grid h-5 min-w-5 -skew-x-12 place-items-center bg-gold px-1 text-xs font-bold text-ink"><span className="skew-x-12">{count}</span></span>}
    </Link>
  );
}

function MegaMenu({ item, close }: { item: MenuItem; close: () => void }) {
  return (
    <div className="absolute inset-x-0 top-full flex justify-center px-11">
      <div className="flex w-full max-w-[1180px] animate-pop bg-white shadow-lift">
        <div className="grid flex-1 grid-cols-4 gap-6 p-8">
          {item.columns!.map((c) => (
            <div key={c.title}>
              <p className="mb-2 text-sm font-bold">{c.title}</p>
              {c.links.map((l) => <Link key={l} href={`${item.href}/${slug(l)}`} onClick={close} className="block py-1.5 text-sm text-steel hover:text-ink hover:underline hover:decoration-gold hover:decoration-2 hover:underline-offset-4">{l}</Link>)}
            </div>
          ))}
        </div>
        <div className="relative w-[36%] overflow-hidden bg-mist p-8">
          <p className="mb-3 text-sm font-bold">Shop by occasion</p>
          <div className="flex max-w-60 flex-wrap gap-2">
            {item.occasions!.map((o) => <Link key={o} href={`${item.href}/${slug(o)}`} onClick={close} className="slant px-4 py-2 text-sm [--slant-bg:#fff] hover:[--slant-bg:var(--color-gold)]">{o}</Link>)}
          </div>
          <Tee {...byId(PROMO[item.label]).tee} className="pointer-events-none absolute -bottom-16 -right-10 w-64 rotate-12" />
        </div>
      </div>
    </div>
  );
}
