import type { Metadata } from "next";
import { CollectionPage } from "@/components/shop/Collections";
import { collections } from "@/data/catalog";
import { flat, type Search } from "@/lib/search";

type Props = { params: Promise<{ slug: string }>; searchParams: Search };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = collections.find((x) => x.slug === slug);
  return c ? { title: c.name, description: c.text } : { title: "Collection", robots: { index: false } };
}

export default async function Page({ params, searchParams }: Props) {
  return <CollectionPage slug={(await params).slug} params={flat(await searchParams)} />;
}
