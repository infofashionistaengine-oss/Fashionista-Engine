"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { askWhoIAm, PREVIEW, signedIn, useSession } from "@/lib/session";
import { SignIn } from "./SignIn";

/** `next` is a page of this site to go to after signing in */
export function Account({ next }: { next: string }) {
  const { status, message } = useSession();
  const router = useRouter();
  useEffect(() => { if (status === "in") router.replace(next); }, [status, next, router]);
  return (
    <>
      {status === "out" ? <SignIn onSignedIn={signedIn} />
        : status === "error" ? <div className="grid min-h-40 content-center gap-4"><p role="alert">{message}</p><button type="button" onClick={askWhoIAm} className="btn justify-self-start">Try again</button></div>
        : <p role="status" className="grid min-h-60 place-items-center text-dim">Opening your account…</p>}
      {PREVIEW && (
        <div className="mt-6 border-t border-line pt-5">
          <p className="text-[15px] text-dim">Preview only: look around with sample data, no sign-in needed.</p>
          <div className="mt-3 flex flex-wrap gap-3"><Link href="/account/overview" className="btn-line btn-small">Customer panel</Link><Link href="/admin" className="btn-line btn-small">Admin panel</Link></div>
        </div>
      )}
    </>
  );
}
