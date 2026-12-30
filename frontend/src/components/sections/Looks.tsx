"use client";
import { ChevronLeft, ChevronRight, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import type { Swiper as SwiperType } from "swiper";
import { A11y } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { byId, looks, rupees } from "@/data/catalog";
import { addToBag } from "@/lib/store";
import { Tee } from "../art/Tee";
import { Photo } from "../Photo";

/** Centre look is 1.3x, its neighbours 1x, the outer pair 0.7x. Runs on every drag frame, so sizes follow the finger. */
function scaleSlides(s: SwiperType) {
  const wide = window.innerWidth >= 1024;
  for (const el of s.slides as (HTMLElement & { progress: number })[]) {
    const inner = el.firstElementChild as HTMLElement | null;
    if (!inner) continue;
    const p = Math.max(-3, Math.min(3, el.progress));
    const d = Math.abs(p);
    if (!wide) { inner.style.transform = `scale(${1 - Math.min(d, 1) * 0.08})`; continue; }
    const scale = d <= 1 ? 1.3 - 0.3 * d : Math.max(0.7, 1 - 0.3 * (d - 1));
    const push = d <= 1 ? 21 * d : 21 - Math.min(1, d - 1) * 8;
    inner.style.transform = `translateX(${-Math.sign(p) * push}%) scale(${scale})`;
    el.style.zIndex = String(10 - Math.round(d * 2));
  }
}

export function Looks() {
  const swiper = useRef<SwiperType | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [look, setLook] = useState(looks[0]);
  const arrow = "round-btn absolute top-1/2 z-20 hidden -translate-y-1/2 lg:grid";

  return (
    <section aria-labelledby="looks-title" className="mt-12 md:px-11">
      <div className="relative mx-auto max-w-[1337px] bg-mist pb-8 pt-5">
        <h2 id="looks-title" className="text-center font-display text-xl font-bold md:text-2xl">Season’s Standout Looks</h2>
        <Swiper
          modules={[A11y]}
          loop
          centeredSlides
          watchSlidesProgress
          slidesPerView={1.32}
          breakpoints={{ 768: { slidesPerView: 3 }, 1024: { slidesPerView: 5 } }}
          speed={380}
          onSwiper={(s) => { swiper.current = s; }}
          onProgress={scaleSlides}
          onSetTransition={(s, ms) => s.slides.forEach((el) => { if (el.firstElementChild) (el.firstElementChild as HTMLElement).style.transitionDuration = `${ms}ms`; })}
          className="looks mt-4 lg:!py-14"
        >
          {looks.map((l) => (
            <SwiperSlide key={l.id}>
              <div className="relative mx-auto w-[95%] border-4 border-white bg-white shadow-card ease-out-soft">
                <div className="relative aspect-[2/3] overflow-hidden bg-mist">
                  <Photo photo={l.photo} sizes="(min-width: 1024px) 26vw, (min-width: 768px) 33vw, 76vw" />
                </div>
                <button type="button" onClick={() => { setLook(l); dialog.current?.showModal(); }} aria-label={`Shop all tees for this look: ${l.photo.alt}`} className="absolute bottom-3 right-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-ink shadow-card transition-colors hover:bg-gold">
                  <ShoppingBag className="size-4" />Shop all
                </button>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
        <button type="button" aria-label="Previous look" onClick={() => swiper.current?.slidePrev()} className={`${arrow} -left-5`}><ChevronLeft /></button>
        <button type="button" aria-label="Next look" onClick={() => swiper.current?.slideNext()} className={`${arrow} -right-5`}><ChevronRight /></button>
      </div>

      <dialog ref={dialog} aria-labelledby="look-dialog-title" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }} className="w-[min(440px,calc(100vw-32px))] rounded-lg bg-white text-ink shadow-lift">
        <div className="flex items-center justify-between py-2 pl-5 pr-2">
          <h3 id="look-dialog-title" className="font-display font-bold">Tees to try with this look</h3>
          <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className="grid size-11 place-items-center"><X /></button>
        </div>
        <ul className="grid max-h-[65dvh] gap-3 overflow-y-auto px-5 pb-5">
          {look.items.map(byId).map((p) => (
            <li key={p.id} className="flex items-center gap-4 bg-mist p-3">
              <Tee {...p.tee} className="w-24 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold leading-snug"><Link href={`/tee/${p.id}`} className="hover:underline">{p.name}</Link></p>
                <p className="mb-2 mt-0.5 text-sm font-bold">{rupees(p.price)}</p>
                <button type="button" onClick={() => { addToBag(p.id, p.name); dialog.current?.close(); }} className="btn px-5">Add to bag</button>
              </div>
            </li>
          ))}
        </ul>
      </dialog>
    </section>
  );
}
