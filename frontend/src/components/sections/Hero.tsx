"use client";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Swiper as SwiperType } from "swiper";
import { A11y, Autoplay, Keyboard } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { heroFilm, photos, type Photo as PhotoData } from "@/data/photos";
import { FBars } from "../art/prints";
import { Photo } from "../Photo";

const DELAY = 4500;
const INK = "#00142D";
const GOLD = "#FDB000";

type Slide = {
  lead: string; accent: string; text: string; cta: string; href: string; photo: PhotoData;
  /** Panel colour, the F bars drawn on it, and the slanted stripe between panel and photo */
  bg: string; bars: string; stripe: string; dark: boolean; flip?: boolean;
};

const slides: Slide[] = [
  { lead: "Oversized,", accent: "properly.", text: "Dropped shoulders, a boxy cut and prints big enough to read across the road.", cta: "Shop oversized", href: "/oversized", photo: photos.heroOversized, bg: GOLD, bars: "#ffc94d", stripe: INK, dark: false, flip: true },
  { lead: "One crew,", accent: "one tee.", text: "Names and numbers for college fests, office teams and Sunday cricket.", cta: "Plan a bulk order", href: "/bulk-orders", photo: photos.heroCrew, bg: "#c9d8e8", bars: "#dde7f1", stripe: GOLD, dark: false },
  { lead: "Better", accent: "together.", text: "Matching couple tees, printed as a pair and made to be photographed.", cta: "Shop couple tees", href: "/couple-tees", photo: photos.heroCouple, bg: "#7d1628", bars: "#952338", stripe: GOLD, dark: true, flip: true },
  { lead: "Say it", accent: "desi style.", text: "Tapri tales, highway poetry and everything your mausi would quote.", cta: "Shop Desi Swag", href: "/desi-swag", photo: photos.heroDesi, bg: "#1f4d3c", bars: "#2a6550", stripe: GOLD, dark: true },
];

/** Slide 1 is the film; the photo slides follow */
const names = ["Hero film", ...slides.map((s) => `${s.lead} ${s.accent}`)];

