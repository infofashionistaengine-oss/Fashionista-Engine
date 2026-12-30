import type { TeeSpec } from "@/components/art/Tee";
import { photos, type Photo } from "./photos";

export const C = {
  white: "#f8f8f5", black: "#191a1f", navy: "#0f2c55", gold: "#fdb000", sage: "#9db19b", maroon: "#7d1628",
  sky: "#a9c9e8", lilac: "#c6b8e0", coral: "#ef7059", sand: "#e4d0aa", forest: "#1f4d3c", heather: "#c8ccd2",
} as const;
const INK = "#00142D";
const GOLD = "#FDB000";
const W = "#FFFFFF";

export const filters = ["All", "Men", "Women", "Kids", "Couple", "Oversized", "Polo"] as const;
export type Filter = (typeof filters)[number];

/** SAMPLE products and prices. Swap these for the real catalogue. */
export type Product = { id: string; name: string; line: string; price: number; tags: Exclude<Filter, "All">[]; tee: TeeSpec; badge?: "Just in" | "Best seller" };

export const products: Product[] = [
  { id: "rickshaw", name: "Horn OK Please Oversized Tee", line: "Desi Swag", price: 799, tags: ["Men", "Women", "Oversized"], badge: "Just in", tee: { shape: "oversized", color: C.white, print: "rickshaw", ink: INK, accent: GOLD } },
  { id: "pakka", name: "Kal Se Pakka Tee", line: "Desi Swag", price: 599, tags: ["Men", "Women"], badge: "Just in", tee: { color: C.sky, print: "pakka", ink: INK, accent: GOLD } },
  { id: "chai", name: "Cutting Chai Tee", line: "Desi Swag", price: 599, tags: ["Men", "Women"], badge: "Just in", tee: { color: C.maroon, print: "chai", ink: W, accent: GOLD } },
  { id: "rocket", name: "Zooom Rocket Kids Tee", line: "Little Engines", price: 449, tags: ["Kids"], badge: "Just in", tee: { color: C.gold, print: "rocket", ink: INK, accent: C.coral } },
  { id: "code", name: "While Alive Oversized Tee", line: "Code & Coffee", price: 799, tags: ["Men", "Women", "Oversized"], badge: "Just in", tee: { shape: "oversized", color: C.black, print: "code", ink: W, accent: GOLD } },
  { id: "daisy", name: "Happy Daisy Tee", line: "Little Engines", price: 499, tags: ["Women", "Kids"], badge: "Just in", tee: { color: C.lilac, print: "daisy", ink: INK, accent: GOLD } },
  { id: "polo-navy", name: "Tipped Collar Polo", line: "Team Kit", price: 899, tags: ["Men", "Polo"], badge: "Just in", tee: { color: C.navy, polo: true, print: "logo", ink: W, accent: GOLD } },
  { id: "hum", name: "Hum Couple Tee", line: "Hum Tum", price: 649, tags: ["Couple", "Women"], badge: "Just in", tee: { color: C.white, print: "hum", ink: C.maroon, accent: C.coral } },
  { id: "tum", name: "Tum Couple Tee", line: "Hum Tum", price: 649, tags: ["Couple", "Men"], badge: "Just in", tee: { color: C.maroon, print: "tum", ink: W, accent: C.coral } },
  { id: "pahad", name: "Pahad Calling Tee", line: "Pahadi", price: 649, tags: ["Men", "Women"], tee: { color: C.sage, print: "pahad", ink: INK, accent: GOLD } },
  { id: "orbit", name: "Out of Office Orbit Tee", line: "Pahadi", price: 649, tags: ["Men", "Kids"], tee: { color: C.navy, print: "orbit", ink: W, accent: C.coral } },
  { id: "sunset", name: "Goa Mode Tee", line: "Pahadi", price: 649, tags: ["Men", "Women"], badge: "Best seller", tee: { color: C.white, print: "sunset", ink: INK, accent: C.coral } },
  { id: "bindaas", name: "Bindaas Oversized Tee", line: "Desi Swag", price: 799, tags: ["Women", "Oversized"], badge: "Best seller", tee: { shape: "oversized", color: C.coral, print: "bindaas", ink: W, accent: "#FFD66B" } },
  { id: "cassette", name: "90s Ka Baccha Tee", line: "Desi Swag", price: 599, tags: ["Men", "Women"], badge: "Best seller", tee: { color: C.sand, print: "cassette", ink: INK, accent: C.coral } },
  { id: "gully", name: "Gully Cricket Club Tee", line: "Gully Club", price: 649, tags: ["Men", "Kids"], badge: "Best seller", tee: { color: C.forest, print: "gully", ink: W, accent: GOLD } },
  { id: "bass", name: "Bass Line Tee", line: "Code & Coffee", price: 599, tags: ["Men", "Women"], badge: "Best seller", tee: { color: C.heather, print: "bass", ink: INK, accent: GOLD } },
  { id: "ripple", name: "Ripple Oversized Tee", line: "Code & Coffee", price: 799, tags: ["Women", "Oversized"], badge: "Best seller", tee: { shape: "oversized", color: C.gold, print: "ripple", ink: INK, accent: W } },
  { id: "polo-white", name: "Club Polo", line: "Team Kit", price: 899, tags: ["Women", "Polo"], tee: { color: C.white, polo: true, print: "logo", ink: INK, accent: GOLD } },
  { id: "stripes", name: "Slant Stripe Tee", line: "Team Kit", price: 599, tags: ["Men", "Women"], tee: { color: C.black, print: "stripes", ink: W, accent: GOLD } },
];

