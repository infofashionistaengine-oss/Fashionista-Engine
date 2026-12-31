"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { askWhoIAm, PREVIEW, useSession } from "@/lib/session";

/**
 * Decides who sees a page. In the preview everybody does, on sample data. Otherwise a sign-in is needed, and an admin
 * for /admin. This is only for show: real records must be protected by requireAuth and requireAdmin in the API.
 */
export function Gate({ admin, children }: { admin?: boolean; children: React.ReactNode }) {
  const { status, user, message } = useSession();
  const path = usePathname();
  if (PREVIEW || (user && (!admin || user.role === "ADMIN"))) return children;
  const Box = path.startsWith("/account") ? "div" : "main"; // the shop's layout already has a <main>
  return (
    <Box id={Box === "main" ? "main" : undefined} className="mx-auto grid min-h-[60vh] max-w-lg content-center justify-items-center gap-4 px-5 py-16 text-center">
      {status === "loading" ? <p role="status" className="text-dim">One moment…</p>
        : status === "error" ? <><p role="alert">{message}</p><button type="button" onClick={askWhoIAm} className="btn">Try again</button></>
        : user ? <><h1 className="poster text-5xl">Admins only</h1><p className="text-dim">You are signed in as {user.email}, which is not an admin account.</p><Link href="/" className="btn">Go to the shop</Link></>
        : <><h1 className="poster text-5xl">Please sign in</h1><p className="text-dim">We’ll email you a 6-digit code. No password to remember.</p><Link href={`/account?next=${encodeURIComponent(path)}`} className="btn">Sign in</Link></>}
    </Box>
  );
}
