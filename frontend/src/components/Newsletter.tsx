"use client";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { Drape } from "./ui/Drape";

/** TODO: connect to an email service. Until then it says so instead of pretending to subscribe. */
export function Newsletter() {
  const [message, setMessage] = useState("");
  const [bad, setBad] = useState(false);
  return (
    <section aria-labelledby="news-title" className="relative overflow-hidden border-y border-fg/25 bg-linear-to-r from-black via-panel-2 to-black">
      <Drape id="drape-l" className="absolute bottom-0 left-0 h-[70%] w-28 md:h-[115%] md:w-52" />
      <Drape id="drape-r" className="absolute bottom-0 right-0 h-[70%] w-28 -scale-x-100 md:h-[115%] md:w-52" />
      <div className="wrap relative grid items-center gap-x-10 gap-y-4 py-10 md:px-28 xl:grid-cols-[auto_minmax(0,1fr)_minmax(0,1.35fr)] xl:pl-24">
        <h2 id="news-title" className="poster flex items-center gap-6 text-6xl">Stay in style<span aria-hidden className="hidden h-12 w-0.5 rotate-[24deg] bg-red xl:block" /></h2>
        <p className="max-w-[44ch] text-[17px]">Subscribe to get early access to new drops, exclusive offers and behind-the-scenes stories.</p>
        <form noValidate onSubmit={(e) => {
          e.preventDefault();
          const input = e.currentTarget.elements.namedItem("email") as HTMLInputElement;
          const ok = input.value.trim() !== "" && input.validity.valid;
          setBad(!ok);
          setMessage(ok ? "Newsletter sign-ups open soon. Your email was not saved." : "Enter an email address like name@example.com.");
          if (!ok) input.focus();
        }}>
          <label htmlFor="newsletter" className="sr-only">Email address</label>
          <div className="flex flex-col gap-3 sm:flex-row sm:gap-0">
            <input id="newsletter" name="email" type="email" autoComplete="email" placeholder="Enter your email address" aria-invalid={bad} aria-describedby="newsletter-note" className="field h-13 min-w-0 shrink-0 sm:shrink sm:flex-1 sm:rounded-r-none sm:border-r-0" />
            <button type="submit" className="group label flex h-13 items-center justify-center gap-3 rounded-[4px] bg-red px-7 text-[17px] text-white transition-colors hover:bg-red-deep sm:rounded-l-none">Subscribe<ArrowRight className="size-[18px]" /></button>
          </div>
          <p id="newsletter-note" role="status" className={`mt-2 empty:hidden ${bad ? "text-flame" : ""}`}>{message && <span key={message} className="block animate-pop">{message}</span>}</p>
        </form>
      </div>
    </section>
  );
}
