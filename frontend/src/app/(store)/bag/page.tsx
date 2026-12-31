import type { Metadata } from "next";
import { Bag } from "@/components/shop/Bag";
import { PageHead } from "@/components/ui/bits";

export const metadata: Metadata = { title: "Your bag", robots: { index: false } };

export default function Page() {
  return <><PageHead eyebrow="Checkout" title="Your bag" /><Bag /></>;
}
