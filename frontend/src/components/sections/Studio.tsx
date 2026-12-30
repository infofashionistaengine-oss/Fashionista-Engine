"use client";
import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { C, rupees } from "@/data/catalog";
import { addToBag } from "@/lib/store";
import { Print, type PrintId } from "../art/prints";
import { Tee } from "../art/Tee";

const colours: { name: string; hex: string; dark: boolean }[] = [
  { name: "White", hex: C.white, dark: false }, { name: "Black", hex: C.black, dark: true }, { name: "Navy", hex: C.navy, dark: true },
  { name: "Gold", hex: C.gold, dark: false }, { name: "Maroon", hex: C.maroon, dark: true }, { name: "Sky", hex: C.sky, dark: false },
  { name: "Sage", hex: C.sage, dark: false }, { name: "Lilac", hex: C.lilac, dark: false }, { name: "Coral", hex: C.coral, dark: false }, { name: "Forest", hex: C.forest, dark: true },
];
const prints: { id: PrintId; name: string }[] = [
  { id: "chai", name: "Chai" }, { id: "rickshaw", name: "Rickshaw" }, { id: "daisy", name: "Daisy" }, { id: "pahad", name: "Mountains" },
  { id: "orbit", name: "Orbit" }, { id: "sunset", name: "Sunset" }, { id: "bindaas", name: "Bindaas" }, { id: "gully", name: "Cricket" },
];
type Fit = "regular" | "oversized";
type Design = { colour: number; print: PrintId; text: string; fit: Fit };

/** The campaign loop. It plays by itself until the visitor changes something. */
const reel: Design[] = [
  { colour: 3, print: "text", text: "Mera wala", fit: "regular" }, { colour: 5, print: "chai", text: "", fit: "oversized" },
  { colour: 4, print: "text", text: "Late but great", fit: "regular" }, { colour: 0, print: "rickshaw", text: "", fit: "oversized" },
  { colour: 7, print: "daisy", text: "", fit: "regular" }, { colour: 9, print: "gully", text: "", fit: "regular" },
];
const PRICE: Record<Fit, number> = { regular: 599, oversized: 799 };

