import type { TeeSpec } from "@/components/art/Tee";
import type { PrintId } from "@/components/art/prints";

/** Tee colours. `dark` decides whether a print is drawn in white or in black. */
export const colours = {
  Black: { hex: "#17171a", dark: true },
  White: { hex: "#f3f1ed", dark: false },
  Red: { hex: "#b90d18", dark: true },
  Stone: { hex: "#b8b1a6", dark: false },
  Charcoal: { hex: "#43444a", dark: true },
  Olive: { hex: "#4b503c", dark: true },
} as const;
export type Colour = keyof typeof colours;
export const colourNames = Object.keys(colours) as Colour[];

export const sizes = ["S", "M", "L", "XL", "XXL"] as const;
export type Size = (typeof sizes)[number];
export const audiences = ["Men", "Women"] as const;
export type Audience = (typeof audiences)[number];

export type Collection = { slug: string; name: string; text: string; art: string; focus?: string };

/** Prices are in paise, like in the API plan (trd.md, section 3). */
export type Product = {
  id: string; name: string; collection: string; audience: Audience[]; price: number; description: string;
  colours: Colour[]; shape: "regular" | "oversized"; print?: PrintId; polo?: boolean; isNew?: boolean; isActive: boolean;
  /** Pieces left, by "Colour/Size" */
  stock: Record<string, number>;
};

