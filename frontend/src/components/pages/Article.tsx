import { Note } from "../ui/bits";

export function Article({ title, intro, draft, children }: { title: string; intro?: string; /** legal text nobody qualified has read yet */ draft?: boolean; children: React.ReactNode }) {
  return (
    <article>
      <h1 className="poster text-6xl md:text-7xl">{title}</h1>
      {intro && <p className="mt-4 max-w-[60ch] text-lg text-dim">{intro}</p>}
      {draft && <div className="mt-6 max-w-[70ch]"><Note>Draft for review. The business details, charges and days are sample values, and a qualified person must check this page before launch.</Note></div>}
      <div className="prose mt-9">{children}</div>
    </article>
  );
}
