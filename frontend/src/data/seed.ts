import { money, rs, seedProducts, type Colour, type Size } from "./catalog";
import type { TeeSpec } from "@/components/art/Tee";

/** The records behind the panels, named like the tables in trd.md (section 3). Money is in paise, dates are ISO strings. */
export const STATUSES = ["PENDING_PAYMENT", "CONFIRMED", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED", "RETURN_REQUESTED", "RETURNED", "REFUNDED"] as const;
export type OrderStatus = (typeof STATUSES)[number];
export type PaymentMethod = "ONLINE" | "COD";

export type Address = { id: string; name: string; phone: string; line1: string; city: string; state: string; pincode: string };
/** A made-to-order tee carries its whole design; `text` describes it in words. */
export type Design = { tee: TeeSpec; summary: string };
export type OrderItem = { productId: string; title: string; colour: Colour; size: Size; price: number; quantity: number; design?: Design };
export type Order = {
  id: string; email: string; customer: string; createdAt: string; status: OrderStatus; paymentMethod: PaymentMethod;
  subtotal: number; discount: number; shipping: number; total: number; coupon?: string;
  address: Address; items: OrderItem[]; history: { status: OrderStatus; at: string }[]; deliveredAt?: string;
  /** Every change an admin or the customer made, also the ones taken back. Only the admin panel shows it. */
  changes?: { from: OrderStatus; to: OrderStatus; at: string }[];
};
export type ReturnRequest = { id: string; orderId: string; reason: string; note: string; status: "REQUESTED" | "APPROVED" | "REJECTED" | "REFUNDED"; createdAt: string };
export type Review = { id: string; productId: string; email: string; name: string; rating: number; text: string; createdAt: string; hidden: boolean };
export type Coupon = { code: string; type: "PERCENT" | "FLAT"; value: number; minOrder: number; usageLimit: number; used: number; expiresAt: string; isActive: boolean };
export type Enquiry = { id: string; kind: "Corporate" | "Contact"; name: string; email: string; phone: string; message: string; createdAt: string; done: boolean };

export const couponText = (c: Coupon) => `${c.type === "PERCENT" ? `${c.value}% off` : `${money(c.value)} off`}${c.minOrder ? ` on orders from ${money(c.minOrder)}` : ""}`;

/** SAMPLE people. The first one is "you" while the panels run without a sign-in. */
export const SAMPLE_EMAIL = "sample.customer@example.com";
const people = [
  { name: "Sample Customer", email: SAMPLE_EMAIL, city: "Lucknow", state: "Uttar Pradesh", pincode: "226001" },
  { name: "Sample Buyer Two", email: "buyer.two@example.com", city: "Pune", state: "Maharashtra", pincode: "411001" },
  { name: "Sample Buyer Three", email: "buyer.three@example.com", city: "Kochi", state: "Kerala", pincode: "682001" },
  { name: "Sample Buyer Four", email: "buyer.four@example.com", city: "Jaipur", state: "Rajasthan", pincode: "302001" },
  { name: "Sample Buyer Five", email: "buyer.five@example.com", city: "Kolkata", state: "West Bengal", pincode: "700001" },
  { name: "Sample Buyer Six", email: "buyer.six@example.com", city: "Bengaluru", state: "Karnataka", pincode: "560001" },
];
const addressOf = (i: number): Address => ({ id: `adr-${i + 1}`, name: people[i].name, phone: "9000000000", line1: "House 1, Sample Street", city: people[i].city, state: people[i].state, pincode: people[i].pincode });

const PATH: OrderStatus[] = ["CONFIRMED", "PACKED", "SHIPPED", "DELIVERED"];
const at = (day: number, hour: number) => new Date(Date.UTC(2026, 11, day, hour, 15)).toISOString();

/** [number, day in December, person, status, payment, [product, colour, size, quantity][]] */
type Row = [number, number, number, OrderStatus, PaymentMethod, [string, Colour, Size, number][]];
const rows: Row[] = [
  [1024, 30, 1, "PENDING_PAYMENT", "ONLINE", [["big-f", "Black", "L", 1]]],
  [1023, 30, 0, "CONFIRMED", "ONLINE", [["peaks", "White", "L", 1], ["core", "Black", "L", 2]]],
  [1022, 29, 2, "CONFIRMED", "COD", [["bloom", "Black", "M", 1]]],
  [1021, 29, 3, "PACKED", "ONLINE", [["heart", "White", "M", 1], ["heart", "White", "XL", 1]]],
  [1020, 28, 4, "PACKED", "ONLINE", [["alive", "Black", "XL", 1]]],
  [1019, 28, 5, "SHIPPED", "ONLINE", [["heavy", "Red", "L", 2], ["slant", "Black", "M", 1]]],
  [1018, 27, 0, "SHIPPED", "COD", [["chai", "Black", "L", 1]]],
  [1017, 26, 1, "SHIPPED", "ONLINE", [["polo", "White", "M", 3]]],
  [1016, 26, 2, "CANCELLED", "ONLINE", [["ripple", "White", "S", 1]]],
  [1015, 25, 3, "DELIVERED", "ONLINE", [["bindaas", "Red", "S", 1], ["bloom", "Black", "S", 1]]],
  [1014, 24, 0, "DELIVERED", "ONLINE", [["big-f", "White", "L", 1], ["mark", "Black", "L", 1]]],
  [1013, 24, 4, "DELIVERED", "COD", [["rickshaw", "White", "L", 1]]],
  [1012, 23, 5, "RETURN_REQUESTED", "ONLINE", [["cassette", "Stone", "M", 1]]],
  [1011, 22, 1, "DELIVERED", "ONLINE", [["core", "White", "M", 4]]],
  [1010, 21, 2, "DELIVERED", "ONLINE", [["orbit", "Charcoal", "L", 1], ["sunset", "White", "L", 1]]],
  [1009, 20, 3, "DELIVERED", "COD", [["gully", "Olive", "XL", 1]]],
  [1008, 19, 4, "DELIVERED", "ONLINE", [["heavy", "Black", "XL", 2]]],
  [1007, 18, 0, "REFUNDED", "ONLINE", [["hum", "White", "S", 1]]],
  [1006, 17, 5, "DELIVERED", "ONLINE", [["polo", "Black", "L", 2], ["core", "Black", "L", 2]]],
];

export const seedOrders: Order[] = rows.map(([no, day, who, status, paymentMethod, lines]) => {
  const items = lines.map(([productId, colour, size, quantity]): OrderItem => {
    const p = seedProducts.find((x) => x.id === productId)!;
    return { productId, title: p.name, colour, size, price: p.price, quantity };
  });
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shipping = subtotal >= 99_900 ? 0 : 7_900;
  // The steps every order went through before its present one, about a day apart
  const passed: OrderStatus[] = status === "PENDING_PAYMENT" ? [status]
    : status === "CANCELLED" ? ["CONFIRMED", status]
    : PATH.includes(status) ? PATH.slice(0, PATH.indexOf(status) + 1)
    : status === "RETURN_REQUESTED" ? [...PATH, status] : [...PATH, "RETURN_REQUESTED", "RETURNED", "REFUNDED"];
  const history = passed.map((s, i) => ({ status: s, at: at(Math.min(30, day + i), 5 + i) }));
  return {
    id: `FE-${no}`, email: people[who].email, customer: people[who].name, createdAt: at(day, 5), status, paymentMethod,
    subtotal, discount: 0, shipping, total: subtotal + shipping, address: addressOf(who), items, history,
    deliveredAt: history.find((h) => h.status === "DELIVERED")?.at,
  };
});

export const seedAddresses: Address[] = [addressOf(0), { ...addressOf(0), id: "adr-0b", line1: "Floor 2, Sample Office Park", pincode: "226010" }];

export const seedReturns: ReturnRequest[] = [
  { id: "RT-12", orderId: "FE-1012", reason: "Size does not fit", note: "Need one size bigger next time.", status: "REQUESTED", createdAt: at(28, 9) },
  { id: "RT-07", orderId: "FE-1007", reason: "Colour looks different", note: "", status: "REFUNDED", createdAt: at(22, 9) },
];

/** Written as samples on purpose, so nobody takes them for real customer reviews. */
export const seedReviews: Review[] = [
  { id: "rv-1", productId: "big-f", email: "buyer.two@example.com", name: "Sample buyer", rating: 5, text: "Sample review: shows how a five-star review looks on the page.", createdAt: at(27, 8), hidden: false },
  { id: "rv-2", productId: "big-f", email: "buyer.three@example.com", name: "Sample buyer", rating: 4, text: "Sample review: shows how a longer review wraps. Fit, fabric and print are the three things most people write about, so this text is about that long.", createdAt: at(26, 8), hidden: false },
  { id: "rv-3", productId: "core", email: "buyer.two@example.com", name: "Sample buyer", rating: 5, text: "Sample review for the Core Tee.", createdAt: at(26, 10), hidden: false },
  { id: "rv-4", productId: "bloom", email: "buyer.four@example.com", name: "Sample buyer", rating: 4, text: "Sample review for the Red Bloom Tee.", createdAt: at(28, 10), hidden: false },
  { id: "rv-5", productId: "rickshaw", email: "buyer.five@example.com", name: "Sample buyer", rating: 1, text: "Sample review: hidden by an admin, so it does not show on the product page.", createdAt: at(27, 11), hidden: true },
  { id: "rv-6", productId: "gully", email: "buyer.four@example.com", name: "Sample buyer", rating: 5, text: "Sample review for the Gully Cricket Club Tee.", createdAt: at(25, 11), hidden: false },
];

export const seedCoupons: Coupon[] = [
  { code: "FIRST10", type: "PERCENT", value: 10, minOrder: 0, usageLimit: 500, used: 42, expiresAt: "2027-03-31", isActive: true },
  { code: "CREW300", type: "FLAT", value: rs(300), minOrder: rs(2500), usageLimit: 200, used: 17, expiresAt: "2027-01-31", isActive: true },
  { code: "DIWALI25", type: "PERCENT", value: 25, minOrder: rs(999), usageLimit: 300, used: 300, expiresAt: "2026-11-15", isActive: false },
];

export const seedEnquiries: Enquiry[] = [
  { id: "EN-2", kind: "Corporate", name: "Sample Company", email: "team@example.com", phone: "9000000000", message: "Company: Sample Company\nWhat for: Company event\nHow many: 120\nPolos in black with our logo on the chest, needed by the last week of January.", createdAt: at(29, 6), done: false },
  { id: "EN-1", kind: "Contact", name: "Sample Visitor", email: "visitor@example.com", phone: "", message: "Do you print on both sides?", createdAt: at(27, 6), done: true },
];
/** Orders that count as sales: paid or to be paid, and not given back */
export const isSale = (o: Order) => !["PENDING_PAYMENT", "CANCELLED", "RETURNED", "REFUNDED"].includes(o.status);
