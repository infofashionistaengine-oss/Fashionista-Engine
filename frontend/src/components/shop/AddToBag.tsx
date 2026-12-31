"use client";
import { Check, ShoppingBag } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { flyToBag } from "@/lib/motion";

/** `onAdd` says whether the tee went into the bag. Only then does it fly there and the button say so. */
export function AddToBag({ picture, onAdd, className = "" }: { picture: React.RefObject<HTMLElement | null>; onAdd: () => boolean; className?: string }) {
  const button = useRef<HTMLButtonElement>(null);
  const [added, setAdded] = useState(0);
  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(0), 1900);
    return () => clearTimeout(t);
  }, [added]);
  const side = "flex items-center justify-center gap-3 transition duration-300 ease-out-soft [grid-area:1/1]";
  return (
    <button ref={button} type="button" onClick={() => { if (onAdd()) { setAdded(added + 1); flyToBag(picture.current, button.current); } }} className={`btn ${className}`}>
      <span className="grid overflow-hidden py-1">
        <span className={`${side} ${added ? "-translate-y-full opacity-0" : ""}`}><ShoppingBag aria-hidden />Add to bag</span>
        <span aria-hidden className={`${side} ${added ? "" : "translate-y-full opacity-0"}`}><Check key={added} strokeWidth={3} className={added ? "[&_path]:animate-draw" : ""} />Added</span>
      </span>
    </button>
  );
}
