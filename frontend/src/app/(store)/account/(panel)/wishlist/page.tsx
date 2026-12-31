import type { Metadata } from "next";
import { MyWishlist } from "@/components/account/Records";

export const metadata: Metadata = { title: "My wishlist" };

export default function Page() {
  return <MyWishlist />;
}
