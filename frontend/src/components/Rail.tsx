"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

/** Horizontal scroller using native scroll snapping: swipe on touch, arrows on desktop. */
export function Rail({ label, className = "", children, arrows = true, outset = 0 }: { label: string; className?: string; children: React.ReactNode; arrows?: boolean; /** px the arrows sit outside the rail */ outset?: number }) {
  const ref = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = ref.current;
    if (el) setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  }, []);

  useEffect(() => {
    measure();
    const seen = new ResizeObserver(measure);
    if (ref.current) seen.observe(ref.current);
    return () => seen.disconnect();
  }, [measure, children]);

  const move = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });
  const tab = "absolute top-1/2 z-10 hidden h-40 w-11 -translate-y-1/2 place-items-center bg-white text-ink shadow-card transition hover:bg-gold disabled:pointer-events-none disabled:opacity-0 lg:grid";

  return (
    <div className="relative">
      <ul ref={ref} onScroll={measure} aria-label={label} className={`rail ${className}`}>{children}</ul>
      {arrows && !(edge.start && edge.end) && (
        <>
          <button type="button" aria-label={`${label}: previous`} disabled={edge.start} onClick={() => move(-1)} style={{ left: -outset }} className={tab}><ChevronLeft /></button>
          <button type="button" aria-label={`${label}: next`} disabled={edge.end} onClick={() => move(1)} style={{ right: -outset }} className={tab}><ChevronRight /></button>
        </>
      )}
    </div>
  );
}
