"use client";
import { useSyncExternalStore } from "react";
import { collections as seedCollections, CUSTOM_PRICE, money, seedProducts, type Collection, type Colour, type Product, type Size } from "@/data/catalog";
import {
  SAMPLE_EMAIL, seedAddresses, seedCoupons, seedEnquiries, seedOrders, seedReturns, seedReviews,
  type Address, type Coupon, type Design, type Enquiry, type Order, type OrderItem, type OrderStatus, type PaymentMethod, type ReturnRequest, type Review,
} from "@/data/seed";
import { rules } from "@/data/site";
import { dateKey } from "./date";

/**
 * PREVIEW DATA. The products, cart, orders and admin APIs (phases 3 to 8) do not exist yet, so everything the
 * customer and admin panels show or change lives in this browser's localStorage and starts from sample records.
 * The rules here (stock, coupons, totals, COD limit) follow prd.md and trd.md, but only the server can enforce them:
 * when an endpoint is ready, replace the function with the call and keep its name.
 */
export type BagLine = { key: string; productId: string; colour: Colour; size: Size; quantity: number; design?: Design };
type Data = {
  products: Product[]; collections: Collection[]; bag: BagLine[]; wishlist: string[]; addresses: Address[]; orders: Order[];
  returns: ReturnRequest[]; reviews: Review[]; coupons: Coupon[]; enquiries: Enquiry[]; name: string;
};
/** `line` is set when something went into the bag, so the message can show it */
type State = Data & { toast: { id: number; text: string; line?: BagLine; ms: number } | null; draft: StockDraft };
/** Stock numbers typed in the admin panel but not saved yet, by product id and then by "Colour/Size". They stay while you move between admin pages. */
export type StockDraft = Record<string, Record<string, number>>;

const KEY = "fashionista-preview-1";
const SEED: State = {
  products: seedProducts, collections: seedCollections, bag: [], wishlist: [], addresses: seedAddresses, orders: seedOrders,
  returns: seedReturns, reviews: seedReviews, coupons: seedCoupons, enquiries: seedEnquiries, name: "Sample Customer", toast: null, draft: {},
};
let state = SEED;
let loaded = false;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((l) => l());

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Data>;
    state = { ...SEED, toast: state.toast, draft: state.draft };
    for (const k of Object.keys(SEED) as (keyof Data)[]) if (typeof saved[k] === typeof SEED[k] && Array.isArray(saved[k]) === Array.isArray(SEED[k])) Object.assign(state, { [k]: saved[k] });
  } catch {
    // storage blocked or damaged: start from the samples
  }
}
function read(): State {
  if (!loaded) {
    loaded = true;
    load();
    // A change made in another tab (say, the admin panel) shows up here too
    window.addEventListener("storage", (e) => { if (e.key === KEY) { load(); tell(); } });
  }
  return state;
}

function update(next: Partial<Data & { draft: StockDraft }>, message?: string, line?: BagLine) {
  state = { ...read(), ...next };
  const { toast: _, draft: __, ...data } = state;
  let text = message;
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    text = "Your browser’s storage is full or blocked, so this will be lost when you close the page.";
  }
  if (text) {
    const ms = line ? 5000 : 3200;
    state.toast = { id: Date.now(), text, line, ms };
    clearTimeout(timer);
    timer = setTimeout(() => { state = { ...state, toast: null }; tell(); }, ms);
  }
  tell();
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => void listeners.delete(l);
}
export const useShop = () => useSyncExternalStore(subscribe, read, () => SEED);
/** False in the first render, which has to match the server and so shows the samples. Forms wait for it before they copy a record. */
export const useReady = () => useSyncExternalStore(() => () => {}, () => true, () => false);

export function resetSamples() {
  try { localStorage.removeItem(KEY); } catch { /* nothing stored */ }
  state = SEED;
  update({}, "Sample data is back to where it started");
}
const now = () => new Date().toISOString();
const nextNumber = (ids: string[]) => Math.max(0, ...ids.map((id) => Number(id.split("-")[1]) || 0)) + 1;

