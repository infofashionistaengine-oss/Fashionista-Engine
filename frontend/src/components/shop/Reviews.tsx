"use client";
import { Star } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/data/catalog";
import { canReview, day, ratingOf, saveReview, useShop } from "@/lib/shop";
import { useMe } from "@/lib/session";
import { Stars } from "../ui/bits";
import { Area } from "../ui/form";

export function Reviews({ product }: { product: Pick<Product, "id" | "name"> }) {
  const shop = useShop();
  const me = useMe();
  const { count, average } = ratingOf(shop.reviews, product.id);
  const shown = shop.reviews.filter((r) => r.productId === product.id && !r.hidden);
  const mine = shop.reviews.find((r) => r.productId === product.id && r.email === me.email);
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="border-y border-line bg-panel">
      <div className="wrap grid gap-10 py-12 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <h2 id="reviews-title" className="poster text-5xl">Reviews</h2>
          {count > 0 ? <p className="mt-3 flex items-center gap-3 text-lg"><Stars rating={average} className="size-5" />{average.toFixed(1)} from {count} {count === 1 ? "review" : "reviews"}</p> : <p className="mt-3 text-dim">No reviews yet.</p>}
          {canReview(shop, me.email, product.id)
            ? <ReviewForm key={mine?.id ?? "new"} productId={product.id} mine={mine} />
            : <p className="mt-4 max-w-[40ch] text-dim">You can review a tee after it has been delivered to you, so every review here is from a buyer.</p>}
        </div>
        <ul className="grid content-start gap-5">
          {shown.map((r) => (
            <li key={r.id} className="border-b border-line pb-5 last:border-b-0">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1"><Stars rating={r.rating} /><b className="font-semibold">{r.name || "Verified buyer"}</b><span className="text-[15px] text-dim">{day(r.createdAt)}</span></p>
              <p className="mt-2 max-w-[70ch] whitespace-pre-line break-words">{r.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function ReviewForm({ productId, mine, onDone }: { productId: string; mine?: { rating: number; text: string }; onDone?: () => void }) {
  const me = useMe();
  const [rating, setRating] = useState(mine?.rating ?? 0);
  const [text, setText] = useState(mine?.text ?? "");
  const [error, setError] = useState<"rating" | "text" | "">("");
  return (
    <form noValidate className="mt-6 max-w-lg" onSubmit={(e) => {
      e.preventDefault();
      if (!rating) return setError("rating");
      if (!text.trim()) return setError("text");
      saveReview({ productId, email: me.email, name: me.name, rating, text: text.trim() });
      setError("");
      onDone?.();
    }}>
      <fieldset>
        <legend className="mb-1 font-medium">{mine ? "Edit your rating" : "Your rating"}</legend>
        <div className="-ml-2.5 flex">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="relative grid size-11 place-items-center has-focus-visible:outline-2 has-focus-visible:outline-white">
              <input type="radio" name={`rating-${productId}`} value={n} checked={rating === n} onChange={() => { setRating(n); setError(""); }} className="absolute inset-0 opacity-0" />
              <Star aria-hidden className={`size-7 ${n <= rating ? "fill-flame text-flame" : "text-edge"}`} /><span className="sr-only">{n} {n === 1 ? "star" : "stars"}</span>
            </label>
          ))}
        </div>
        {error === "rating" && <p role="alert" className="text-sm text-flame">Pick 1 to 5 stars.</p>}
      </fieldset>
      <Area label="Your review" required maxLength={1000} value={text} onChange={(e) => { setText(e.target.value); setError(""); }} hint={`${text.length} of 1,000 characters`} error={error === "text" ? "Write a few words about the tee." : undefined} className="mt-3" />
      <button type="submit" className="btn mt-4">{mine ? "Update review" : "Post review"}</button>
    </form>
  );
}
