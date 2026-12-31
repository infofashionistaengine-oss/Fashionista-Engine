import type { Metadata } from "next";
import { Coupons } from "@/components/admin/Records";

export const metadata: Metadata = { title: "Coupons" };

export default function Page() {
  return <Coupons />;
}