export function Hero() {
  const swiper = useRef<SwiperType | null>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(0);
  // Photos load one slide ahead, so the first screen only waits for its own
  const [loaded, setLoaded] = useState(1);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      swiper.current?.autoplay.stop();
      setPlaying(false);
    }
  }, []);

  // The film runs only while its slide is showing, and stops with the same pause button
  useEffect(() => {
    if (playing && active === 0) film.current?.play().catch(() => {}); // blocked autoplay leaves the poster
    else film.current?.pause();
  }, [active, playing]);

  const toggle = () => {
    if (playing) swiper.current?.autoplay.stop();
    else swiper.current?.autoplay.start();
    setPlaying(!playing);
  };

  return (
    <section aria-label="Featured" className="hero relative">
      <Swiper
        modules={[Autoplay, Keyboard, A11y]}
        autoplay={{ delay: DELAY, disableOnInteraction: false, pauseOnMouseEnter: true }}
        rewind
        speed={500}
        keyboard={{ onlyInViewport: true }}
        onSwiper={(s) => { swiper.current = s; }}
        onSlideChange={(s) => { setActive(s.activeIndex); setLoaded((n) => Math.max(n, s.activeIndex + 1)); }}
        onAutoplayTimeLeft={(_, __, left) => { bar.current?.style.setProperty("transform", `scaleX(${Math.min(1, Math.max(0, 1 - left))})`); }}
        className="h-[min(600px,calc(100svh-240px))] min-h-[500px] md:h-[clamp(500px,49vw,700px)]"
      >
        <SwiperSlide data-swiper-autoplay={heroFilm.seconds * 1000} className="overflow-hidden bg-ink">
          <Link href="#studio" aria-label="Design your own T-shirt" tabIndex={active === 0 ? 0 : -1} className="absolute inset-0 -outline-offset-4">
            <picture>
              <source media="(max-width: 767px)" srcSet={heroFilm.smallPoster.src} />
              {/* Plain img: next/image cannot switch to a different picture by screen shape */}
              <img src={heroFilm.poster.src} alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover" style={{ objectPosition: heroFilm.poster.focus }} />
            </picture>
            <video ref={film} aria-hidden muted loop playsInline preload="none" tabIndex={-1} className="absolute inset-0 size-full object-cover" style={{ objectPosition: heroFilm.poster.focus }}>
              <source src={heroFilm.small} type="video/mp4" media="(max-width: 767px)" />
              <source src={heroFilm.wide} type="video/mp4" />
            </video>
          </Link>
        </SwiperSlide>
        {slides.map((s, k) => {
          const i = k + 1;
          return (
            <SwiperSlide key={s.lead} style={{ backgroundColor: s.bg }} className="overflow-hidden">
              <svg aria-hidden viewBox="225 150 260 270" className={`absolute -top-[12%] h-[130%] ${s.flip ? "left-[-8%]" : "right-[-8%]"}`}><FBars ink={s.bars} accent={s.bars} /></svg>
              <div aria-hidden className={`hero-cut hero-stripe ${s.flip ? "is-flip" : ""}`} style={{ backgroundColor: s.stripe }} />
              <div className={`hero-cut ${s.flip ? "is-flip" : ""}`}>
                <Photo photo={s.photo} sizes="(min-width: 768px) 64vw, 100vw" className="shot" loading={i <= loaded ? "eager" : "lazy"} />
              </div>
              <div className={`relative flex h-full flex-col justify-end pb-16 md:justify-center md:pb-0 ${s.flip ? "md:w-[42%]" : "md:ml-auto md:w-[37%]"}`}>
                <div className={`copy relative z-10 px-6 ${s.flip ? "md:px-8 lg:pl-20 lg:pr-12" : "md:pl-4 lg:pl-6 lg:pr-16"} ${s.dark ? "text-white" : "text-ink"}`}>
                  <h2 className="font-display text-[clamp(2.35rem,4.7vw,5rem)] font-extrabold leading-[1.02] tracking-tight">
                    {s.lead}<br /><em className={s.dark ? "text-gold" : ""}>{s.accent}</em>
                  </h2>
                  <p className="mt-3 max-w-[36ch] text-base md:mt-5 lg:text-lg" style={{ "--i": 1 } as React.CSSProperties}>{s.text}</p>
                  <div className="mt-4 md:mt-8" style={{ "--i": 2 } as React.CSSProperties}>
                    <Link href={s.href} tabIndex={i === active ? 0 : -1} className={`btn ${s.dark ? "" : "btn-ink"}`}>{s.cta}</Link>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>

      <button type="button" aria-label="Previous slide" onClick={() => swiper.current?.slidePrev()} className="round-btn absolute left-4 top-1/2 z-10 hidden -translate-y-1/2 lg:grid"><ChevronLeft /></button>
      <button type="button" aria-label="Next slide" onClick={() => swiper.current?.slideNext()} className="round-btn absolute right-4 top-1/2 z-10 hidden -translate-y-1/2 lg:grid"><ChevronRight /></button>

      {/* On its own dark pill, so it reads on any photo */}
      <div className="absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 items-center rounded-full bg-ink/75 pl-3 md:bottom-5">
        {names.map((name, i) => (
          <button key={name} type="button" aria-label={`Slide ${i + 1}: ${name}`} aria-current={i === active} onClick={() => swiper.current?.slideTo(i)} className="group px-1 py-4">
            <span className={`block h-1.5 -skew-x-[24deg] overflow-hidden transition-[width] duration-300 ${i === active ? "w-12" : "w-6"} bg-white/45`}>
              {i === active && <span ref={bar} className="block h-full origin-left bg-gold" />}
            </span>
          </button>
        ))}
        <button type="button" aria-label={playing ? "Pause slides" : "Play slides"} onClick={toggle} className="grid size-11 place-items-center text-white">
          {playing ? <Pause className="size-4 fill-current" /> : <Play className="size-4 fill-current" />}
        </button>
      </div>
    </section>
  );
}
