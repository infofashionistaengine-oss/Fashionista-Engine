import type { Metadata } from "next";
import Link from "next/link";
import { Article } from "@/components/pages/Article";
import { money } from "@/data/catalog";
import { rules } from "@/data/site";

export const metadata: Metadata = { title: "Shipping and delivery", description: "Delivery charges, times and tracking." };

export default function Shipping() {
  return (
    <Article title="Shipping" intro="We deliver across India." draft>
      <h2>Charges</h2>
      <p>Delivery is free on orders from {money(rules.freeShippingFrom)}, counted after any coupon. Below that we charge {money(rules.shippingFee)} per order. You see the full amount before you pay.</p>
      <h2>Time</h2>
      <ul><li>Tees in stock are packed in 1 to 2 working days.</li><li>Custom tees are made after you order and take 3 to 5 working days.</li><li>After that the parcel usually needs 3 to 7 days, and longer in remote places.</li></ul>
      <h2>Tracking</h2>
      <p>You can see each step in your account, or with your order number on the <Link href="/track-order" className="link">tracking page</Link>.</p>
      <h2>Cash on delivery</h2>
      <p>You can pay the delivery partner in cash. We allow {rules.codLimit} undelivered cash orders per customer at a time.</p>
      <h2>If a parcel does not arrive</h2>
      <p>If nobody is at home, the delivery partner tries again. If the parcel comes back to us, we contact you before doing anything else. If tracking has not moved for 5 days, <Link href="/contact" className="link">tell us</Link> and we will chase it.</p>
      <h2>Wrong address</h2>
      <p>Write to us before the order is shipped and we will change it. After that the address can’t be changed.</p>
    </Article>
  );
}