export function Studio() {
  const [design, setDesign] = useState<Design>(reel[0]);
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => { if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(true); }, []);
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => { const n = (step + 1) % reel.length; setStep(n); setDesign(reel[n]); }, 2400);
    return () => clearTimeout(t);
  }, [playing, step]);

  const edit = (patch: Partial<Design>) => { setPlaying(false); setDesign((d) => ({ ...d, ...patch })); };
  const colour = colours[design.colour];
  const ink = colour.dark ? "#FFFFFF" : "#00142D";
  const light = !colour.dark && colour.hex !== C.gold && colour.hex !== C.coral;
  // Gold lettering disappears on pale tees, so words switch to red there
  const accent = colour.hex === C.gold ? "#FFFFFF" : colour.hex === C.coral ? "#FFD66B" : light && design.print === "text" ? "#C8321F" : "#FDB000";
  const words = design.print === "text" ? design.text : "";
  const label = `${colour.name} ${design.fit} tee ${words ? `printed with “${words}”` : design.print === "text" ? "with no print yet" : `with the ${prints.find((p) => p.id === design.print)?.name} print`}`;

  return (
    <section id="studio" aria-labelledby="studio-title" className="relative mt-7 overflow-hidden bg-ink text-white">
      <div aria-hidden className="absolute inset-y-0 left-[18%] w-[26%] -skew-x-12 bg-ink-2" />
      <div aria-hidden className="absolute inset-y-0 left-[50%] w-[7%] -skew-x-12 bg-ink-2" />
      <div className="relative mx-auto grid max-w-[1425px] items-center lg:min-h-[720px] lg:grid-cols-[1fr_400px] lg:pr-11">
        <div className="relative h-[440px] md:h-[640px] lg:h-[720px]">
          <h2 id="studio-title" className="absolute inset-x-0 top-7 text-center font-display font-black uppercase italic leading-[0.86] md:top-10">
            <span className="block text-[8vw] lg:text-[calc((100vw-445px)*0.058)] 2xl:text-6xl">What’s your</span>
            <span className="block mt-1 text-[24vw] tracking-tighter text-gold lg:text-[calc((100vw-445px)*0.215)] 2xl:text-[14.5rem]">print?</span>
          </h2>
          <div key={playing ? step : "edit"} className={`absolute inset-x-0 bottom-4 mx-auto w-[min(76%,380px)] md:w-[480px] lg:bottom-6 lg:w-[520px] ${playing ? "animate-swap" : ""}`}>
            <Tee label={label} shape={design.fit} color={colour.hex} print={design.print} text={words} ink={ink} accent={accent} className="w-full" />
          </div>
          <button type="button" aria-label={playing ? "Pause the design loop" : "Play the design loop"} onClick={() => setPlaying(!playing)} className="absolute bottom-4 left-4 grid size-12 place-items-center rounded-full bg-white/15 backdrop-blur transition-colors hover:bg-gold hover:text-ink md:left-11">
            {playing ? <Pause className="size-5 fill-current" /> : <Play className="size-5 fill-current" />}
          </button>
        </div>

        <div className="bg-white p-5 text-ink md:mx-auto md:mb-10 md:w-[560px] lg:mb-0 lg:w-auto lg:p-7">
          <p className="font-display text-xl font-bold">Make it yours</p>
          <label htmlFor="studio-text" className="mt-4 block text-sm font-semibold">Your words</label>
          <input id="studio-text" type="text" maxLength={24} value={words} placeholder="Type up to 24 characters" onFocus={() => setPlaying(false)} onChange={(e) => edit({ print: "text", text: e.target.value })} className="mt-1.5 h-12 w-full border border-steel px-3 text-base placeholder:text-steel" />

          <fieldset className="mt-5">
            <legend className="mb-2 text-sm font-semibold">Or pick a print</legend>
            <div className="grid grid-cols-4 gap-2">
              {prints.map((p) => (
                <button key={p.id} type="button" aria-label={p.name} aria-pressed={design.print === p.id} onClick={() => edit({ print: p.id })} className={`bg-mist p-2.5 transition-shadow ${design.print === p.id ? "shadow-[inset_0_0_0_3px_var(--color-gold)]" : "hover:shadow-[inset_0_0_0_2px_var(--color-line)]"}`}>
                  <svg aria-hidden viewBox="-10 -5 420 420" className="mx-auto w-full max-w-16"><Print id={p.id} ink="#00142D" accent="#FDB000" /></svg>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-5">
            <legend className="mb-1 text-sm font-semibold">Tee colour: <span className="font-normal">{colour.name}</span></legend>
            <div className="-ml-1 grid grid-cols-[repeat(10,minmax(0,1fr))]">
              {colours.map((c, i) => (
                <button key={c.name} type="button" aria-label={c.name} aria-pressed={i === design.colour} onClick={() => edit({ colour: i })} className="grid h-11 place-items-center">
                  <span className={`size-7 -skew-x-12 rounded-[3px] border border-ink/25 transition-shadow ${i === design.colour ? "shadow-[0_0_0_2px_#fff,0_0_0_5px_var(--color-ink)]" : ""}`} style={{ backgroundColor: c.hex }} />
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-4">
            <legend className="mb-2 text-sm font-semibold">Fit</legend>
            <div className="flex gap-3 px-1">
              {(["regular", "oversized"] as const).map((f) => (
                <button key={f} type="button" aria-pressed={design.fit === f} onClick={() => edit({ fit: f })} className={`slant min-h-11 flex-1 text-sm font-semibold capitalize ${design.fit === f ? "" : "[--slant-bg:#fff] [--slant-line:var(--color-steel)]"}`}>{f}</button>
              ))}
            </div>
          </fieldset>

          <div className="mt-6 flex items-center justify-between gap-4">
            <p className="font-display text-2xl font-bold tabular-nums">{rupees(PRICE[design.fit])}</p>
            <button type="button" disabled={design.print === "text" && !words.trim()} onClick={() => { setPlaying(false); addToBag("custom", "Your custom tee"); }} className="btn btn-ink flex-1 disabled:pointer-events-none disabled:opacity-45">Add to bag</button>
          </div>
        </div>
      </div>
    </section>
  );
}
