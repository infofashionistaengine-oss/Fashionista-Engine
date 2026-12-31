import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/ui/Photo";
import { PageHead } from "@/components/ui/bits";
import { posts } from "@/data/journal";
import { day } from "@/lib/date";

export const metadata: Metadata = { title: "Journal", description: "Short reads on fit, print and looking after your T-shirts." };

export default function Journal() {
  return (
    <>
      <PageHead eyebrow="Explore" title="Journal">Short reads on fit, print and looking after your tees.</PageHead>
      <ul className="wrap reveal-each grid gap-x-5 gap-y-10 pb-16 md:grid-cols-2">
        {posts.map((p) => (
          <li key={p.slug}>
            <article className="group relative"><div className="relative aspect-[16/10] overflow-hidden bg-panel"><Photo photo={p.photo} decorative sizes="(min-width: 768px) 45vw, 100vw" className="transition-transform duration-700 ease-out-soft group-hover:scale-104" /></div>
              <p className="label mt-4 text-dim">{day(p.date)}</p><h2 className="mt-1 font-serif text-3xl leading-tight md:text-4xl"><Link href={`/journal/${p.slug}`} className="after:absolute after:inset-0 group-hover:text-flame">{p.title}</Link></h2><p className="mt-2 max-w-[56ch] text-dim">{p.intro}</p></article>
          </li>
        ))}
      </ul>
    </>
  );
}
