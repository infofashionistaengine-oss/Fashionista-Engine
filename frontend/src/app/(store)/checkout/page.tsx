import type { Metadata } from "next";
import { Gate } from "@/components/panel/Gate";
import { Checkout } from "@/components/shop/Checkout";
import { PageHead } from "@/components/ui/bits";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function Page() {
  return <Gate><PageHead eyebrow="Almost yours" title="Checkout" /><Checkout /></Gate>;
}
