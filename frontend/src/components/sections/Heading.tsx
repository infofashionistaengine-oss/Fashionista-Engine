/** Section title with a rule on both sides, like a garment label. */
export function RuledHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-6 md:gap-12">
      <span aria-hidden className="h-px flex-1 bg-line" />
      <h2 className="font-display text-xl font-bold md:text-2xl">{children}</h2>
      <span aria-hidden className="h-px flex-1 bg-line" />
    </div>
  );
}
