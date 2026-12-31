import type { Metadata } from "next";
import { Stock } from "@/components/admin/Stock";

export const metadata: Metadata = { title: "Stock" };

export default async function Page({ searchParams }: { searchParams: Promise<{ low?: string | string[] }> }) {
  return <Stock onlyLow={!!(await searchParams).low} />;
}