/* Bag and wishlist */
export const priceOf = (line: BagLine, products: Product[]) => line.design ? CUSTOM_PRICE[line.design.tee.shape === "oversized" ? "oversized" : "regular"] : products.find((p) => p.id === line.productId)?.price ?? 0;
export function stockOf(line: Pick<BagLine, "productId" | "colour" | "size" | "design">, products: Product[]) {
  if (line.design) return rules.maxPerLine; // made to order
  const p = products.find((x) => x.id === line.productId);
  return p?.isActive ? p.stock[`${line.colour}/${line.size}`] ?? 0 : 0;
}

/** Says whether anything went into the bag */
export function addToBag(line: Omit<BagLine, "key">, name: string): boolean {
  const { bag, products } = read();
  const key = line.design ? `custom-${Date.now()}` : `${line.productId}/${line.colour}/${line.size}`;
  const max = Math.min(rules.maxPerLine, stockOf(line, products));
  const old = bag.find((l) => l.key === key);
  const quantity = Math.min(max, (old?.quantity ?? 0) + line.quantity);
  if (quantity < 1 || quantity === old?.quantity) {
    update({}, quantity < 1 ? "Sorry, that size just sold out" : `You already have all ${quantity} we can sell you in this size`);
    return false;
  }
  update({ bag: old ? bag.map((l) => (l.key === key ? { ...l, quantity } : l)) : [...bag, { ...line, key, quantity }] }, `${name} added to your bag`, { ...line, key });
  return true;
}
export const setQuantity = (key: string, quantity: number) => update({ bag: read().bag.map((l) => (l.key === key ? { ...l, quantity } : l)) });
export const removeLine = (key: string) => update({ bag: read().bag.filter((l) => l.key !== key) }, "Removed from your bag");

export function toggleWishlist(id: string, name: string) {
  const { wishlist } = read();
  const has = wishlist.includes(id);
  update({ wishlist: has ? wishlist.filter((x) => x !== id) : [id, ...wishlist] }, has ? `${name} removed from your wishlist` : `${name} saved to your wishlist`);
}

/* Checkout */
export function checkCoupon(code: string, subtotal: number): { coupon?: Coupon; error?: string } {
  const coupon = read().coupons.find((c) => c.code === code.trim().toUpperCase());
  if (!coupon || !coupon.isActive) return { error: "This code is not valid." };
  if (coupon.expiresAt < dateKey(now())) return { error: "This code has expired." };
  if (coupon.used >= coupon.usageLimit) return { error: "This code has been used up." };
  if (subtotal < coupon.minOrder) return { error: `Add ${money(coupon.minOrder - subtotal)} more to use this code.` };
  return { coupon };
}
/** A percentage is rounded to a whole rupee */
export function quote(bag: BagLine[], products: Product[], coupon?: Coupon) {
  const subtotal = bag.reduce((sum, l) => sum + priceOf(l, products) * l.quantity, 0);
  const discount = !coupon ? 0 : Math.min(subtotal, coupon.type === "PERCENT" ? Math.round((subtotal * coupon.value) / 10_000) * 100 : coupon.value);
  const shipping = subtotal === 0 || subtotal - discount >= rules.freeShippingFrom ? 0 : rules.shippingFee;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}
export const openCodOrders = (orders: Order[], email: string) => orders.filter((o) => o.email === email && o.paymentMethod === "COD" && ["CONFIRMED", "PACKED", "SHIPPED"].includes(o.status)).length;

