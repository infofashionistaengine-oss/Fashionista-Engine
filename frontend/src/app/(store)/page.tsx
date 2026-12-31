import { ArrowRight, Gem, Headset, PencilRuler, Truck } from "lucide-react";
import Link from "next/link";
import { Hero } from "@/components/home/Hero";
import { NewArrivals, ShopGrid } from "@/components/home/Products";
import { Photo } from "@/components/ui/Photo";
import { artwork, type Photo as PhotoData } from "@/data/photos";
import { collectionStrip } from "@/data/site";

const drops: { name: string; href: string; photo: PhotoData }[] = [
  { name: "Graphic Lab", href: "/collections/graphic-lab", photo: artwork.graphic },
  { name: "Women’s Edit", href: "/shop?for=women", photo: artwork.women },
  { name: "Oversized", href: "/collections/oversized", photo: artwork.oversized },
  { name: "Couple Edit", href: "/collections/couple-edit", photo: artwork.couple },
];
const campaign = [
  { name: ["Urban", "Form"], href: "/campaign#urban-form", photo: artwork.urban },
  { name: ["The", "Runway", "Edit"], href: "/campaign#the-runway-edit", photo: artwork.runway },
  { name: ["Modern", "Classics"], href: "/campaign#modern-classics", photo: artwork.classics },
];
/** From the client's design. Check that these numbers are true before launch. */
const stats = [["10K+", "Custom designs"], ["500+", "Corporate clients"], ["∞", "Creative possibilities"]];
const promises = [
  { icon: Gem, title: "Premium fabric", text: "Soft. Durable. Comfortable." },
  { icon: PencilRuler, title: "Full customization", text: "Your idea. Our craft." },
  { icon: Truck, title: "Pan India delivery", text: "Fast & reliable." },
  { icon: Headset, title: "Dedicated support", text: "We’re always here." },
];

