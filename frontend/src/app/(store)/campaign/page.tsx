import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/ui/Photo";
import { PageHead } from "@/components/ui/bits";
import { artwork } from "@/data/photos";

export const metadata: Metadata = { title: "The campaign", description: "Three fashion stories by Fashionista Engine: Urban Form, The Runway Edit and Modern Classics." };

const stories = [
  { id: "urban-form", title: "Urban Form", photo: artwork.urban, text: ["Concrete, a cap pulled low and one black tee. Urban Form is about shape: how a shoulder drops, where a hem stops, what is left when you take the print away.", "Wear it with wide trousers and nothing shiny."], href: "/collections/essentials", cta: "Shop essentials" },
  { id: "the-runway-edit", title: "The Runway Edit", photo: artwork.runway, text: ["A red wall, wind and dark glasses. The Runway Edit treats a T-shirt like evening wear and does not apologise for it.", "The runs are short. When a size is gone, it is gone."], href: "/collections/limited-drops", cta: "Shop limited drops" },
  { id: "modern-classics", title: "Modern Classics", photo: artwork.classics, text: ["One line, one white tee. Modern Classics puts a drawing where a logo would usually go.", "These are the prints you will still want to wear when the season is over."], href: "/collections/graphic-lab", cta: "Shop graphic lab" },
];

export default function Campaign() {
  return (
    <>
      <PageHead serif eyebrow="Explore" title="The campaign">A series of fashion stories by Fashionista Engine.</PageHead>
      <div className="grid gap-14 pb-16 lg:gap-0 lg:pb-0">
        {stories.map((s, i) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="grid items-center border-line lg:grid-cols-[1.25fr_1fr] lg:border-t">
            <div className={`relative aspect-[204/120] ${i % 2 ? "lg:order-2" : ""}`}><Photo photo={s.photo} sizes="(min-width: 1024px) 50vw, 100vw" /></div>
            <div className="px-5 pt-7 md:px-9 lg:px-14 lg:py-10"><p className="label text-flame">Story {i + 1}</p><h2 id={`${s.id}-title`} className="mt-3 font-serif text-4xl uppercase leading-none md:text-6xl">{s.title}</h2><span aria-hidden className="my-6 block h-0.5 w-9 bg-red" />{s.text.map((t) => <p key={t} className="mb-3 max-w-[46ch] text-lg text-fg/90">{t}</p>)}<Link href={s.href} className="btn-line mt-3">{s.cta}<ArrowRight /></Link></div>
          </section>
        ))}
      </div>
    </>
  );
}