/** Adds the pieces back to stock (1) or takes them out (-1). Made-to-order tees have no stock. */
const moveStock = (products: Product[], items: OrderItem[], sign: 1 | -1) => products.map((p) => {
  const mine = items.filter((i) => i.productId === p.id && !i.design);
  if (!mine.length) return p;
  const stock = { ...p.stock };
  for (const i of mine) { const k = `${i.colour}/${i.size}`; stock[k] = Math.max(0, (stock[k] ?? 0) + sign * i.quantity); }
  return { ...p, stock };
});

export function placeOrder({ email, address, method, code }: { email: string; address: Address; method: PaymentMethod; code?: string }): { id?: string; error?: string } {
  const s = read();
  if (!s.bag.length) return { error: "Your bag is empty." };
  const short = s.bag.find((l) => stockOf(l, s.products) < l.quantity);
  if (short) return { error: `${s.products.find((p) => p.id === short.productId)?.name ?? "One item"} in ${short.size} no longer has that many left. Please change your bag.` };
  if (method === "COD" && openCodOrders(s.orders, email) >= rules.codLimit) return { error: `You already have ${rules.codLimit} cash on delivery orders on the way. Please pay online for this one.` };
  const { coupon, error } = code ? checkCoupon(code, quote(s.bag, s.products).subtotal) : {};
  if (error) return { error };
  const items = s.bag.map((l): OrderItem => ({ productId: l.productId, title: l.design ? "Your custom tee" : s.products.find((p) => p.id === l.productId)!.name, colour: l.colour, size: l.size, price: priceOf(l, s.products), quantity: l.quantity, design: l.design }));
  const id = `FE-${nextNumber(s.orders.map((o) => o.id))}`;
  const at = now();
  const order: Order = { id, email, customer: address.name, createdAt: at, status: "CONFIRMED", paymentMethod: method, ...quote(s.bag, s.products, coupon), coupon: coupon?.code, address, items, history: [{ status: "CONFIRMED", at }] };
  update({ orders: [order, ...s.orders], bag: [], products: moveStock(s.products, items, -1), coupons: s.coupons.map((c) => (c === coupon ? { ...c, used: c.used + 1 } : c)) });
  return { id };
}

/* Orders and returns */
/** The normal way of an order. An admin can move it to any of these steps, also back, to put a wrong click right. */
export const PATH: OrderStatus[] = ["CONFIRMED", "PACKED", "SHIPPED", "DELIVERED"];
export type Move = { to: OrderStatus; kind: "next" | "back" | "end" };
/** Where an admin can move an order. Payment and refunds stay strict: only a real payment confirms an order, and a refund is final. */
export function movesFor(o: Order): Move[] {
  const at = PATH.indexOf(o.status);
  if (at >= 0) return [...PATH.flatMap((to, i): Move[] => (i === at ? [] : [{ to, kind: i > at ? "next" : "back" }])), ...(canCancel(o) ? [{ to: "CANCELLED", kind: "end" } as const] : [])];
  if (o.status === "PENDING_PAYMENT") return [{ to: "CANCELLED", kind: "end" }];
  if (o.status === "CANCELLED") return [{ to: o.history.at(-2)?.status ?? "CONFIRMED", kind: "back" }];
  if (o.status === "RETURNED") return [{ to: "RETURN_REQUESTED", kind: "back" }, { to: "REFUNDED", kind: "next" }];
  return [];
}
export const canCancel = (o: Order) => ["PENDING_PAYMENT", "CONFIRMED", "PACKED"].includes(o.status);
export const canReturn = (o: Order) => o.status === "DELIVERED" && !!o.deliveredAt && Date.now() - Date.parse(o.deliveredAt) < rules.returnDays * 86_400_000 && !o.items.every((i) => i.design);

