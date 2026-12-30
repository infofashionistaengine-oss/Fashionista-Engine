import Link from "next/link";
import { categories } from "@/data/catalog";
import { TeeGroup } from "../art/Tee";
import { Rail } from "../Rail";

export function CategoryStrip() {
  return (
    <section aria-label="Shop by category" className="py-6 md:py-8">
      <Rail label="Categories" arrows={false} className="gap-3 px-4 pb-1 md:gap-8 [scroll-padding-inline:16px] md:px-11 md:[scroll-padding-inline:44px]">
        {categories.map((c) => (
          <li key={c.label}>
            <Link href={c.href} className="group block w-[88px] text-center md:w-[185px]">
              <span className="block overflow-hidden rounded">
                <svg aria-hidden viewBox="0 0 1000 1000" className="block transition-transform duration-500 ease-out-soft group-hover:scale-106">
                  <rect width="1000" height="1000" fill={c.bg} />
                  <path d="M560 0H900L640 1000H300Z" fill="#fff" opacity=".18" />
                  {c.tees.map((t, i) => (
                    <g key={i} transform={`translate(${500 + (t.x ?? 0) * 10} ${530 + (t.y ?? 0) * 10}) rotate(${t.r ?? 0}) scale(${0.86 * (t.s ?? 1)}) translate(-500 -550)`}><TeeGroup {...t.spec} /></g>
                  ))}
                </svg>
              </span>
              <span className="mt-2 block text-xs font-medium leading-tight md:mt-3 md:text-lg">{c.label}</span>
            </Link>
          </li>
        ))}
      </Rail>
    </section>
  );
}
