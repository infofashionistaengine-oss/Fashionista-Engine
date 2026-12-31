import type { Metadata } from "next";
import { TrackOrder } from "@/components/shop/TrackOrder";
import { PageHead } from "@/components/ui/bits";

export const metadata: Metadata = { title: "Track your order", description: "See where your order is with its number and your email." };

export default function Page() {
  return <><PageHead eyebrow="Support" title="Track your order">Your order number starts with FE and is in your order email.</PageHead><TrackOrder /></>;
}
