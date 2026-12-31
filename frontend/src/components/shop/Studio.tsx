"use client";
import { Trash2, Upload } from "lucide-react";
import Link from "next/link";
import { useId, useRef, useState } from "react";
import { colourNames, colours, CUSTOM_PRICE, inks, money, sizes, studioPrints, type Colour, type Size } from "@/data/catalog";
import { rules } from "@/data/site";
import { addToBag } from "@/lib/shop";
import { FACES, type PrintFace, type PrintId } from "../art/prints";
import { Tee, type TeeSpec } from "../art/Tee";
import { Quantity } from "../ui/form";
import { AddToBag } from "./AddToBag";

const kinds = [["text", "Text"], ["graphic", "Graphic"], ["upload", "Your artwork"]] as const;
const faceNames: Record<PrintFace, string> = { bold: "Bold", tall: "Tall", serif: "Serif", script: "Script", mono: "Typewriter" };
const printInks = { Auto: "", White: "#ffffff", Black: "#141416", Red: "#d6101c" };
type Ink = keyof typeof printInks;
const MAX_FILE = 5 * 1024 * 1024;

/** Shrinks the picture in the browser. It is never uploaded in this preview. */
async function shrink(file: File) {
  const picture = await createImageBitmap(file);
  const ratio = Math.min(1, 700 / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(picture.width * ratio));
  canvas.height = Math.max(1, Math.round(picture.height * ratio));
  canvas.getContext("2d")!.drawImage(picture, 0, 0, canvas.width, canvas.height);
  return { url: canvas.toDataURL("image/webp", 0.85), small: Math.max(picture.width, picture.height) < 1200 };
}

const Option = ({ on, className = "", ...props }: { on: boolean } & React.ComponentProps<"button">) => <button type="button" aria-pressed={on} className={`min-h-12 rounded-[4px] border px-4 transition-colors ${on ? "border-red bg-red text-white" : "border-edge hover:border-fg"} ${className}`} {...props} />;
const Group = ({ title, children }: { title: string; children: React.ReactNode }) => <fieldset className="border-t border-line pt-5"><legend className="label float-left mb-3 w-full text-lg">{title}</legend><div className="clear-both">{children}</div></fieldset>;

