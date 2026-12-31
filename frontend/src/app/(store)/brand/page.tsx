import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/ui/Photo";
import { artwork, photos } from "@/data/photos";

export const metadata: Metadata = { title: "Our story", description: "Why Fashionista Engine makes T-shirts you can make your own." };

const steps = [
  ["Draw", "Every print in the shop starts as our own drawing. Yours can start as a line of text, a logo or a photo of a napkin."],
  ["Preview", "You see the design on the tee, in your colour and size, before you pay for it."],
  ["Print", "Custom tees are made after you order, so nothing is printed that nobody asked for."],
  ["Check", "Each piece is looked at for print, stitching and size before it is packed."],
];

export default function Brand() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-y-0 left-0 w-full lg:w-3/5"><Photo photo={artwork.story} preload sizes="(min-width: 1024px) 55vw, 100vw" /></div>
        <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black via-black/70 to-black/20 lg:bg-linear-to-l lg:from-black lg:from-42% lg:via-black/50 lg:via-60% lg:to-transparent" />
        <div className="wrap relative flex min-h-[520px] items-end py-12 lg:min-h-[640px] lg:items-center lg:justify-end">
          <div className="lg:w-[46%]"><p className="eyebrow">The brand story</p><h1 className="mt-4 font-serif text-5xl uppercase leading-none md:text-7xl">Fashionista Engine</h1><p className="mt-6 max-w-[48ch] text-lg leading-relaxed">Born from a passion for self-expression, Fashionista Engine blends creative freedom with premium craftsmanship. We create more than T-shirts. We create wearable identity for individuals, teams, and brands.</p></div>
        </div>
      </section>

      <section aria-labelledby="why" className="wrap grid gap-8 py-14 lg:grid-cols-2 lg:gap-16 lg:py-20">
        <h2 id="why" className="poster text-6xl md:text-8xl">A tee is the first thing people read about you</h2>
        <div className="prose self-end text-lg"><p>A name on the back of a team. A joke only four friends understand. A logo worn by people who built the company. Clothes say these things before anyone speaks.</p><p>So we built the shop around one question: what do you want yours to say? You can pick one of our prints, or open the studio and put your own words on a blank tee.</p></div>
      </section>

      <section aria-labelledby="how" className="border-y border-line bg-panel">
        <div className="wrap py-14 lg:py-20">
          <h2 id="how" className="font-serif text-4xl uppercase md:text-5xl">How a tee gets made</h2>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 xl:grid-cols-4">{steps.map(([title, text], i) => <li key={title} className="border-t-2 border-red pt-5"><span className="label text-flame">Step {i + 1}</span><h3 className="tall mt-1 text-3xl font-medium">{title}</h3><p className="mt-2 text-dim">{text}</p></li>)}</ol>
        </div>
      </section>

      <section className="grid lg:grid-cols-2">
        <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[460px]"><Photo photo={photos.storyCrew} sizes="(min-width: 1024px) 45vw, 100vw" /></div>
        <div className="flex flex-col items-start justify-center gap-5 px-5 py-14 md:px-9 lg:px-14"><h2 className="poster text-6xl md:text-7xl">Your turn</h2><p className="max-w-[44ch] text-lg text-dim">Start with a word, a drawing or a logo. You will see it on a tee in under a minute.</p><Link href="/customize" className="btn">Start customizing<ArrowRight /></Link></div>
      </section>
    </>
  );
}
