import Link from "next/link";
import { collections } from "@/data/catalog";
import { Photo } from "../Photo";
import { Rail } from "../Rail";
import { RuledHeading } from "./Heading";

export function Collections() {
  return (
    <section className="mt-7 md:px-11">
      <div className="mx-auto max-w-[1337px] bg-mist py-5">
        <RuledHeading>Collections You’ll Love</RuledHeading>
        <div className="mt-5">
          <Rail label="Collections" outset={44} className="gap-4 px-6 [scroll-padding-inline:24px]">
            {collections.map((c) => (
              <li key={c.name} className="w-[76vw] max-w-[420px] md:w-[calc((100%-32px)/3)] md:min-w-[300px]">
                <Link href={c.href} className="group relative block overflow-hidden text-white">
                  <span className="relative block aspect-[840/640] bg-ink-2">
                    <Photo photo={c.photo} decorative sizes="(min-width: 768px) 420px, 76vw" className="transition-transform duration-700 ease-out-soft group-hover:scale-105" />
                  </span>
                  <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-ink via-ink/70 to-transparent pb-6 pt-24 text-center">
                    <span className={`text-3xl ${c.className ?? ""}`} style={{ fontFamily: c.font }}>{c.name}</span>
                  </span>
                </Link>
              </li>
            ))}
          </Rail>
        </div>
      </div>
    </section>
  );
}
