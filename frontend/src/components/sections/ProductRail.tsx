import type { Product } from "@/data/catalog";
import { ProductCard } from "../ProductCard";
import { Rail } from "../Rail";

export function ProductRail({ title, subtitle, items }: { title: string; subtitle: string; items: Product[] }) {
  return (
    <section className="mb-3 bg-mist pb-7 pt-4">
      <h2 className="text-center font-display text-xl font-bold md:text-2xl">{title}</h2>
      <p className="mb-4 mt-1 text-center md:text-base">{subtitle}</p>
      <Rail label={title} className="gap-4 px-4 py-1 [scroll-padding-inline:16px] md:gap-6 md:px-16 md:[scroll-padding-inline:64px]">
        {items.map((p) => <li key={p.id} className="w-[44vw] max-w-[220px] md:w-[220px]"><ProductCard product={p} boxed /></li>)}
      </Rail>
    </section>
  );
}
