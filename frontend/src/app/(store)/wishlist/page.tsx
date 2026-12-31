import type { Metadata } from "next";
import { WishlistItems } from "@/components/shop/Bag";
import { PageHead } from "@/components/ui/bits";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };

export default function Page() {
  return <><PageHead eyebrow="Saved for later" title="Wishlist" /><div className="wrap pb-16"><WishlistItems /></div></>;
}
