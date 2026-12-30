import Link from "next/link";
import { stories } from "@/data/catalog";
import { Photo } from "../Photo";

export function Stories() {
  return (
    <section aria-label="Stories" className="mx-auto grid max-w-[880px] gap-x-24 gap-y-9 px-4 md:grid-cols-2">
      {stories.map((s) => (
        <Link key={s.title} href={s.href} className="group relative block pb-20">
          <div className="relative aspect-[700/570] overflow-hidden bg-mist">
            <Photo photo={s.photo} decorative sizes="(min-width: 880px) 392px, (min-width: 768px) 45vw, 100vw" className="transition-transform duration-700 ease-out-soft group-hover:scale-104" />
          </div>
          <div className="absolute inset-x-2.5 bottom-0 bg-white p-4 shadow-[5px_3px_22px_rgb(0_20_45/0.18)]">
            <h3 className="text-2xl">{s.title}</h3>
            <p className="mb-2 mt-1 text-sm">{s.text}</p>
            <span className="shop-link">Shop now</span>
          </div>
        </Link>
      ))}
    </section>
  );
}
