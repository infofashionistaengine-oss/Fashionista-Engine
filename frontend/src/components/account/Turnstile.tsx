"use client";
import { useEffect, useEffectEvent, useRef, useState } from "react";

type Widget = {
  render(el: HTMLElement, options: Record<string, unknown>): string;
  remove(id: string): void;
};
declare global {
  interface Window { turnstile?: Widget }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
/** Off without a site key. The API then has to run without TURNSTILE_SECRET_KEY too, or it refuses every sign-in. */
export const BOT_CHECK = Boolean(SITE_KEY);

// Not next/script: when a component is replaced while the script is still loading, the new one is never told it is ready
let loading: Promise<Widget> | undefined;
function loadTurnstile() {
  loading ??= new Promise((done, fail) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.onload = () => done(window.turnstile!);
    script.onerror = () => { loading = undefined; script.remove(); fail(); };
    document.head.append(script);
  });
  return loading;
}

/**
 * Cloudflare's "are you human" check. A token works once: give the component a new `key` after each use to get another.
 * `quiet` shows the box only if Cloudflare needs the visitor to click something.
 */
export function Turnstile({ onToken, quiet = false }: { onToken: (token: string | null) => void; quiet?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const report = useEffectEvent(onToken);

  useEffect(() => {
    let remove: (() => void) | undefined;
    let gone = false;
    const fail = () => { if (!gone) { setFailed(true); report(null); } };
    loadTurnstile().then((turnstile) => {
      if (gone || !box.current) return;
      const id = turnstile.render(box.current, {
        sitekey: SITE_KEY,
        action: "sign-in", // the API checks this name
        theme: "dark",
        size: "flexible",
        appearance: quiet ? "interaction-only" : "always",
        callback: (token: string) => { setFailed(false); report(token); },
        "expired-callback": () => report(null),
        "error-callback": () => { fail(); return true; },
      });
      remove = () => turnstile.remove(id);
    }).catch(fail);
    return () => { gone = true; remove?.(); };
  }, [quiet]);

  return (
    <>
      <div ref={box} className={quiet ? "" : "min-h-[65px]"} />
      {failed && <p role="alert" className="mt-2 text-[15px] font-medium text-flame">The bot check did not load. Turn off any ad blocker for this page, then refresh.</p>}
    </>
  );
}