function moved(s: State, id: string, status: OrderStatus): Partial<Data> {
  const at = now();
  const order = s.orders.find((o) => o.id === id)!;
  const back = movesFor(order).some((m) => m.to === status && m.kind === "back");
  // Going back forgets the steps after it. Going forward fills in the steps that were jumped over.
  const between = PATH.includes(status) && PATH.includes(order.status) ? PATH.slice(PATH.indexOf(order.status) + 1, PATH.indexOf(status)) : [];
  const was = back ? order.history.findLastIndex((h) => h.status === status) : -1;
  const history = was >= 0 ? order.history.slice(0, was + 1) : [...order.history, ...[...between, status].map((x) => ({ status: x, at }))];
  const delivered = history.some((h) => h.status === "DELIVERED");
  const isIn = (x: OrderStatus) => x === "CANCELLED" || x === "RETURNED"; // the tees are back in stock
  return {
    orders: s.orders.map((o) => (o.id === id ? { ...o, status, history, deliveredAt: delivered ? o.deliveredAt ?? at : undefined, changes: [...(o.changes ?? []), { from: o.status, to: status, at }] } : o)),
    products: isIn(status) ? moveStock(s.products, order.items, 1) : back && isIn(order.status) ? moveStock(s.products, order.items, -1) : s.products,
  };
}
/** Says whether the status changed. It does not when a cancelled or returned order is reopened and its tees are sold out by now. */
export function setOrderStatus(id: string, status: OrderStatus, message: string): boolean {
  const s = read();
  const order = s.orders.find((o) => o.id === id)!;
  if (order.status === "CANCELLED" || (order.status === "RETURNED" && status === "RETURN_REQUESTED")) {
    const short = order.items.find((i) => !i.design && (s.products.find((p) => p.id === i.productId)?.stock[`${i.colour}/${i.size}`] ?? 0) < i.quantity);
    if (short) { update({}, `Not changed: ${short.title} in ${short.colour}, ${short.size} is not in stock any more`); return false; }
  }
  const request = { REFUNDED: "REFUNDED", RETURN_REQUESTED: "REQUESTED" } as const;
  const asked = request[status as keyof typeof request];
  update({ ...moved(s, id, status), returns: asked ? s.returns.map((r) => (r.orderId === id && r.status === "APPROVED" ? { ...r, status: asked } : r)) : s.returns }, message);
  return true;
}
export function requestReturn(orderId: string, reason: string, note: string) {
  const s = read();
  const request: ReturnRequest = { id: `RT-${nextNumber(s.returns.map((r) => r.id))}`, orderId, reason, note, status: "REQUESTED", createdAt: now() };
  update({ ...moved(s, orderId, "RETURN_REQUESTED"), returns: [request, ...s.returns] }, "Return requested");
}
export function decideReturn(id: string, approve: boolean) {
  const s = read();
  const request = s.returns.find((r) => r.id === id)!;
  update({ ...moved(s, request.orderId, approve ? "RETURNED" : "DELIVERED"), returns: s.returns.map((r) => (r === request ? { ...r, status: approve ? "APPROVED" : "REJECTED" } : r)) }, approve ? "Return approved and stock added back" : "Return rejected");
}

/* Customer records */
export const saveName = (name: string) => update({ name }, "Your name is saved");
export function saveAddress(address: Address) {
  const { addresses } = read();
  const id = address.id || `adr-${Date.now()}`;
  update({ addresses: addresses.some((a) => a.id === id) ? addresses.map((a) => (a.id === id ? address : a)) : [...addresses, { ...address, id }] }, "Address saved");
  return id;
}
export const deleteAddress = (id: string) => update({ addresses: read().addresses.filter((a) => a.id !== id) }, "Address deleted");

