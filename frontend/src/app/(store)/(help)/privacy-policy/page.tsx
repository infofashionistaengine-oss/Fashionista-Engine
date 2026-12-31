import type { Metadata } from "next";
import Link from "next/link";
import { Article } from "@/components/pages/Article";
import { contact } from "@/data/site";

export const metadata: Metadata = { title: "Privacy policy", description: "What we collect, why, and how to have it deleted." };

export default function Privacy() {
  return (
    <Article title="Privacy policy" intro="We collect what we need to sell you a T-shirt and get it to you. We do not sell your details." draft>
      <h2>What we collect</h2>
      <ul><li><b>Account:</b> your email, and your name if you add it.</li><li><b>Orders:</b> delivery name, address and phone number, what you bought and how you paid. Card and UPI details go straight to the payment company. We never see or store them.</li><li><b>Custom designs:</b> the text and artwork you upload.</li><li><b>Messages and reviews</b> you write to us or post on the site.</li><li><b>Technical records:</b> IP address, browser type and error reports, used to keep the site working and to stop abuse.</li></ul>
      <h2>Why we use it</h2>
      <p>To sign you in, take and deliver orders, handle returns, answer you, prevent fraud and keep the records the law asks for. We send offers only if you signed up for them, and every such email has a way to stop them.</p>
      <h2>Who else handles it</h2>
      <ul><li>Razorpay, for payments</li><li>Brevo, for sign-in codes and order emails</li><li>Cloudinary, for pictures</li><li>Cloudflare, to check that a visitor is not a bot</li><li>Sentry, for error reports without codes or passwords</li><li>Our delivery partners and our hosting provider</li></ul>
      <p>Some of them may keep data outside India. They may use it only for the work they do for us.</p>
      <h2>Cookies and browser storage</h2>
      <p>One cookie keeps you signed in for up to 7 days. Your bag and wishlist are kept in your browser. We do not use advertising cookies.</p>
      <h2>How long we keep it</h2>
      <p>Account details stay until you ask us to delete them. Order records stay as long as tax law needs them. Sign-in codes are gone after 5 minutes.</p>
      <h2>Your choices</h2>
      <p>You can ask to see, correct or delete your details, or take back a permission you gave. Write to <a href={`mailto:${contact.email}`} className="link">{contact.email}</a>. If you are not happy with our answer, contact our grievance officer, named on the <Link href="/contact" className="link">contact page</Link>. You can also complain to the Data Protection Board of India.</p>
      <h2>Children</h2>
      <p>The shop is for people aged 18 or over. A parent or guardian can order for a child.</p>
      <h2>Changes</h2>
      <p>If we change something important here, we will say so on this page and by email before it takes effect.</p>
    </Article>
  );
}