export default function Home() {
  return (
    <>
      <Hero />

      <nav aria-label="Our collections" className="border-y border-fg/30 bg-linear-to-r from-panel-2 via-black to-panel">
        <div className="wrap flex flex-col gap-3 py-5 lg:flex-row lg:items-center lg:gap-8 lg:py-4">
          <p className="tall shrink-0 text-xl font-medium lg:text-2xl">Our <span className="lg:block">collections</span></p>
          <span aria-hidden className="hidden h-12 w-px rotate-[24deg] bg-fg/60 lg:block" />
          <ul className="rail -mx-5 flex-1 scroll-px-5 px-5 md:-mx-9 md:scroll-px-9 md:px-9 lg:mx-0 lg:justify-between lg:px-0">
            {collectionStrip.map((c, i) => (
              <li key={c.href} className="flex items-center">
                {i > 0 && <span aria-hidden className="mx-3 text-fg/60 xl:mx-1 2xl:mx-3">/</span>}
                <Link href={c.href} className="tall flex min-h-11 items-center whitespace-nowrap px-1 text-lg font-light tracking-wider transition-colors hover:text-flame xl:text-xl">{c.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <section aria-labelledby="drops-title" className="wrap grid gap-7 py-8 xl:grid-cols-[minmax(230px,0.95fr)_4fr] xl:gap-10">
        <div className="xl:pt-3">
          <p className="eyebrow">Featured drops</p>
          <h2 id="drops-title" className="poster mt-3 text-6xl xl:text-[4.6rem]">The latest <span className="xl:block">collection</span></h2>
          <p className="mt-3 max-w-[26ch] text-[17px]">Statement T-Shirts for Every Mood, Every You.</p>
          <Link href="/shop?new=1" className="btn-line mt-5">Shop new arrivals<ArrowRight /></Link>
        </div>
        <ul className="reveal-each grid grid-cols-2 gap-3 lg:grid-cols-4">
          {drops.map((d) => (
            <li key={d.name}>
              <Link href={d.href} className="group relative block aspect-[140/163] overflow-hidden border border-fg/25 bg-panel">
                <Photo photo={d.photo} decorative sizes="(min-width: 1024px) 20vw, 50vw" className="transition-transform duration-700 ease-out-soft group-hover:scale-104" />
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-black via-black/70 to-transparent" />
                <span className="tall absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-3 text-lg font-light tracking-wide md:p-4 md:text-xl">{d.name}<ArrowRight className="size-5 shrink-0 transition-transform" /></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <NewArrivals />

      <section aria-labelledby="studio-title" className="relative isolate overflow-hidden border-y border-fg/35 bg-[#3a0206] lg:aspect-[797/152]">
        <div className="relative h-52 sm:h-64 lg:absolute lg:inset-0 lg:-z-10 lg:h-auto"><Photo photo={{ ...artwork.studio, focus: undefined }} sizes="(min-width: 1024px) 90vw, 260vw" className="object-left" /></div>
        <div className="flex flex-col items-start justify-center px-5 pb-8 pt-5 md:px-9 lg:absolute lg:inset-y-0 lg:left-[37.6%] lg:p-0">
          <p className="label text-sm tracking-[0.34em]">Design / Customize / Wear</p>
          <h2 id="studio-title" className="poster mt-2 text-6xl lg:text-[clamp(2.6rem,4.9vw,6rem)]">Custom T-shirt studio</h2>
          <p className="mt-2 max-w-[40ch] text-[17px] lg:text-[clamp(15px,1.25vw,19px)] lg:leading-snug">Add your text, artwork, logo or idea and we’ll turn it into a premium T-shirt.</p>
          <Link href="/customize" className="btn mt-4 xl:mt-5">Start customizing<ArrowRight /></Link>
        </div>
      </section>

      <ShopGrid />

      <section aria-labelledby="campaign-title" className="wrap grid gap-6 border-t border-fg/20 py-3 pt-8 xl:grid-cols-[minmax(200px,0.72fr)_4fr] xl:py-3 xl:pr-6">
        <div className="xl:pt-7">
          <h2 id="campaign-title" className="font-serif text-3xl uppercase leading-tight">The <span className="xl:block">campaign</span></h2>
          <span aria-hidden className="my-5 block h-0.5 w-9 bg-red" />
          <p className="label max-w-[24ch] text-base font-medium tracking-[0.1em] text-dim">A series of fashion stories by Fashionista Engine.</p>
        </div>
        <ul className="reveal-each grid gap-3 md:grid-cols-3">
          {campaign.map((c) => (
            <li key={c.href}>
              <Link href={c.href} className="group relative block aspect-[204/120] overflow-hidden bg-panel">
                <Photo photo={c.photo} decorative sizes="(min-width: 768px) 30vw, 100vw" className="transition-transform duration-700 ease-out-soft group-hover:scale-104" />
                <span aria-hidden className="absolute inset-0 bg-[radial-gradient(90%_95%_at_0%_100%,rgb(0_0_0/0.9),transparent_72%)]" />
                <span className="absolute bottom-4 left-5 font-serif text-[1.7rem] uppercase leading-[1.02] md:text-[clamp(1.1rem,2.2vw,2.5rem)]">{c.name.map((w) => <span key={w} className="block">{w}</span>)}</span>
                <span className="absolute bottom-4 right-4 grid size-10 place-items-center rounded-full border border-fg/80 transition-colors group-hover:border-red group-hover:bg-red"><ArrowRight className="size-[18px]" /></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="story-title" className="grid border-t border-fg/20 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.5fr)]">
        <div className="relative aspect-[213/142] lg:aspect-auto lg:min-h-[330px]"><Photo photo={artwork.story} sizes="(min-width: 1024px) 38vw, 100vw" /><span aria-hidden className="absolute inset-y-0 left-0 hidden w-1/4 bg-linear-to-r from-bg to-transparent lg:block" /></div>
        <div className="flex flex-col gap-8 px-5 py-9 md:px-9 lg:flex-row lg:items-center lg:py-8 xl:gap-12 xl:pr-14">
          <div className="reveal flex-1">
            <p className="eyebrow">The brand story</p>
            <h2 id="story-title" className="mt-2 font-serif text-4xl uppercase lg:whitespace-nowrap lg:text-[clamp(1.9rem,2.75vw,3.4rem)]">Fashionista Engine</h2>
            <p className="mt-4 max-w-[56ch] text-[17px] leading-relaxed text-fg/90">Born from a passion for self-expression, Fashionista Engine blends creative freedom with premium craftsmanship. We create more than T-shirts. We create wearable identity for individuals, teams, and brands.</p>
            <Link href="/brand" className="btn-line mt-5">Read our story<ArrowRight /></Link>
          </div>
          <ul className="flex flex-wrap gap-x-10 gap-y-5 border-t border-fg/30 pt-7 lg:flex-col lg:border-l lg:border-t-0 lg:py-3 lg:pl-10 xl:pl-14">
            {stats.map(([n, t], i) => (
              <li key={t} className={i ? "lg:border-t-0" : ""}>
                {i > 0 && <span aria-hidden className="mb-4 hidden h-0.5 w-8 bg-red lg:block" />}
                <span className={`block leading-none ${n === "∞" ? "-my-2 text-5xl" : "text-3xl"}`}>{n}</span><span className="label mt-1 block text-base">{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ul className="reveal-each grid border-t border-fg/20 sm:grid-cols-2 xl:grid-cols-4">
        {promises.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-center gap-6 border-line px-5 py-6 max-sm:border-b sm:border-r md:px-9 xl:justify-center xl:px-4 xl:py-7">
            <Icon aria-hidden className="size-11 shrink-0" strokeWidth={1.1} />
            <p><b className="label block text-[17px]">{title}</b><span className="text-dim">{text}</span></p>
          </li>
        ))}
      </ul>
    </>
  );
}
