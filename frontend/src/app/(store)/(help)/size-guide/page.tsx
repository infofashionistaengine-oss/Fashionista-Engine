import type { Metadata } from "next";
import { Tee } from "@/components/art/Tee";
import { Note } from "@/components/ui/bits";
import { sizes } from "@/data/catalog";

export const metadata: Metadata = { title: "Size guide", description: "Chest, length, shoulder and sleeve for regular and oversized tees." };

/** SAMPLE measurements of the garment in inches: chest (all around), length, shoulder, sleeve. Replace them with the real tees'. */
const charts = [
  { name: "Regular fit", shape: "regular" as const, text: "Shoulder seam on the bone, sleeve to the middle of the upper arm.", rows: [[38, 27, 17, 7.5], [40, 28, 17.5, 8], [42, 29, 18, 8.5], [44, 30, 19, 9], [46, 31, 20, 9.5]] },
  { name: "Oversized", shape: "oversized" as const, text: "Dropped shoulder, sleeve close to the elbow, straight hem.", rows: [[42, 27.5, 21, 9], [44, 28.5, 22, 9.5], [46, 29.5, 23, 10], [48, 30.5, 24, 10.5], [50, 31.5, 25, 11]] },
];
const cm = (inches: number) => Math.round(inches * 2.54);

export default function SizeGuide() {
  return (
    <>
      <h1 className="poster text-6xl md:text-7xl">Size guide</h1>
      <p className="mt-4 max-w-[60ch] text-lg text-dim">These are measurements of the tee, not of your body. Lay a tee you like flat, measure it and compare.</p>
      <div className="mt-6 max-w-[70ch]"><Note>Sample measurements. Replace them with the measurements of the real tees before launch.</Note></div>
      {charts.map((c) => (
        <section key={c.name} aria-labelledby={c.shape} className="mt-10 grid items-center gap-6 md:grid-cols-[180px_minmax(0,1fr)]">
          <div className="wall hidden border border-line p-4 md:block"><Tee shape={c.shape} color="#f3f1ed" className="w-full" /></div>
          <div className="min-w-0"><h2 id={c.shape} className="tall text-3xl font-medium">{c.name}</h2><p className="mb-4 mt-1 text-dim">{c.text}</p>
            <div role="region" aria-labelledby={c.shape} tabIndex={0} className="panel overflow-x-auto"><table className="table"><thead><tr>{["Size", "Chest", "Length", "Shoulder", "Sleeve"].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{c.rows.map((r, i) => <tr key={i}><th scope="row" className="!text-lg !text-fg">{sizes[i]}</th>{r.map((n, j) => <td key={j} className="whitespace-nowrap">{n} in <span className="text-dim">{cm(n)} cm</span></td>)}</tr>)}</tbody></table></div></div>
        </section>
      ))}
      <div className="prose mt-12"><h2>How to measure</h2><ul><li><b>Chest:</b> from armpit to armpit, then times two.</li><li><b>Length:</b> from the highest point of the shoulder, beside the collar, down to the hem.</li><li><b>Shoulder:</b> from seam to seam across the back.</li><li><b>Sleeve:</b> from the shoulder seam to the edge of the sleeve.</li></ul><p>Between two sizes? Take the bigger one in regular fit and the smaller one in oversized.</p></div>
    </>
  );
}