/** Verified buyers only: the product is in one of their delivered orders (prd.md, section 4.4) */
export const canReview = (s: Pick<Data, "orders">, email: string, productId: string) => s.orders.some((o) => o.email === email && o.deliveredAt && o.items.some((i) => i.productId === productId));
export function saveReview(review: Omit<Review, "id" | "createdAt" | "hidden">) {
  const { reviews } = read();
  const mine = reviews.find((r) => r.email === review.email && r.productId === review.productId);
  update({ reviews: mine ? reviews.map((r) => (r === mine ? { ...r, ...review } : r)) : [{ ...review, id: `rv-${Date.now()}`, createdAt: now(), hidden: false }, ...reviews] }, mine ? "Your review is updated" : "Thank you, your review is live");
}
export function ratingOf(reviews: Review[], productId: string) {
  const shown = reviews.filter((r) => r.productId === productId && !r.hidden);
  return { count: shown.length, average: shown.length ? shown.reduce((a, r) => a + r.rating, 0) / shown.length : 0 };
}
export const addEnquiry = (e: Omit<Enquiry, "id" | "createdAt" | "done">) => update({ enquiries: [{ ...e, id: `EN-${nextNumber(read().enquiries.map((x) => x.id))}`, createdAt: now(), done: false }, ...read().enquiries] });

/* Admin records */
export function saveProduct(product: Product, isNew: boolean) {
  const { products } = read();
  update({ products: isNew ? [product, ...products] : products.map((p) => (p.id === product.id ? product : p)) }, `${product.name} saved`);
}

/* Stock: numbers are typed into a draft first, and reach the shop when it is saved */
export const pieces = (s: Pick<State, "draft">, p: Product, key: string) => s.draft[p.id]?.[key] ?? p.stock[key] ?? 0;
/** The sizes with a new number that is not saved yet, of one product or of all */
export const unsaved = ({ products, draft }: Pick<State, "products" | "draft">, id?: string) => products.filter((p) => draft[p.id] && (!id || p.id === id)).flatMap((p) => Object.entries(draft[p.id]).filter(([key, n]) => key in p.stock && p.stock[key] !== n).map(([key, n]) => ({ id: p.id, key, n })));
const warn = (e: BeforeUnloadEvent) => e.preventDefault();
function setDraft(draft: StockDraft) {
  state = { ...read(), draft };
  // The browser asks before it closes or reloads the page while something is unsaved
  if (unsaved(state).length) window.addEventListener("beforeunload", warn); else window.removeEventListener("beforeunload", warn);
  tell();
}
export const draftStock = (id: string, counts: Record<string, number>) => setDraft({ ...read().draft, [id]: { ...read().draft[id], ...counts } });
export const discardStock = (id?: string) => setDraft(id ? { ...read().draft, [id]: {} } : {});
/** Writes only the sizes that were changed, so pieces sold in the meantime in other sizes stay right */
export function saveStock(id?: string) {
  const s = read();
  const list = unsaved(s, id);
  const name = s.products.find((p) => p.id === id)?.name;
  update({ products: s.products.map((p) => { const mine = list.filter((x) => x.id === p.id); return mine.length ? { ...p, stock: { ...p.stock, ...Object.fromEntries(mine.map((x) => [x.key, x.n])) } } : p; }) }, `${name ?? "Stock"} saved: ${list.length} ${list.length === 1 ? "size" : "sizes"} updated`);
  discardStock(id);
}

export function saveCollection(c: Collection, isNew: boolean) {
  const { collections } = read();
  update({ collections: isNew ? [...collections, c] : collections.map((x) => (x.slug === c.slug ? c : x)) }, `${c.name} saved`);
}
export const setReviewHidden = (id: string, hidden: boolean) => update({ reviews: read().reviews.map((r) => (r.id === id ? { ...r, hidden } : r)) }, hidden ? "Review hidden" : "Review is showing again");
export function saveCoupon(c: Coupon, isNew: boolean) {
  const { coupons } = read();
  update({ coupons: isNew ? [c, ...coupons] : coupons.map((x) => (x.code === c.code ? c : x)) }, `${c.code} saved`);
}
export const setEnquiryDone = (id: string, done: boolean) => update({ enquiries: read().enquiries.map((e) => (e.id === id ? { ...e, done } : e)) });

export { SAMPLE_EMAIL };
export { dateKey, day, dayTime, shortDay } from "./date";
