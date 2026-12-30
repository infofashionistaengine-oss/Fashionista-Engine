"use client";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { products, rupees } from "@/data/catalog";
import { slug } from "@/data/site";
import { Tee } from "./art/Tee";

export function SearchBox({ variant, inputId }: { variant: "line" | "box"; inputId?: string }) {
  const router = useRouter();
  const auto = useId();
  const id = inputId ?? auto;
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const q = query.trim().toLowerCase();
  const hits = q ? products.filter((p) => `${p.name} ${p.line} ${p.tags.join(" ")}`.toLowerCase().includes(q)).slice(0, 5) : [];

  return (
    <form
      role="search"
      className="relative"
      onSubmit={(e) => { e.preventDefault(); if (q) { setOpen(false); router.push(`/search/${slug(q)}`); } }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}
    >
      <label htmlFor={id} className="sr-only">Search T-shirts</label>
      <Search aria-hidden className={`pointer-events-none absolute top-1/2 size-5 -translate-y-1/2 ${variant === "line" ? "left-0" : "left-3.5 text-ink"}`} />
      <input
        id={id}
        type="search"
        autoComplete="off"
        value={query}
        placeholder={variant === "line" ? "Search" : "Search for slogans, fits and more"}
        onFocus={() => setOpen(true)}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        className={variant === "line"
          ? "h-11 w-full border-b border-ink bg-transparent pl-8 text-sm placeholder:text-steel"
          : "h-11 w-full rounded-md bg-white pl-11 pr-3 text-base text-ink placeholder:text-steel"}
      />
      {open && q && (
        <div className={`absolute top-full z-50 mt-2 w-full min-w-72 bg-white p-2 text-ink shadow-lift ${variant === "line" ? "right-0" : "left-0"}`}>
          {hits.length ? (
            <ul>
              {hits.map((p) => (
                <li key={p.id}>
                  <button type="button" onClick={() => { setOpen(false); router.push(`/tee/${p.id}`); }} className="flex w-full items-center gap-3 p-2 text-left text-sm hover:bg-mist">
                    <Tee {...p.tee} className="w-11 shrink-0" />
                    <span className="min-w-0 flex-1 truncate font-medium">{p.name}</span>
                    <span className="font-semibold">{rupees(p.price)}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-3 text-sm text-steel">No tees match “{query.trim()}”. Try “chai”, “oversized” or “kids”.</p>
          )}
        </div>
      )}
    </form>
  );
}
