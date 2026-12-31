"use client";
import { PencilLine } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { colours, sizes, skuOf, teeOf, totalStock, type Colour, type Product } from "@/data/catalog";
import { rules } from "@/data/site";
import { discardStock, draftStock, pieces, saveStock, unsaved, useShop } from "@/lib/shop";
import { Tee } from "../art/Tee";
import { Pill } from "../ui/bits";
import { Popup } from "../ui/Confirm";
import { Check, DownloadCsv, Head, SearchField, TableBox, Tabs } from "./kit";

const clean = (v: string | number) => Math.min(9999, Math.max(0, Math.floor(Number(v)) || 0));

/** A whole number from 0 to 9,999. An empty box counts as 0. A number that is not saved yet gets a white line under it. */
function Count({ label, value, saved, onChange }: { label: string; value: number; saved?: number; onChange: (n: number) => void }) {
  const changed = saved !== undefined && saved !== value;
  return <input type="number" min={0} max={9999} inputMode="numeric" aria-label={`Pieces, ${label}`} title={changed ? `Not saved. Was ${saved}` : undefined} value={value} onFocus={(e) => e.target.select()} onChange={(e) => onChange(clean(e.target.value))}
    className={`field !h-11 !px-1 text-center tabular-nums transition duration-300 ${value === 0 ? "!border-flame text-flame" : value <= rules.lowStock ? "!border-warn text-warn" : ""} ${changed ? "!bg-fg/15 shadow-[inset_0_-3px_0_var(--color-fg)]" : ""}`} />;
}

/** Every colour and size of one product */
export function StockGrid({ colours: cols, count, saved, onChange }: { colours: Colour[]; count: (key: string) => number; saved: (key: string) => number | undefined; onChange: (counts: Record<string, number>) => void }) {
  const keys = cols.flatMap((c) => sizes.map((s) => `${c}/${s}`));
  const all = (f: (n: number) => number) => onChange(Object.fromEntries(keys.map((k) => [k, clean(f(count(k)))])));
  return (
    <>
      <div className="grid gap-5">
        {cols.map((c) => {
          const sum = sizes.reduce((n, s) => n + count(`${c}/${s}`), 0);
          return (
            <div key={c} role="group" aria-label={c}>
              <p className="mb-2 flex items-center gap-2.5"><span aria-hidden className="size-4 rounded-full border border-fg/50" style={{ backgroundColor: colours[c].hex }} />{c}<span className={`ml-auto text-[15px] ${sum ? "text-dim" : "text-flame"}`}>{sum ? `${sum} pieces` : "Sold out"}</span></p>
              <div className="grid grid-cols-5 gap-2">{sizes.map((s) => <div key={s}><p aria-hidden className="label mb-1 text-center text-sm text-dim">{s}</p><Count label={`${c}, ${s}`} value={count(`${c}/${s}`)} saved={saved(`${c}/${s}`)} onChange={(n) => onChange({ [`${c}/${s}`]: n })} /></div>)}</div>
            </div>
          );
        })}
      </div>
      <div className="mt-5 flex flex-wrap gap-3"><button type="button" onClick={() => all((n) => n + 10)} className="btn-line btn-small">Add 10 to each</button><button type="button" onClick={() => all(() => 0)} className="btn-line btn-small">Set all to 0</button></div>
    </>
  );
}

/** The stock of one product in a small window */
export function EditStock({ product: p, button, buttonClass }: { product: Product; button: React.ReactNode; buttonClass?: string }) {
  const shop = useShop();
  const n = unsaved(shop, p.id).length;
  return (
    <Popup button={button} buttonClass={buttonClass} label={`Change stock of ${p.name}`} title={`Stock: ${p.name}`} wide>
      {(close) => (
        <form onSubmit={(e) => { e.preventDefault(); if (n) saveStock(p.id); close(); }}>
          <StockGrid colours={p.colours} count={(k) => pieces(shop, p, k)} saved={(k) => p.stock[k] ?? 0} onChange={(c) => draftStock(p.id, c)} />
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-5">
            <button type="submit" className="btn">{n ? "Save stock" : "Done"}</button>
            {n > 0 && <button type="button" onClick={() => discardStock(p.id)} className="btn-line animate-fade">Discard</button>}
            <p role="status" className="text-[15px] text-warn">{n > 0 && `${n} ${n === 1 ? "size" : "sizes"} not saved yet`}</p>
          </div>
        </form>
      )}
    </Popup>
  );
}

