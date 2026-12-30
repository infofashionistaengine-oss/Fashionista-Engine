"use client";
import { useState } from "react";

/** TODO: connect to an email service. Until then it says so instead of pretending to subscribe. */
export function Newsletter() {
  const [message, setMessage] = useState("");
  return (
    <form
      noValidate
      className="mt-5 border-t border-line pt-4"
      onSubmit={(e) => {
        e.preventDefault();
        const input = e.currentTarget.elements.namedItem("email") as HTMLInputElement;
        const ok = input.value.trim() !== "" && input.validity.valid;
        setMessage(ok ? "Newsletter sign-ups open soon. Your email was not saved." : "Enter an email address like name@example.com.");
        if (!ok) input.focus();
      }}
    >
      <label htmlFor="newsletter" className="mb-2 block text-center font-bold">Get new prints by email</label>
      <div className="flex">
        <input id="newsletter" name="email" type="email" autoComplete="email" placeholder="Your email address" aria-describedby="newsletter-note" className="h-11 min-w-0 flex-1 border border-r-0 border-steel bg-white px-3 text-base placeholder:text-steel" />
        <button type="submit" className="bg-ink px-5 font-display text-sm font-bold text-white transition-colors hover:bg-gold hover:text-ink">Subscribe</button>
      </div>
      <p id="newsletter-note" role="status" className="mt-2 min-h-5 text-sm">{message}</p>
    </form>
  );
}