export function Studio() {
  const id = useId();
  const picture = useRef<HTMLDivElement>(null);
  const [kind, setKind] = useState<(typeof kinds)[number][0]>("text");
  const [text, setText] = useState("Made by me");
  const [face, setFace] = useState<PrintFace>("bold");
  const [print, setPrint] = useState<PrintId>("fmark");
  const [art, setArt] = useState<{ url: string; name: string; small: boolean }>();
  const [allowed, setAllowed] = useState(false);
  const [ink, setInk] = useState<Ink>("Auto");
  const [shape, setShape] = useState<"regular" | "oversized">("oversized");
  const [colour, setColour] = useState<Colour>("Black");
  const [size, setSize] = useState<Size>();
  const [scale, setScale] = useState(1);
  const [drop, setDrop] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState<{ at: "file" | "add"; text: string }>();

  const auto = inks(colour);
  const chosen = printInks[ink] || auto.ink;
  const base: TeeSpec = { shape, color: colours[colour].hex };
  const words = text.trim();
  const tee: TeeSpec = kind === "upload" ? { ...base, image: art?.url, scale, drop }
    : kind === "graphic" ? { ...base, print, ink: chosen, accent: ink === "Red" ? auto.ink : auto.accent, scale, drop }
    : { ...base, print: words ? "text" : undefined, text: words, face, ink: chosen, accent: ink === "Auto" ? auto.accent : chosen, scale, drop };
  const price = CUSTOM_PRICE[shape];
  const lost = kind !== "upload" && ink !== "Auto" && (ink === colour || (ink === "Black" && colour === "Charcoal"));

  async function pickFile(file?: File) {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) return setError({ at: "file", text: "Please choose a PNG, JPG or WebP picture." });
    if (file.size > MAX_FILE) return setError({ at: "file", text: "This file is larger than 5 MB. Please choose a smaller one." });
    try {
      setArt({ ...(await shrink(file)), name: file.name });
      setError(undefined);
    } catch {
      setError({ at: "file", text: "We could not open this picture. Please try another file." });
    }
  }

  function add() {
    const fail = (t: string) => { setError({ at: "add", text: t }); return false; };
    if (kind === "text" && !words) return fail("Type the words you want on the tee.");
    if (kind === "upload" && !art) return fail("Choose your artwork first.");
    if (kind === "upload" && !allowed) return fail("Please confirm that you may print this artwork.");
    if (!size) return fail("Pick a size.");
    const summary = kind === "text" ? `Text “${words}” in ${faceNames[face]}` : kind === "graphic" ? `Graphic: ${studioPrints.find((p) => p.id === print)!.name}` : `Your artwork: ${art!.name}`;
    setError(undefined);
    return addToBag({ productId: "custom", colour, size, quantity, design: { tee, summary: `${summary}, ${shape} fit` } }, "Your custom tee");
  }

  return (
    <div className="grid lg:grid-cols-[minmax(0,1.2fr)_minmax(400px,1fr)]">
      <div ref={picture} className="wall sticky top-16 z-10 h-[40svh] overflow-hidden border-b border-line lg:top-0 lg:h-dvh lg:border-b-0 lg:border-r">
        <Tee {...tee} label={`Your design on a ${colour.toLowerCase()} ${shape} T-shirt`} className="absolute inset-0 m-auto h-[92%] w-[92%] lg:h-[82%] lg:w-[88%]" />
        <p className="label absolute left-5 top-5 hidden tracking-[0.3em] lg:block">Live preview</p>
      </div>

      <div className="grid content-start gap-7 px-5 py-8 md:px-9 lg:py-12 xl:px-12">
        <header>
          <p className="eyebrow">Design / Customize / Wear</p>
          <h1 className="poster mt-3 text-6xl xl:text-7xl">Custom T-shirt studio</h1>
          <p className="mt-3 max-w-[52ch] text-dim">Pick a tee, add your design and see it straight away. We print on the front.</p>
        </header>

        <Group title="1. Your design">
          <div className="mb-5 grid grid-cols-3 gap-2">{kinds.map(([k, name]) => <Option key={k} on={kind === k} onClick={() => { setKind(k); setError(undefined); }} className="label px-1">{name}</Option>)}</div>

          {kind === "text" && (
            <>
              <label htmlFor={`${id}-text`} className="mb-1.5 block font-medium">Your words</label>
              <input id={`${id}-text`} value={text} maxLength={40} autoComplete="off" onChange={(e) => setText(e.target.value)} className="field" aria-describedby={`${id}-text-note`} />
              <p id={`${id}-text-note`} className="mt-1.5 text-sm text-dim">{text.length} of 40 letters. Hindi works too.</p>
              <p id={`${id}-face`} className="mb-2 mt-4 font-medium">Lettering</p>
              <div role="group" aria-labelledby={`${id}-face`} className="flex flex-wrap gap-2">{(Object.keys(FACES) as PrintFace[]).map((f) => <Option key={f} on={face === f} onClick={() => setFace(f)} style={FACES[f]} className="text-lg">{faceNames[f]}</Option>)}</div>
            </>
          )}
          {kind === "graphic" && (
            <div className="grid grid-cols-4 gap-2">{studioPrints.map((p) => <button key={p.id} type="button" aria-label={p.name} aria-pressed={print === p.id} onClick={() => setPrint(p.id)} className={`wall border-2 p-1.5 ${print === p.id ? "border-red" : "border-line hover:border-fg"}`}><Tee shape="regular" color={colours[colour].hex} print={p.id} {...auto} /></button>)}</div>
          )}
          {kind === "upload" && (
            <>
              <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-[4px] border border-dashed border-edge p-4 text-center hover:border-fg has-focus-visible:outline-2 has-focus-visible:outline-white">
                <Upload aria-hidden className="size-6 text-flame" /><span className="font-medium">{art ? "Choose another picture" : "Choose a picture"}</span><span className="text-sm text-dim">PNG, JPG or WebP, up to 5 MB. PNG with a clear background prints best.</span>
                <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => { pickFile(e.target.files?.[0]); e.target.value = ""; }} />
              </label>
              {error?.at === "file" && <p role="alert" className="mt-2 text-flame">{error.text}</p>}
              {art && <p className="mt-3 flex items-center justify-between gap-3"><span className="min-w-0 break-words text-[15px]">{art.name}{art.small && <span className="block text-warn">This picture is small and may look soft in print. 1,200 px or more is better.</span>}</span><button type="button" aria-label="Remove picture" onClick={() => setArt(undefined)} className="icon-btn"><Trash2 className="size-5" /></button></p>}
              <label className="mt-3 flex min-h-11 items-start gap-3 text-[15px]"><input type="checkbox" checked={allowed} onChange={(e) => setAllowed(e.target.checked)} className="check mt-0.5" />I made this artwork or have permission to print it.</label>
            </>
          )}
          {kind !== "upload" && (
            <><p id={`${id}-ink`} className="mb-2 mt-5 font-medium">Print colour</p><div role="group" aria-labelledby={`${id}-ink`} className="flex flex-wrap gap-2">{(Object.keys(printInks) as Ink[]).map((i) => <Option key={i} on={ink === i} onClick={() => setInk(i)}>{i}</Option>)}</div>{lost && <p role="status" className="mt-2 text-warn">This print colour will hardly show on a {colour.toLowerCase()} tee.</p>}</>
          )}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="font-medium">Print size<input type="range" min={0.5} max={1.25} step={0.05} value={scale} onChange={(e) => setScale(+e.target.value)} className="mt-2 block h-11 w-full accent-red" /></label>
            <label className="font-medium">Move up or down<input type="range" min={-40} max={200} step={10} value={drop} onChange={(e) => setDrop(+e.target.value)} className="mt-2 block h-11 w-full accent-red" /></label>
          </div>
        </Group>

        <Group title="2. Your tee">
          <div className="grid grid-cols-2 gap-2">{(["oversized", "regular"] as const).map((s) => <Option key={s} on={shape === s} onClick={() => setShape(s)}><span className="font-medium">{s === "oversized" ? "Oversized" : "Regular fit"}</span> <span className="whitespace-nowrap">{money(CUSTOM_PRICE[s])}</span></Option>)}</div>
          <p className="mb-2 mt-5 font-medium">Colour: <span className="font-normal text-dim">{colour}</span></p>
          <div className="flex flex-wrap gap-2">{colourNames.map((c) => <button key={c} type="button" aria-label={c} aria-pressed={c === colour} onClick={() => setColour(c)} className={`grid size-11 place-items-center rounded-full border-2 ${c === colour ? "border-red" : "border-transparent hover:border-edge"}`}><span className="size-8 rounded-full border border-fg/50" style={{ backgroundColor: colours[c].hex }} /></button>)}</div>
          <p className="mb-2 mt-5 flex justify-between font-medium">Size <Link href="/size-guide" className="link font-normal">Size guide</Link></p>
          <div className="flex flex-wrap gap-2">{sizes.map((s) => <Option key={s} on={size === s} onClick={() => { setSize(s); setError(undefined); }} className="label min-w-14 text-lg">{s}</Option>)}</div>
        </Group>

        <div className="border-t border-line pt-5">
          <p className="flex items-baseline justify-between"><span className="text-3xl font-semibold">{money(price * quantity)}</span><span className="text-[15px] text-dim">Includes all taxes</span></p>
          <p role="alert" className="mt-3 text-flame empty:hidden">{error?.at === "add" ? error.text : ""}</p>
          <div className="mt-4 flex flex-wrap gap-3"><Quantity name="your custom tee" value={quantity} max={rules.maxPerLine} onChange={setQuantity} /><AddToBag picture={picture} onAdd={add} className="flex-1" /></div>
          <p className="mt-4 text-[15px] text-dim">Made for you, so custom tees can be returned only if they arrive damaged or wrong. Need more than {rules.maxPerLine}? <Link href="/corporate" className="link text-fg">Ask for a bulk price</Link></p>
        </div>
      </div>
    </div>
  );
}
