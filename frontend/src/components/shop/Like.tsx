"use client";
import { Heart } from "lucide-react";
import { useState } from "react";
import { toggleWishlist, useShop } from "@/lib/shop";

export function Like({ id, name, className, text }: { id: string; name: string; className: string; /** words beside the heart: [not saved, saved] */ text?: [string, string] }) {
  const liked = useShop().wishlist.includes(id);
  const [tapped, setTapped] = useState(false); // so saved hearts keep still when the page opens
  return (
    <button type="button" aria-label={text ? undefined : `Save ${name} to wishlist`} aria-pressed={liked} onClick={() => { setTapped(true); toggleWishlist(id, name); }} className={className}>
      <Heart className={`transition-colors ${text ? "" : "size-5"} ${liked ? `fill-flame text-flame ${tapped ? "animate-beat" : ""}` : ""}`} />{text?.[liked ? 1 : 0]}
    </button>
  );
}
