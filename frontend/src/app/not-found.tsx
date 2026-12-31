import type { Metadata } from "next";
import Link from "next/link";
import { Tee } from "@/components/art/Tee";
import StoreLayout from "./(store)/layout";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <StoreLayout>
      <section className="wrap grid min-h-[80svh] items-center gap-8 py-12 lg:grid-cols-2">
        <div><p className="eyebrow">Error 404</p><h1 className="poster mt-3 text-7xl md:text-9xl">Lost in the<span className="block text-red">laundry</span></h1><p className="mt-5 max-w-[44ch] text-lg text-dim">This page does not exist, or it has moved. The tees are all still here.</p><div className="mt-7 flex flex-wrap gap-3"><Link href="/shop" className="btn">Go to the shop</Link><Link href="/" className="btn-line">Home page</Link></div></div>
        <Tee shape="oversized" color="#17171a" print="text" text="404 oops" face="tall" ink="#ffffff" className="mx-auto w-full max-w-md rotate-6" />
      </section>
    </StoreLayout>
  );
}
