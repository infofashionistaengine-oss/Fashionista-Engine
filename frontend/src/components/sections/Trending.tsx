import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { trending } from "@/data/catalog";
import { Photo } from "../Photo";
import { RuledHeading } from "./Heading";

export function Trending() {
  return (
    <section className="mt-7 bg-mist pb-10 pt-6">
      <div className="wrap">
        <RuledHeading>Trending Styles</RuledHeading>
        <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-8 lg:gap-14 lg:px-6">
          {trending.map((t) => (
            <li key={t.bold}>
              <Link href={t.href} className="group relative block overflow-hidden text-white shadow-card">
                <span className="relative block aspect-[600/760] bg-ink-2">
                  <Photo photo={t.photo} decorative sizes="(min-width: 768px) 24vw, 48vw" className="transition-transform duration-700 ease-out-soft group-hover:scale-105" />
                </span>
                <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-ink/90 via-ink/55 to-transparent p-3 pt-10 font-display text-lg leading-tight md:p-4 md:pt-20">
                  <b className="block">{t.bold}</b>
                  <i className="flex items-center gap-1">{t.light}<ChevronRight className="size-4 transition-transform group-hover:translate-x-1" /></i>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
