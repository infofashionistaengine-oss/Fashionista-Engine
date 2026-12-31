import type { Metadata } from "next";
import { Listing } from "@/components/shop/Listing";
import { PageHead } from "@/components/ui/bits";
import { flat, type Search } from "@/lib/search";

export const metadata: Metadata = { title: "Shop all T-shirts", description: "Essentials, oversized fits, graphic prints, couple tees and limited drops." };

const titles: Record<string, string> = { men: "Men", women: "Women’s edit" };

export default async function Shop({ searchParams }: { searchParams: Search }) {
  const params = flat(await searchParams);
  const title = params.q ? "Search" : params.new ? "New arrivals" : titles[params.for ?? ""] ?? "All tees";
  return (
    <>
      <PageHead eyebrow="Shop" title={title}>{params.q ? `Results for “${params.q}”` : "Pick one as it is, or take it to the studio and make it yours."}</PageHead>
      <Listing params={params} />
    </>
  );
}
