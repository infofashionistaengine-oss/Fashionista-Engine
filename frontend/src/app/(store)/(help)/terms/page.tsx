import type { Metadata } from "next";
import Link from "next/link";
import { Article } from "@/components/pages/Article";
import { contact } from "@/data/site";

export const metadata: Metadata = { title: "Terms and conditions", description: "The rules for using the site and buying from us." };

export default function Terms() {
  return (
    <Article title="Terms" intro="By using this site or placing an order you agree to these terms." draft>
      <h2>Who we are</h2>
      <p>Fashionista Engine, {contact.address}. You can reach us at <a href={`mailto:${contact.email}`} className="link">{contact.email}</a>.</p>
      <h2>Your account</h2>
      <p>You sign in with a code sent to your email. Never share that code, not even with someone who says they work for us. You must be 18 or older to place an order.</p>
      <h2>Prices and orders</h2>
      <p>Prices are in Indian rupees and include all taxes. Delivery is shown before you pay. An order is accepted when we confirm it by email. If a price is clearly wrong or a tee has sold out, we may cancel the order and refund you in full.</p>
      <h2>Payment</h2>
      <p>Online orders that are not paid within 15 minutes are closed and the tees go back on sale. We may limit cash on delivery, for example after several refused parcels.</p>
      <h2>Your artwork</h2>
      <p>Your design stays yours. You allow us to print it on your order and to keep the file so we can help with that order. You confirm that you made it or may use it. We can refuse designs that copy someone else’s work, are hateful or break the law. If someone makes a claim against us because of your design, you are responsible for it.</p>
      <h2>Reviews</h2>
      <p>Only buyers can review. Be honest and polite. We may hide reviews that are abusive or not about the tee.</p>
      <h2>Delivery, returns and privacy</h2>
      <p>See <Link href="/shipping" className="link">Shipping</Link>, <Link href="/returns" className="link">Returns</Link> and the <Link href="/privacy-policy" className="link">Privacy policy</Link>. They are part of these terms.</p>
      <h2>Our content</h2>
      <p>The name, logo, prints, photos and text on this site belong to Fashionista Engine or are used with permission. Please do not copy them for business use.</p>
      <h2>If something goes wrong</h2>
      <p>Tell us first and we will try to fix it. Nothing here takes away rights you have under Indian consumer law. These terms follow the laws of India.</p>
    </Article>
  );
}
