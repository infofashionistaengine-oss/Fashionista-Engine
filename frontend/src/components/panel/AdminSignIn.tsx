"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { api, ApiError, type User } from "@/lib/api";
import { signedIn } from "@/lib/session";

/** The email and password are set on the API server (ADMIN_EMAIL and ADMIN_PASSWORD), which also does the checking. */
export function AdminSignIn({ path, other }: { path: string; /** who is signed in now, without being an admin */ other?: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const emailInput = useRef<HTMLInputElement>(null);
  const passwordInput = useRef<HTMLInputElement>(null);

  async function submit() {
    setError("");
    if (!emailInput.current?.validity.valid) { setError("Enter an email address like name@example.com."); emailInput.current?.focus(); return; }
    if (!password) { setError("Enter your password."); passwordInput.current?.focus(); return; }
    setBusy(true);
    try {
      signedIn((await api<{ user: User }>("/auth/admin/login", { method: "POST", body: { email: email.trim(), password } })).user);
    } catch (err) {
      setBusy(false);
      setPassword("");
      setError((err as ApiError).message);
      passwordInput.current?.focus();
    }
  }

  const field = { required: true, "aria-invalid": error !== "", "aria-describedby": "admin-sign-in-error", className: "field" } as const;
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); submit(); }} className="panel w-full p-5 text-left md:p-7">
      <h1 className="tall text-3xl font-medium">Admin sign in</h1>
      {other && <p className="mt-2 break-words text-dim">You are signed in as {other}, which is not an admin account.</p>}
      <label htmlFor="admin-email" className="mb-1.5 mt-5 block font-medium">Email address</label>
      <input ref={emailInput} id="admin-email" type="email" name="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} {...field} />
      <label htmlFor="admin-password" className="mb-1.5 mt-4 block font-medium">Password</label>
      <input ref={passwordInput} id="admin-password" type="password" name="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} {...field} />
      <p id="admin-sign-in-error" role="alert" className="mt-2 text-[15px] font-medium text-flame empty:hidden">{error}</p>
      <button type="submit" disabled={busy} className="btn mt-5 w-full">{busy ? "One moment…" : "Sign in"}</button>
      <p className="mt-4 flex flex-wrap justify-between gap-x-6">
        {!other && <Link href={`/account?next=${encodeURIComponent(path)}`} className="link inline-flex min-h-11 items-center">Use an emailed code</Link>}
        <Link href="/" className="link inline-flex min-h-11 items-center">Go to the shop</Link>
      </p>
    </form>
  );
}
