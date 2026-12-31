import type { Metadata } from "next";
import { ProductPage } from "@/components/shop/ProductPage";
import { seedProducts } from "@/data/catalog";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const p = seedProducts.find((x) => x.id === id);
  return p ? { title: p.name, description: p.description } : { title: "T-shirt", robots: { index: false } };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <ProductPage key={id} id={id} />;
}
