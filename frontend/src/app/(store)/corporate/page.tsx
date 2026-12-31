import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { EnquiryForm } from "@/components/pages/EnquiryForm";
import { Tee } from "@/components/art/Tee";
import { Photo } from "@/components/ui/Photo";
import { photos } from "@/data/photos";

export const metadata: Metadata = { title: "Corporate and bulk orders", description: "T-shirts for companies, teams and events, from 10 pieces." };

const kinds = [
  { id: "corporate", title: "Corporate", text: "Your logo on a tee people keep wearing after the offsite. Small chest mark, big back print, or both.", tee: { shape: "regular" as const, color: "#17171a", print: "logo" as const, ink: "#ffffff" } },
  { id: "teams", title: "Teams", text: "Names and numbers for the league, the college crew or the Sunday cricket side.", tee: { shape: "back" as const, color: "#b90d18", print: "name" as const, text: "CAPTAIN", number: "10", ink: "#ffffff", accent: "#141416" } },
  { id: "events", title: "Events and merch", text: "Fests, launches, tours and channels. One design in every size, ready before the date.", tee: { shape: "oversized" as const, color: "#f3f1ed", print: "text" as const, text: "One night only", face: "tall" as const } },
];
const steps = [["Tell us", "How many, what for and by when."], ["See a price", "We reply with a price for each piece and a delivery date."], ["Approve a sample design", "Nothing is printed until you say yes to the picture."], ["Get your tees", "Packed by size, so handing them out is easy."]];

export default function Corporate() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-y-0 right-0 w-full lg:w-3/5"><Photo photo={photos.storyCrew} preload sizes="(min-width: 1024px) 55vw, 100vw" /></div>
        <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black via-black/75 to-black/20 lg:bg-linear-to-r lg:from-40% lg:via-black/60 lg:via-55% lg:to-transparent" />
        <div className="wrap relative flex min-h-[480px] flex-col items-start justify-end py-12 lg:min-h-[560px] lg:justify-center"><p className="eyebrow">Bulk and corporate</p><h1 className="poster mt-3 text-7xl md:text-9xl">Same tee.<span className="block text-red">Whole crew.</span></h1><p className="mt-5 max-w-[42ch] text-lg">Custom T-shirts for companies, teams and events, from 10 pieces.</p><a href="#ask" className="btn mt-7">Ask for a price<ArrowRight /></a></div>
      </section>
      <ul className="wrap reveal-each grid gap-5 py-14 md:grid-cols-3">
        {kinds.map((k) => <li key={k.id} id={k.id} className="border border-line bg-panel"><div className="wall p-6"><Tee {...k.tee} className="mx-auto w-full max-w-[280px]" /></div><div className="p-5 md:p-6"><h2 className="tall text-3xl font-medium">{k.title}</h2><p className="mt-2 text-dim">{k.text}</p></div></li>)}
      </ul>
      <section aria-labelledby="steps" className="border-y border-line bg-panel"><div className="wrap py-14"><h2 id="steps" className="font-serif text-4xl uppercase md:text-5xl">How it works</h2><ol className="mt-9 grid gap-7 sm:grid-cols-2 xl:grid-cols-4">{steps.map(([t, x], i) => <li key={t} className="border-t-2 border-red pt-4"><span className="label text-flame">Step {i + 1}</span><h3 className="tall mt-1 text-2xl font-medium">{t}</h3><p className="mt-1.5 text-dim">{x}</p></li>)}</ol></div></section>
      <section id="ask" aria-labelledby="ask-title" className="wrap grid gap-8 py-14 lg:grid-cols-[1fr_1.4fr] lg:gap-14"><div><h2 id="ask-title" className="poster text-6xl md:text-7xl">Ask for a price</h2><p className="mt-4 max-w-[40ch] text-lg text-dim">Share what you know. A rough idea of the design is enough to start.</p></div><div className="panel p-5 md:p-7"><EnquiryForm corporate /></div></section>
    </>
  );
}
