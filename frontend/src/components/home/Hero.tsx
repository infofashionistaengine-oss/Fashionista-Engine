"use client";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Photo } from "@/components/ui/Photo";
import { artwork, photos } from "@/data/photos";

const slides = [
  { label: "Runway edition", top: "Fashion", bottom: "Reimagined", text: ["Custom T-shirts", "Streetwear", "Lifestyle"], cta: "Explore collections", href: "/collections", photo: artwork.hero },
  { label: "Custom studio", top: "Wear your", bottom: "Own words", text: ["Your text", "Your artwork", "Your logo"], cta: "Start customizing", href: "/customize", photo: photos.trendSlogan },
  { label: "Oversized edit", top: "Built", bottom: "Oversized", text: ["Dropped shoulders", "Heavy cotton", "Wide body"], cta: "Shop oversized", href: "/collections/oversized", photo: photos.heroIdea },
];

export function Hero() {
  const [at, setAt] = useState(0);
  const s = slides[at];
  return (
    <section aria-label="Featured" className="@container relative overflow-hidden bg-black">
      <div key={at} className="absolute inset-0 animate-settle lg:left-auto lg:w-[62%]">
        <Photo photo={s.photo} sizes="(min-width: 1024px) 60vw, 100vw" preload={at === 0} fetchPriority="high" />
        {at > 0 && <span aria-hidden className="absolute inset-y-0 right-[4%] w-[26%] -skew-x-[14deg] bg-red/75 mix-blend-multiply" />}
      </div>
      {/* Phones: dark from below. Laptops: dark from the left, like a wall in shadow */}
      <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black via-black/70 via-35% to-transparent to-65% lg:bg-linear-to-r lg:from-black lg:from-37% lg:via-black/45 lg:via-44% lg:to-54%" />

      {at > 0 && <div aria-hidden className="absolute inset-x-0 top-0 hidden h-1/4 bg-linear-to-b from-black/80 to-transparent lg:block" />}

      <div className="relative flex min-h-[calc(88svh-64px)] flex-col justify-between gap-10 px-5 pb-7 pt-6 md:px-9 lg:h-[clamp(560px,49.6cqw,960px)] lg:min-h-0 lg:px-[4.8cqw] lg:pb-[1.6cqw] lg:pt-[2cqw]">
        <div className="flex items-start justify-between gap-6">
          <Image src="/brand/fe-logo-light.png" alt="Fashionista Engine, engineering the fashion" width={1288} height={402} sizes="300px" loading="eager" className="hidden h-auto w-[clamp(210px,21cqw,330px)] lg:-ml-[1.6cqw] lg:block" />
          <p className="label hidden whitespace-nowrap pt-2 text-[clamp(12px,1.12cqw,17px)] tracking-[0.18em] [text-shadow:0_1px_8px_#000] lg:-mr-[2.4cqw] lg:block">Custom fashion<Slash />Limited drops<Slash />Premium quality</p>
        </div>
        <div>
          <p key={`a${at}`} className="label mb-4 animate-rise text-base tracking-[0.42em]"><span className="text-flame">{s.label.slice(0, 3)}</span>{s.label.slice(3)}</p>
          <h1 key={`b${at}`} className="poster animate-rise text-[clamp(5rem,27cqw,11rem)] !leading-[0.83] tracking-[0.01em] lg:text-[clamp(6rem,12.9cqw,15rem)]">
            <span className="block w-fit bg-linear-to-r from-[#f4f1ec] via-[#b9aeaa] to-[#e9e4df] bg-clip-text pr-2 text-transparent">{s.top}</span>{" "}
            <span className="block w-fit bg-linear-to-r from-[#d9d2cc] via-[#d21a25] via-48% to-[#d30a16] bg-clip-text pr-2 text-transparent">{s.bottom}</span>
          </h1>
          <p key={`c${at}`} style={{ animationDelay: "0.12s" }} className="label mt-3 flex animate-rise flex-wrap gap-x-2 text-[13px] tracking-[0.12em] sm:gap-x-3 sm:text-[15px] sm:tracking-[0.2em]">{s.text.map((t, i) => <span key={t}>{i > 0 && <span aria-hidden className="mr-2 text-dim sm:mr-3">|</span>}{t}</span>)}</p>
          <Link href={s.href} className="btn mt-6 lg:mt-[1.8cqw]">{s.cta}<ArrowRight /></Link>
          <div className="mt-5 flex gap-5 lg:mt-[1.2cqw]">
            {slides.map((x, i) => (
              <button key={x.label} type="button" aria-label={`Slide ${i + 1}: ${x.label}`} aria-current={i === at} onClick={() => setAt(i)} className={`label relative min-h-11 min-w-11 text-left text-[17px] tracking-[0.2em] ${i === at ? "text-flame" : "hover:text-flame"}`}>
                0{i + 1}<span className={`absolute bottom-1 left-0 h-0.5 w-8 origin-left bg-red transition-transform duration-300 ${i === at ? "" : "scale-x-0"}`} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
const Slash = () => <span aria-hidden className="mx-[0.9cqw] text-fg/60">/</span>;
