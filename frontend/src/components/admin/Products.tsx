"use client";
import { PencilLine, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { audiences, colourNames, colours, money, rs, sizes, studioPrints, teeOf, totalStock, type Audience, type Colour, type Product } from "@/data/catalog";
import { slug } from "@/data/site";
import { saveProduct, useReady, useShop } from "@/lib/shop";
import { Tee } from "../art/Tee";
import type { PrintId } from "../art/prints";
import { Empty, Note, Pill } from "../ui/bits";
import { Area, Field, needed, Select, useForm } from "../ui/form";
import { Check, Head, SearchField, TableBox, Tabs } from "./kit";
import { EditStock, SaveBar, StockGrid } from "./Stock";

export function Products() {
  const { products, collections } = useShop();
  const [q, setQ] = useState("");
  const [show, setShow] = useState<"all" | "live" | "off">("all");
  const list = products.filter((p) => (show === "all" || p.isActive === (show === "live")) && p.name.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <Head title="Products"><SearchField label="Search products" value={q} onChange={setQ} /><Link href="/admin/products/new" className="btn btn-small"><Plus />Add product</Link></Head>
      <div className="mb-5"><Tabs label="Show" value={show} onChange={setShow} options={[["all", "All", products.length], ["live", "In the shop", products.filter((p) => p.isActive).length], ["off", "Hidden", products.filter((p) => !p.isActive).length]]} /></div>
      <TableBox label="Products" head={["Product", "Collection", ["Price", "text-right"], ["Stock", "text-right"], "Status"]} empty="No products match.">
        {list.map((p) => { const n = totalStock(p); return <tr key={p.id} className="hover:bg-panel-2"><td><span className="flex min-w-56 items-center gap-3"><span className="wall w-14 shrink-0 p-1"><Tee {...teeOf(p)} /></span><Link href={`/admin/products/${p.id}`} className="link font-medium">{p.name}</Link></span></td><td>{collections.find((c) => c.slug === p.collection)?.name}</td><td className="text-right">{money(p.price)}</td><td className="text-right"><EditStock product={p} button={<><span className={n ? "" : "text-flame"}>{n || "Sold out"}</span><PencilLine className="size-4 text-dim transition-colors group-hover:text-flame" /></>} buttonClass="group inline-flex min-h-11 items-center gap-2 whitespace-nowrap underline-offset-4 hover:underline" /></td><td><Pill tone={p.isActive ? "good" : "off"}>{p.isActive ? "In the shop" : "Hidden"}</Pill></td></tr>; })}
      </TableBox>
      <SaveBar />
    </>
  );
}

const PRINTS: [string, string][] = [["", "No print"], ...studioPrints.map((p): [string, string] => [p.id, p.name])];

export function ProductForm({ id }: { id?: string }) {
  const { products, collections } = useShop();
  const router = useRouter();
  const old = products.find((p) => p.id === id);
  const form = useForm({ name: old?.name ?? "", description: old?.description ?? "", price: old ? String(old.price / 100) : "", collection: old?.collection ?? "", shape: old?.shape ?? "regular", print: old?.print ?? "" }, {
    name: (v) => (!v ? "Enter a name." : products.some((p) => p.id !== id && (p.id === slug(v) || slug(p.name) === slug(v))) ? "There is already a product with this name." : !slug(v) && "Use some English letters or numbers in the name."),
    description: needed("Say in a line or two what it is."), price: (v) => !(Number(v) >= 1 && Number(v) <= 100_000) && "Enter a price between ₹1 and ₹1,00,000.", collection: needed("Pick a collection."),
  });
  const [cols, setCols] = useState<Colour[]>(old?.colours ?? ["Black"]);
  const [who, setWho] = useState<Audience[]>(old?.audience ?? [...audiences]);
  const [isNew, setIsNew] = useState(old ? !!old.isNew : true);
  const [isActive, setIsActive] = useState(old?.isActive ?? true);
  const [counts, setCounts] = useState<Record<string, number>>({}); // only the numbers changed here
  const [error, setError] = useState("");
  if (id && !old) return <><Head title="Product" back={["/admin/products", "All products"]} /><Empty title="Product not found" text="It may have been removed." /></>;

  const v = form.values;
  const shape = v.shape as Product["shape"];
  const print = (v.print || undefined) as PrintId | undefined;
  const prints = !print || PRINTS.some(([p]) => p === print) ? PRINTS : [...PRINTS, [print, `Current: ${print}`] as [string, string]];
  const count = (key: string) => counts[key] ?? old?.stock[key] ?? 0;
  const flip = <T,>(list: T[], x: T, all: readonly T[]) => all.filter((y) => (y === x ? !list.includes(x) : list.includes(y)));

  const save = form.submit((f) => {
    if (!cols.length) return setError("Pick at least one colour.");
    if (!who.length) return setError("Pick who it is for.");
    const product: Product = {
      ...old, id: id ?? slug(f.name), name: f.name, description: f.description, price: rs(Number(f.price)), collection: f.collection, shape, print, colours: cols, audience: who, isNew, isActive,
      stock: Object.fromEntries(cols.flatMap((c) => sizes.map((s) => [`${c}/${s}`, count(`${c}/${s}`)]))),
    };
    saveProduct(product, !id);
    router.push("/admin/products");
  });

  return (
    <>
      <Head title={old ? old.name : "New product"} back={["/admin/products", "All products"]}>{old?.isActive && <Link href={`/tee/${old.id}`} className="btn-line btn-small">See it in the shop</Link>}</Head>
      <form noValidate onSubmit={save} className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="grid min-w-0 content-start gap-5">
          <section className="panel grid gap-4 p-5 sm:grid-cols-2 md:p-6">
            <Field label="Name" required maxLength={80} className="sm:col-span-2" {...form.on("name")} />
            <Area label="Description" required maxLength={600} className="sm:col-span-2" {...form.on("description")} />
            <Field label="Price in rupees" required type="number" min={1} step="1" inputMode="decimal" hint="Includes all taxes" {...form.on("price")} />
            <Select label="Collection" options={[["", "Pick a collection"], ...collections.map((c): [string, string] => [c.slug, c.name])]} {...form.on("collection")} />
            <Select label="Fit" options={[["regular", "Regular"], ["oversized", "Oversized"]]} {...form.on("shape")} />
            <Select label="Print" options={prints} {...form.on("print")} />
          </section>
          <section className="panel p-5 md:p-6">
            <fieldset><legend className="mb-1 font-medium">Colours</legend><div className="grid grid-cols-2 sm:grid-cols-3">{colourNames.map((c) => <Check key={c} checked={cols.includes(c)} onChange={() => { setCols(flip(cols, c, colourNames)); setError(""); }}><span aria-hidden className="size-4 rounded-full border border-fg/50" style={{ backgroundColor: colours[c].hex }} />{c}</Check>)}</div></fieldset>
            <fieldset className="mt-4"><legend className="mb-1 font-medium">For</legend><div className="flex gap-8">{audiences.map((a) => <Check key={a} checked={who.includes(a)} onChange={() => { setWho(flip(who, a, audiences)); setError(""); }}>{a}</Check>)}</div></fieldset>
          </section>
          {cols.length > 0 && <section aria-labelledby="stock-title" className="panel p-5 md:p-6"><div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6"><h2 id="stock-title" className="tall text-2xl font-medium">Stock</h2><p className="text-[15px] text-dim">Pieces of each size. Saved with the product.</p></div><StockGrid colours={cols} count={count} saved={(k) => old?.stock[k]} onChange={(c) => setCounts({ ...counts, ...c })} /></section>}
        </div>
        <div className="grid h-fit gap-5 xl:sticky xl:top-8">
          <div className="wall border border-line p-6"><Tee {...teeOf({ shape, print, polo: old?.polo, colours: cols.length ? cols : ["Black"] })} label="Product preview" className="mx-auto w-full max-w-xs" /></div>
          <Note>Products are drawn for now. Uploading real photos comes with the product API (phase 3).</Note>
          <section className="panel p-5"><Check checked={isActive} onChange={(e) => setIsActive(e.target.checked)}>Show in the shop</Check><Check checked={isNew} onChange={(e) => setIsNew(e.target.checked)}>Mark as new</Check>
            <p role="alert" className="mt-2 text-flame empty:hidden">{error}</p><div className="mt-4 flex flex-wrap gap-3"><button type="submit" className="btn">Save product</button><Link href="/admin/products" className="btn-line">Cancel</Link></div></section>
        </div>
      </form>
    </>
  );
}

export function EditProduct({ id }: { id: string }) {
  return useReady() ? <ProductForm key={id} id={id} /> : <p role="status" className="text-dim">Opening…</p>;
}
