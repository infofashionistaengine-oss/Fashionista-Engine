import type { Metadata } from "next";
import { Gate } from "@/components/panel/Gate";
import { Placed } from "@/components/shop/Placed";

export const metadata: Metadata = { title: "Order placed", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ id?: string | string[] }> }) {
  return <Gate><Placed id={[(await searchParams).id].flat()[0] ?? ""} /></Gate>;
}
