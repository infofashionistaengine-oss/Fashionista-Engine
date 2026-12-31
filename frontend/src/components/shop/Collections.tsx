"use client";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useShop } from "@/lib/shop";
import { PageHead } from "../ui/bits";
import { Photo } from "../ui/Photo";
import { artwork } from "@/data/photos";
import { Listing, type Params } from "./Listing";

export function CollectionCards() {
  const { collections, products } = useShop();
  const cards = [
    ...collections.map((c) => ({ key: c.slug, href: `/collections/${c.slug}`, name: c.name, text: c.text, count: products.filter((p) => p.isActive && p.collection === c.slug).length, photo: { src: c.art, alt: "", focus: c.focus } })),
    { key: "studio", href: "/customize", name: "Custom Studio", text: "Your words, artwork or logo on a tee made for you.", count: 0, photo: { ...artwork.studio, focus: "8% 50%" } },
  ];
  return (
    <ul className="wrap reveal-each grid gap-4 pb-16 md:grid-cols-2 xl:grid-cols-3">
      {cards.map((c) => (
        <li key={c.key}>
          <Link href={c.href} className="group relative block aspect-[4/3] overflow-hidden border border-line bg-panel">
            <Photo photo={c.photo} decorative sizes="(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 100vw" className="transition-transform duration-700 ease-out-soft group-hover:scale-104" />
            <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black via-black/45 to-transparent" />
            <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5">
              <span><span className="poster block text-4xl">{c.name}</span><span className="mt-2 block max-w-[38ch] text-[15px] text-fg/85">{c.text}</span>{c.count > 0 && <span className="label mt-2 block text-sm text-flame">{c.count} tees</span>}</span>
              <span className="grid size-11 shrink-0 place-items-center rounded-full border border-fg/80 transition-colors group-hover:border-red group-hover:bg-red"><ArrowRight className="size-[18px]" /></span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function CollectionPage({ slug, params }: { slug: string; params: Params }) {
  const collection = useShop().collections.find((c) => c.slug === slug);
  if (!collection) return <PageHead eyebrow="Collections" title="Not found">There is no collection at this address. <Link href="/collections" className="link text-fg">See all collections</Link></PageHead>;
  return (
    <>
      <div className="relative mb-8 overflow-hidden border-b border-line">
        <div className="absolute inset-y-0 right-0 w-full md:w-3/5"><Photo photo={{ src: collection.art, alt: "", focus: collection.focus }} decorative sizes="(min-width: 768px) 55vw, 100vw" preload /></div>
        <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black via-black/75 to-black/30 md:bg-linear-to-r md:from-40% md:via-black/60 md:via-55% md:to-transparent" />
        <div className="wrap relative flex min-h-[320px] flex-col justify-end py-10 md:min-h-[400px] md:justify-center">
          <p className="eyebrow"><Link href="/collections" className="hover:text-fg">Collections</Link></p>
          <h1 className="poster mt-3 text-6xl md:text-8xl">{collection.name}</h1>
          <p className="mt-3 max-w-[40ch] text-lg">{collection.text}</p>
        </div>
      </div>
      <Listing params={params} base={`/collections/${slug}`} within={slug} />
    </>
  );
}
