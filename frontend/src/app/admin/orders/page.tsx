import type { Metadata } from "next";
import { Orders } from "@/components/admin/Orders";

export const metadata: Metadata = { title: "Orders" };

export default async function Page({ searchParams }: { searchParams: Promise<{ status?: string | string[] }> }) {
  const status = [(await searchParams).status].flat()[0] ?? "";
  return <Orders key={status} start={status} />;
}
