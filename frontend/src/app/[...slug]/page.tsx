import type { Metadata } from "next";
import Link from "next/link";
import { Tee } from "@/components/art/Tee";
import { byId } from "@/data/catalog";

export const metadata: Metadata = { title: "Coming soon | Fashionista Engine", robots: { index: false } };

/** Stand-in for every page that isn't built yet, so home page links never dead-end. */
export default async function ComingSoon({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const name = decodeURIComponent(slug[slug.length - 1]).replace(/-/g, " ");
  return (
    <section className="wrap grid min-h-[60vh] place-items-center content-center gap-4 py-16 text-center">
      <Tee {...byId("pakka").tee} className="w-56 -rotate-6" />
      <h1 className="font-display text-3xl font-extrabold md:text-5xl"><span className="capitalize">{name}</span> <em>is on its way</em></h1>
      <p className="max-w-[44ch] text-lg text-steel">We are still building this page. Meanwhile, the design studio on the home page is ready to use.</p>
      <Link href="/#studio" className="btn mt-2">Design a tee</Link>
    </section>
  );
}
