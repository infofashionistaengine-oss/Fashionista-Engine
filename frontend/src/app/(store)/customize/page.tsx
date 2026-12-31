import type { Metadata } from "next";
import { Studio } from "@/components/shop/Studio";

export const metadata: Metadata = { title: "Custom T-shirt studio", description: "Add your text, artwork or logo to a T-shirt and see it before you order." };

export default function Page() {
  return <Studio />;
}