export const byId = (id: string) => products.find((p) => p.id === id)!;
export const justIn = products.filter((p) => p.badge === "Just in");
export const freshFinds = ["pahad", "stripes", "orbit", "polo-white", "daisy", "code", "rocket"].map(byId);
export const bestSellers = products.filter((p) => p.badge === "Best seller");

/** Square tiles under the hero */
export const categories: { label: string; href: string; bg: string; tees: { spec: TeeSpec; x?: number; y?: number; r?: number; s?: number }[] }[] = [
  { label: "Slogans", href: "/slogans", bg: "#cfe0f1", tees: [{ spec: byId("pakka").tee }] },
  { label: "Oversized", href: "/oversized", bg: "#fdb000", tees: [{ spec: byId("rickshaw").tee, r: -6 }] },
  { label: "Couple Tees", href: "/couple-tees", bg: "#f3d9d3", tees: [{ spec: byId("tum").tee, x: -21, r: -9, s: 0.8, y: -4 }, { spec: byId("hum").tee, x: 21, r: 9, s: 0.8, y: 6 }] },
  { label: "Team Jerseys", href: "/team-jerseys", bg: "#0a2547", tees: [{ spec: { shape: "back", color: C.gold, print: "name", ink: INK, accent: W, text: "CAPTAIN", number: "10" } }] },
  { label: "Kids", href: "/kids", bg: "#bfe0d6", tees: [{ spec: byId("rocket").tee, s: 0.92, r: 5 }] },
  { label: "Polos", href: "/polos", bg: "#dfe4ea", tees: [{ spec: byId("polo-navy").tee }] },
  { label: "Desi Swag", href: "/desi-swag", bg: "#7d1628", tees: [{ spec: { color: C.white, print: "bindaas", ink: C.maroon, accent: GOLD }, r: -4 }] },
  { label: "Gifting", href: "/gifting", bg: "#e8dcc3", tees: [{ spec: byId("daisy").tee, r: 7 }] },
];

export const stories: { title: string; text: string; href: string; photo: Photo }[] = [
  { title: "Straight From the Tapri", text: "Desi prints with extra shakkar", href: "/desi-swag", photo: photos.storyTapri },
  { title: "Room to Breathe", text: "Oversized fits, dropped shoulders", href: "/oversized", photo: photos.storyOversized },
  { title: "Tiny Trendsetters", text: "Soft tees with loud ideas", href: "/kids", photo: photos.storyKids },
  { title: "One Crew, One Tee", text: "Names and numbers for the whole team", href: "/bulk-orders", photo: photos.storyCrew },
];

/** `items` are the products suggested in the popup; they are not the exact tee in the photo. */
export const looks: { id: string; photo: Photo; items: string[] }[] = [
  { id: "l1", photo: photos.look1, items: ["rickshaw", "sunset", "hum"] },
  { id: "l2", photo: photos.look2, items: ["pahad", "bindaas", "pakka"] },
  { id: "l3", photo: photos.look3, items: ["rickshaw", "bass", "code"] },
  { id: "l4", photo: photos.look4, items: ["ripple", "cassette", "daisy"] },
  { id: "l5", photo: photos.look5, items: ["stripes", "code", "orbit"] },
  { id: "l6", photo: photos.look6, items: ["code", "bass", "polo-navy"] },
  { id: "l7", photo: photos.look7, items: ["gully", "pahad", "polo-white"] },
  { id: "l8", photo: photos.look8, items: ["bass", "stripes", "chai"] },
];

export const trending: { bold: string; light: string; href: string; photo: Photo }[] = [
  { bold: "Slogan", light: "Scenes", href: "/slogans", photo: photos.trendSlogan },
  { bold: "Oversized", light: "Everything", href: "/oversized", photo: { ...photos.heroOversized, focus: "92% 50%" } },
  { bold: "Tiny", light: "Explorers", href: "/kids", photo: photos.trendKids },
  { bold: "Match", light: "Day", href: "/team-jerseys", photo: photos.trendMatch },
];

export const collections: { name: string; href: string; font: string; className?: string; photo: Photo }[] = [
  { name: "Desi Swag", href: "/desi-swag", font: "var(--font-shrikhand)", photo: photos.collectionDesi },
  { name: "CODE & COFFEE", href: "/code-and-coffee", font: "var(--font-mono-print)", className: "text-[1.55rem]", photo: photos.collectionCode },
  { name: "GULLY CLUB", href: "/gully-club", font: "var(--font-anton)", className: "tracking-widest", photo: photos.collectionGully },
  { name: "Pahadi", href: "/pahadi", font: "var(--font-montserrat)", className: "font-black italic", photo: photos.collectionPahadi },
  { name: "Little Engines", href: "/little-engines", font: "var(--font-shrikhand)", photo: photos.storyKids },
];

/** Reuses photos from the sections above until there are real customer posts. */
export const gram: { tag: string; photo: Photo }[] = [
  { tag: "#CollegeFest", photo: photos.storyCrew },
  { tag: "#OfficeOuting", photo: { ...photos.heroCrew, focus: "62% 60%" } },
  { tag: "#RoadTrip", photo: photos.collectionPahadi },
  { tag: "#ShaadiSquad", photo: photos.heroCouple },
  { tag: "#SundayMatch", photo: photos.trendMatch },
];

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