/** Stays at the bottom of the screen while there are numbers to save */
export function SaveBar() {
  const shop = useShop();
  const list = unsaved(shop);
  const tees = new Set(list.map((x) => x.id)).size;
  return (
    <div className={list.length ? "sticky bottom-4 z-30 mt-5" : ""}>
      <p role="status" className="sr-only">{list.length ? "Stock has changes that are not saved" : ""}</p>
      {list.length > 0 && (
        <div className="flex animate-pop flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-[4px] border border-warn bg-panel-2 px-4 py-3 shadow-lift md:px-5">
          <p><b className="font-semibold">{list.length} {list.length === 1 ? "size" : "sizes"} not saved</b><span className="text-dim"> in {tees} {tees === 1 ? "tee" : "tees"}. The shop still shows the old numbers.</span></p>
          <div className="flex gap-3"><button type="button" onClick={() => discardStock()} className="btn-line btn-small">Discard</button><button type="button" onClick={() => saveStock()} className="btn btn-small">Save changes</button></div>
        </div>
      )}
    </div>
  );
}

export function Stock({ onlyLow }: { onlyLow: boolean }) {
  const shop = useShop();
  const [view, setView] = useState<"product" | "all">("product");
  const [q, setQ] = useState("");
  const [low, setLow] = useState(onlyLow);
  const words = q.trim().toLowerCase();
  // The filter looks at the saved numbers, so a row does not vanish while you type in it
  const rows = shop.products.flatMap((p) => p.colours.map((c) => ({ p, c, saved: sizes.map((s) => p.stock[`${c}/${s}`] ?? 0) }))).filter((r) => (!low || r.saved.some((n) => n <= rules.lowStock)) && `${r.p.name} ${r.c}`.toLowerCase().includes(words));
  const list = shop.products.filter((p) => rows.some((r) => r.p === p));
  return (
    <>
      <Head title="Stock"><SearchField label="Search by tee or colour" value={q} onChange={setQ} /><DownloadCsv name="stock" rows={() => [["SKU", "Product", "Colour", "Size", "Pieces"], ...rows.flatMap((r) => sizes.map((s, i) => [skuOf(r.p, r.c, s), r.p.name, r.c, s, r.saved[i]]))]} /></Head>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3"><Tabs label="View" value={view} onChange={setView} options={[["product", "One tee at a time"], ["all", "All together"]]} /><Check checked={low} onChange={(e) => setLow(e.target.checked)}>Only sizes with {rules.lowStock} or fewer left</Check></div>
      <div key={view} className="animate-fade">
        {view === "product" ? (
          <TableBox label="Stock by product" head={["Product", ["Pieces", "text-right"], "Change", "Running low"]} empty="Nothing matches.">
            {list.map((p) => {
              const n = unsaved(shop, p.id).length;
              const few = p.colours.map((c) => { const at = sizes.map((s) => [s, p.stock[`${c}/${s}`] ?? 0] as const).filter(([, x]) => x <= rules.lowStock); return { c, gone: at.length === sizes.length && at.every(([, x]) => !x), at }; }).filter((x) => x.at.length);
              return (
                <tr key={p.id} className="transition-colors hover:bg-panel-2">
                  <td><span className="flex min-w-28 items-center gap-3 sm:min-w-52"><span className="wall hidden w-14 shrink-0 p-1 sm:block"><Tee {...teeOf(p)} /></span><span><Link href={`/admin/products/${p.id}`} className="link font-medium">{p.name}</Link>{!p.isActive && <span className="mt-1 block"><Pill tone="off">Hidden</Pill></span>}</span></span></td>
                  <td className={`text-right tabular-nums ${totalStock(p) ? "" : "text-flame"}`}>{totalStock(p) || "Sold out"}</td>
                  <td><EditStock product={p} button={<><PencilLine />Change</>} />{n > 0 && <span className="mt-1.5 block animate-fade whitespace-nowrap text-sm text-warn">{n} not saved</span>}</td>
                  <td className="min-w-56">{few.length ? <ul className="grid gap-1 text-[15px]">{few.map(({ c, gone, at }) => <li key={c}><span className="text-dim">{c}: </span>{gone ? <span className="text-flame">sold out</span> : at.map(([s, x], i) => <span key={s} className={x ? "text-warn" : "text-flame"}>{i > 0 && ", "}{s} {x || "sold out"}</span>)}</li>)}</ul> : <span className="text-dim">All fine</span>}</td>
                </tr>
              );
            })}
          </TableBox>
        ) : (
          <TableBox label="Stock of all tees" head={["Product", "Colour", ...sizes]} empty="Nothing matches.">
            {rows.map(({ p, c, saved }) => <tr key={p.id + c} className="transition-colors hover:bg-panel-2"><td className="min-w-48"><Link href={`/admin/products/${p.id}`} className="link">{p.name}</Link></td><td className="whitespace-nowrap">{c}</td>{sizes.map((s, i) => <td key={s} className="min-w-20 !px-2"><Count label={`${p.name}, ${c}, ${s}`} value={pieces(shop, p, `${c}/${s}`)} saved={saved[i]} onChange={(n) => draftStock(p.id, { [`${c}/${s}`]: n })} /></td>)}</tr>)}
          </TableBox>
        )}
      </div>
      <SaveBar />
    </>
  );
}
