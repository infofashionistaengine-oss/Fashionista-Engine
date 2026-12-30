"use client";
import { useStore } from "@/lib/store";

export function Toast() {
  const { toast } = useStore();
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-28 z-[70] flex justify-center px-4 md:bottom-8">
      {toast && (
        <p key={toast.id} className="slant animate-pop px-7 py-3 text-sm font-semibold text-white" style={{ "--slant-bg": "var(--color-ink)" } as React.CSSProperties}>
          {toast.text}
        </p>
      )}
    </div>
  );
}
