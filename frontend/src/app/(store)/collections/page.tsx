import type { Metadata } from "next";
import { CollectionCards } from "@/components/shop/Collections";
import { PageHead } from "@/components/ui/bits";

export const metadata: Metadata = { title: "Collections", description: "Five lines of T-shirts, plus a studio where you design your own." };

export default function Collections() {
  return (
    <>
      <PageHead eyebrow="Our collections" title="Collections">Five lines, each with its own idea of what a T-shirt is for.</PageHead>
      <CollectionCards />
    </>
  );
}
