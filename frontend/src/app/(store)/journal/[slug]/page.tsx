import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Photo } from "@/components/ui/Photo";
import { posts } from "@/data/journal";
import { day } from "@/lib/date";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => posts.map(({ slug }) => ({ slug }));
const find = async (params: Props["params"]) => { const { slug } = await params; return posts.find((p) => p.slug === slug) ?? notFound(); };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title, intro } = await find(params);
  return { title, description: intro };
}

export default async function PostPage({ params }: Props) {
  const post = await find(params);
  const next = posts[(posts.indexOf(post) + 1) % posts.length];
  return (
    <article>
      <header className="wrap grid gap-8 py-10 lg:grid-cols-2 lg:items-center lg:gap-14 lg:py-14">
        <div><p className="eyebrow"><Link href="/journal" className="hover:text-fg">Journal</Link></p><h1 className="mt-4 font-serif text-4xl leading-tight md:text-6xl">{post.title}</h1><p className="mt-5 max-w-[46ch] text-xl text-dim">{post.intro}</p><p className="label mt-5 text-dim">{day(post.date)}</p></div>
        <div className="relative aspect-[4/3] overflow-hidden"><Photo photo={post.photo} preload sizes="(min-width: 1024px) 45vw, 100vw" /></div>
      </header>
      <div className="wrap border-t border-line py-12"><div className="prose mx-auto text-lg">{post.body.map((s) => <section key={s.heading} className="mb-10"><h2>{s.heading}</h2>{s.text.map((t) => <p key={t}>{t}</p>)}</section>)}<Link href={post.link[0]} className="btn">{post.link[1]}</Link></div></div>
      <Link href={`/journal/${next.slug}`} className="group block border-t border-line bg-panel transition-colors hover:bg-panel-2"><span className="wrap block py-10"><span className="label text-flame">Read next</span><span className="mt-2 block font-serif text-3xl md:text-4xl">{next.title}</span></span></Link>
    </article>
  );
}
