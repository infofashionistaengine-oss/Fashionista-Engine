import type { Metadata } from "next";
import { Account } from "@/components/account/Account";
import { Photo } from "@/components/ui/Photo";
import { artwork } from "@/data/photos";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const wanted = [(await searchParams).next].flat()[0] ?? "";
  // Only a plain path on this site, so a link to us can’t send people elsewhere after they sign in
  const next = /^\/(?!\/)[\w\-/]*$/.test(wanted) ? wanted : "/account/overview";
  return (
    <section className="relative grid min-h-[720px] overflow-hidden lg:min-h-dvh lg:grid-cols-2">
      <div className="relative hidden lg:block"><Photo photo={{ ...artwork.hero, focus: "24% 0%" }} decorative preload sizes="50vw" /><div aria-hidden className="absolute inset-0 bg-linear-to-r from-black/40 via-transparent to-bg" /><p aria-hidden className="poster absolute bottom-12 left-12 text-8xl">Come<br />on in</p></div>
      <div className="flex flex-col justify-center px-5 py-10 md:px-9 lg:px-14">
        <div className="mx-auto w-full max-w-[480px]"><p className="eyebrow">My account</p><h1 className="poster mb-6 mt-3 text-6xl">Welcome</h1><div className="panel p-5 md:p-7"><Account next={next} /></div></div>
      </div>
    </section>
  );
}