export const rs = (rupees: number) => Math.round(rupees * 100);
export const money = (paise: number) => `₹${(paise / 100).toLocaleString("en-IN", { minimumFractionDigits: paise % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;
export const skuOf = (product: Pick<Product, "id">, colour: string, size: string) => `${product.id}-${colour.slice(0, 3)}-${size}`.toUpperCase();
export const totalStock = (p: Product) => Object.values(p.stock).reduce((a, b) => a + b, 0);
export const colourStock = (p: Product, colour: Colour) => sizes.reduce((n, s) => n + (p.stock[`${colour}/${s}`] ?? 0), 0);
/** The colour the shop shows first: the first one that can still be bought */
export const firstColour = (p: Product) => p.colours.find((c) => colourStock(p, c)) ?? p.colours[0];

/** Print colours that stay readable on a given tee */
export function inks(colour: Colour) {
  return { ink: colours[colour].dark ? "#ffffff" : "#141416", accent: colour === "Red" ? "#141416" : "#d6101c" };
}
export function teeOf(p: Pick<Product, "shape" | "print" | "polo" | "colours">, colour: Colour = p.colours[0]): TeeSpec {
  return { shape: p.shape, color: colours[colour].hex, print: p.print, polo: p.polo, ...inks(colour) };
}

export const collections: Collection[] = [
  { slug: "essentials", name: "Essentials", text: "Clean tees you can wear three days a week. Heavy cotton, quiet marks, no noise.", art: "/art/campaign-urban.jpg", focus: "50% 20%" },
  { slug: "oversized", name: "Oversized", text: "Dropped shoulders, wide body, straight hem. Cut big on purpose.", art: "/art/drop-oversized.jpg", focus: "50% 20%" },
  { slug: "graphic-lab", name: "Graphic Lab", text: "Prints drawn in-house, from red suns to roadside chai.", art: "/art/drop-graphic.jpg", focus: "50% 25%" },
  { slug: "couple-edit", name: "Couple Edit", text: "Two tees that make sense alone and more sense together.", art: "/art/drop-couple.jpg", focus: "50% 20%" },
  { slug: "limited-drops", name: "Limited Drops", text: "Short runs. When a size is gone, it is gone.", art: "/art/campaign-runway.jpg", focus: "50% 25%" },
];

/** SAMPLE stock: a fixed pattern, with a few sold-out and nearly sold-out sizes to show those states. */
function stockFor(id: string, cols: Colour[], few = false) {
  const stock: Record<string, number> = {};
  let n = [...id].reduce((a, c) => a + c.charCodeAt(0), 0);
  for (const c of cols) for (const s of sizes) { n = (n * 31 + 7) % 97; stock[`${c}/${s}`] = few ? n % 5 : n % 11 === 0 ? 0 : 3 + (n % 28); }
  return stock;
}

type Draft = Omit<Product, "stock" | "isActive" | "price" | "shape"> & { rupees: number; shape?: Product["shape"] };
const make = ({ rupees, shape = "regular", ...p }: Draft): Product => ({ ...p, shape, price: rs(rupees), isActive: true, stock: stockFor(p.id, p.colours, p.collection === "limited-drops") });
const both: Audience[] = ["Men", "Women"];

/** SAMPLE products and prices. The real catalogue will come from the products API (phase 3). */
export const seedProducts: Product[] = [
  { id: "core", name: "Core Tee", collection: "essentials", audience: both, rupees: 599, colours: ["Black", "White", "Red", "Stone"], description: "The plain one. A straight regular fit that works under a jacket or on its own." },
  { id: "mark", name: "Small Mark Tee", collection: "essentials", audience: both, rupees: 699, colours: ["Black", "White", "Charcoal"], print: "logo", description: "Our F on the chest, small enough to miss and good enough to notice." },
  { id: "polo", name: "Engine Polo", collection: "essentials", audience: ["Men"], rupees: 999, colours: ["Black", "White", "Red"], print: "logo", polo: true, description: "A tipped collar, three buttons and the F mark. For days that need a collar." },
  { id: "slant", name: "Slant Stripe Tee", collection: "essentials", audience: both, rupees: 699, colours: ["Black", "Stone"], print: "stripes", description: "Three bars across the chest, cut at the same angle as our logo." },
  { id: "heavy", name: "Heavyweight Oversized Tee", collection: "oversized", audience: both, rupees: 899, colours: ["Red", "Black", "Stone", "Olive"], shape: "oversized", isNew: true, description: "Our widest cut in thick cotton that holds its shape." },
  { id: "big-f", name: "Big F Oversized Tee", collection: "oversized", audience: both, rupees: 999, colours: ["Black", "White", "Red"], shape: "oversized", print: "fmark", isNew: true, description: "The full F, front and centre. You will not be asked what brand it is." },
  { id: "ripple", name: "Ripple Oversized Tee", collection: "oversized", audience: ["Women"], rupees: 949, colours: ["White", "Charcoal"], shape: "oversized", print: "ripple", description: "Rings that spread out from the middle, like a stone dropped in water." },
  { id: "bass", name: "Bass Line Oversized Tee", collection: "oversized", audience: both, rupees: 949, colours: ["Stone", "Black"], shape: "oversized", print: "bass", description: "An equaliser caught mid-song." },
  { id: "peaks", name: "Red Sun Peaks Tee", collection: "graphic-lab", audience: both, rupees: 799, colours: ["White", "Black", "Stone"], print: "peaks", isNew: true, description: "A thin-line mountain range with one very loud sun." },
  { id: "bloom", name: "Red Bloom Tee", collection: "graphic-lab", audience: ["Women"], rupees: 799, colours: ["Black", "White"], print: "bloom", isNew: true, description: "Three red flowers on white stems. Looks best on black." },
  { id: "chai", name: "Cutting Chai Tee", collection: "graphic-lab", audience: both, rupees: 799, colours: ["Black", "Red", "White"], print: "chai", description: "Half a glass, full opinion." },
  { id: "rickshaw", name: "Horn OK Please Tee", collection: "graphic-lab", audience: both, rupees: 799, colours: ["White", "Stone"], print: "rickshaw", description: "The best typography in India is on the back of a truck. We borrowed it." },
  { id: "cassette", name: "90s Mixtape Tee", collection: "graphic-lab", audience: both, rupees: 799, colours: ["Stone", "White"], print: "cassette", description: "For anyone who has rewound a tape with a pencil." },
  { id: "orbit", name: "Out of Office Orbit Tee", collection: "graphic-lab", audience: both, rupees: 799, colours: ["Charcoal", "Black"], print: "orbit", description: "Currently unreachable." },
  { id: "sunset", name: "Goa Mode Tee", collection: "graphic-lab", audience: both, rupees: 799, colours: ["White", "Olive"], print: "sunset", description: "Wear it on the flight. Wear it for the whole week after." },
  { id: "heart", name: "Open Heart Tee", collection: "couple-edit", audience: both, rupees: 749, colours: ["White", "Black"], print: "heart", isNew: true, description: "One line, one heart. Order two sizes and you are done." },
  { id: "hum", name: "Hum Tee", collection: "couple-edit", audience: ["Women"], rupees: 749, colours: ["White", "Red"], print: "hum", description: "Half of the Hum and Tum pair." },
  { id: "tum", name: "Tum Tee", collection: "couple-edit", audience: ["Men"], rupees: 749, colours: ["Black", "White"], print: "tum", description: "The other half of the Hum and Tum pair." },
  { id: "alive", name: "While Alive Oversized Tee", collection: "limited-drops", audience: both, rupees: 1199, colours: ["Black"], shape: "oversized", print: "code", isNew: true, description: "while (alive) { chai(); code(); } A short run for people who get it." },
  { id: "bindaas", name: "Bindaas Oversized Tee", collection: "limited-drops", audience: ["Women"], rupees: 1199, colours: ["Red", "Black"], shape: "oversized", print: "bindaas", isNew: true, description: "Big swash lettering for a big mood." },
  { id: "gully", name: "Gully Cricket Club Tee", collection: "limited-drops", audience: ["Men"], rupees: 1099, colours: ["Olive", "White"], print: "gully", description: "One tip, one hand. House rules apply." },
].map((p) => make(p as Draft));

/** Design studio */
export const CUSTOM_PRICE = { regular: rs(799), oversized: rs(999) } as const;
export const studioPrints: { id: PrintId; name: string }[] = [
  { id: "fmark", name: "F mark" }, { id: "peaks", name: "Red sun" }, { id: "bloom", name: "Bloom" }, { id: "heart", name: "Heart" },
  { id: "chai", name: "Chai" }, { id: "rickshaw", name: "Rickshaw" }, { id: "orbit", name: "Orbit" }, { id: "gully", name: "Cricket" },
];
