"use client";
import { useEffect, useRef, useState } from "react";
import { api, ApiError, type User } from "@/lib/api";
import { BOT_CHECK, Turnstile } from "./Turnstile";

type Sent = { email: string; expiresAt: number; resendAt: number };

/** Phones may close this tab while the customer is in their email app, so the code step survives a reload. */
const KEY = "fashionista-sign-in";
function remember(sent: Sent | null) {
  try {
    if (sent) sessionStorage.setItem(KEY, JSON.stringify(sent));
    else sessionStorage.removeItem(KEY);
  } catch {
    // storage blocked: only a reload is affected
  }
}
function recall(): Sent | null {
  try {
    const sent = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    return typeof sent?.email === "string" && sent.expiresAt > Date.now() ? sent : null;
  } catch {
    return null;
  }
}

const emailOf = (text: string) => text.trim().toLowerCase();

export function SignIn({ onSignedIn }: { onSignedIn: (user: User) => void }) {
  const [sent, setSent] = useState(recall);
  const [step, setStep] = useState<"email" | "code">(sent ? "code" : "email");
  const [email, setEmail] = useState(sent?.email ?? "");
  const [code, setCode] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [wait, setWait] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  // Seconds until another code can be asked for
  useEffect(() => {
    if (!sent) return;
    const tick = () => setWait(Math.max(0, Math.ceil((sent.resendAt - Date.now()) / 1000)));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [sent]);

  const fail = (message: string) => { setError(message); input.current?.focus(); };
  const go = (next: "email" | "code") => { setStep(next); setCode(""); setError(""); setNote(""); setToken(null); };

  async function sendCode() {
    const to = emailOf(email);
    setError("");
    setNote("");
    // Back to the same address within a minute: the first code still works
    if (step === "email" && sent?.email === to && wait > 0) return go("code");
    if (BOT_CHECK && !token) return fail("The bot check is still running. Please try again in a moment.");
    setBusy(true);
    try {
      const { expiresIn, resendIn } = await api<{ expiresIn: number; resendIn: number }>("/auth/otp/request", { method: "POST", body: { email: to, turnstileToken: token } });
      const next = { email: to, expiresAt: Date.now() + expiresIn * 1000, resendAt: Date.now() + resendIn * 1000 };
      setSent(next);
      remember(next);
      go("code");
      if (step === "code") {
        setNote("We sent you a new code. The old one no longer works.");
        input.current?.focus();
      }
    } catch (err) {
      fail((err as ApiError).message);
    }
    setToken(null);
    setRound((n) => n + 1);
    setBusy(false);
  }

  async function checkCode() {
    setError("");
    setNote("");
    if (code.length !== 6) return fail("Enter all 6 digits of the code.");
    setBusy(true);
    try {
      const { user } = await api<{ user: User }>("/auth/otp/verify", { method: "POST", body: { email: sent!.email, code } });
      remember(null);
      onSignedIn(user);
    } catch (err) {
      setBusy(false);
      fail((err as ApiError).message);
    }
  }

  const message = <p id="sign-in-error" role="alert" className="mt-2 text-[15px] font-medium text-flame empty:hidden">{error}</p>;
  const button = "btn mt-5 w-full";

  if (step === "email") {
    return (
      <form noValidate onSubmit={(e) => { e.preventDefault(); if (input.current?.validity.valid) sendCode(); else fail("Enter an email address like name@example.com."); }}>
        <h2 className="tall text-3xl font-medium">Sign in or create an account</h2>
        <p className="mt-2 text-dim">We’ll email you a 6-digit code. No password to remember.</p>
        <label htmlFor="sign-in-email" className="mb-1.5 mt-5 block font-medium">Email address</label>
        <input ref={input} key="email" id="sign-in-email" type="email" name="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" aria-invalid={error !== ""} aria-describedby="sign-in-error" className="field" />
        {message}
        {BOT_CHECK && <div className="mt-5"><Turnstile key={round} onToken={setToken} /></div>}
        <button type="submit" disabled={busy} className={button}>{busy ? "Sending…" : "Email me a code"}</button>
      </form>
    );
  }

  return (
    <div>
      <form noValidate onSubmit={(e) => { e.preventDefault(); checkCode(); }}>
        <h2 className="tall text-3xl font-medium">Check your email</h2>
        <p className="mt-2 text-dim">Enter the code we sent to <b className="break-words text-fg">{sent?.email}</b>. It works for 5 minutes.</p>
        <label htmlFor="sign-in-code" className="mb-1.5 mt-5 block font-medium">6-digit code</label>
        <input ref={input} key="code" id="sign-in-code" autoFocus type="text" name="code" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} aria-invalid={error !== ""} aria-describedby="sign-in-error" className="field !h-14 !text-2xl font-semibold tracking-[0.35em] tabular-nums" />
        {message}
        <p role="status" className="mt-2 text-[15px] font-medium empty:hidden">{note}</p>
        <button type="submit" disabled={busy} className={button}>{busy ? "One moment…" : "Sign in"}</button>
      </form>
      <div className="mt-4 flex flex-wrap justify-between gap-x-6">
        <button type="button" onClick={sendCode} disabled={busy || wait > 0} className="min-h-11 link disabled:text-dim disabled:no-underline">{wait > 0 ? `Send a new code in ${wait}s` : "Send a new code"}</button>
        <button type="button" onClick={() => go("email")} disabled={busy} className="min-h-11 link">Use another email</button>
      </div>
      {BOT_CHECK && <Turnstile key={round} quiet onToken={setToken} />}
    </div>
  );
}
