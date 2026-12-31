"use client";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signOut } from "@/lib/session";

export function SignOut({ className = "btn-line" }: { className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  async function leave() {
    setBusy(true);
    const message = await signOut();
    setBusy(false);
    if (message) setProblem(message);
    else router.push("/account");
  }
  return <><button type="button" disabled={busy} onClick={leave} className={className}><LogOut aria-hidden className="size-[18px]" strokeWidth={1.7} />{busy ? "Signing out…" : "Sign out"}</button><p role="alert" className="mt-2 text-flame empty:hidden">{problem}</p></>;
}
