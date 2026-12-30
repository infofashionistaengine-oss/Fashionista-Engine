import Link from "next/link";
import { FBars } from "../art/prints";

/** Club and gift cards sitting on a curved panel. Side by side from laptop width up. */
export function CurveCards() {
  return (
    <div className="mx-auto grid max-w-[1425px] gap-6 md:px-11 lg:grid-cols-2">
      <CurveCard title="Fashionista Club" text="Join to hear about new prints first and keep your saved designs in one place." cta="Join the club" href="/club" card="Club card" tone="gold" />
      <CurveCard title="Fashionista Gift Card" text="Let them pick the tee, the colour and the words." cta="Send a gift card" href="/gift-card" card="Gift card" tone="ink" />
    </div>
  );
}

function CurveCard({ title, text, cta, href, card, tone }: { title: string; text: string; cta: string; href: string; card: string; tone: "gold" | "ink" }) {
  const gold = tone === "gold";
  return (
    <section className="flex flex-col bg-mist pt-6">
      <h2 className="text-center font-display text-xl font-bold md:text-2xl">{title}</h2>
      <div className="relative mt-5 flex grow flex-col items-center px-5 pb-8">
        <div aria-hidden className={`absolute inset-x-0 bottom-0 top-20 rounded-t-[60px] md:rounded-t-[88px] ${gold ? "bg-ink" : "bg-gold"}`} />
        <div aria-hidden className={`relative flex aspect-[1.72] w-[272px] -rotate-2 flex-col justify-between overflow-hidden rounded-xl p-5 shadow-lift ${gold ? "bg-gold text-ink" : "bg-ink text-white"}`}>
          <svg viewBox="225 150 260 270" className="absolute -right-6 -top-5 h-[135%]"><FBars ink={gold ? "#ffc53d" : "#0a2547"} accent={gold ? "#ffd982" : "#123663"} /></svg>
          <p className="relative font-display text-xl font-extrabold italic">Fashionista</p>
          <p className="relative font-display text-xs font-bold uppercase tracking-[0.3em]">{card}</p>
        </div>
        <p className={`relative mb-5 mt-6 max-w-[44ch] text-balance text-center ${gold ? "text-white" : "text-ink"}`}>{text}</p>
        <Link href={href} className={`btn mt-auto ${gold ? "" : "btn-ink"}`}>{cta}</Link>
      </div>
    </section>
  );
}
