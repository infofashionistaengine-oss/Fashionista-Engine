import type { Metadata } from "next";
import { MyReviews } from "@/components/account/Records";

export const metadata: Metadata = { title: "My reviews" };

export default function Page() {
  return <MyReviews />;
}
