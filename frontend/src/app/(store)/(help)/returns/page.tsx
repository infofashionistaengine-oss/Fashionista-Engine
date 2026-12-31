import type { Metadata } from "next";
import Link from "next/link";
import { Article } from "@/components/pages/Article";
import { rules } from "@/data/site";

export const metadata: Metadata = { title: "Returns and refunds", description: "How to return a tee, and when the money comes back." };

export default function Returns() {
  return (
    <Article title="Returns" intro={`Ask within ${rules.returnDays} days of delivery and send the tee back unworn.`} draft>
      <h2>What can come back</h2>
      <ul><li>Tees that are unworn and unwashed, with their tags on.</li><li>Any tee that arrives damaged, misprinted or in the wrong size or colour, custom ones too.</li></ul>
      <h2>What can’t</h2>
      <ul><li>Custom tees you changed your mind about. They are made only for you.</li><li>Tees that have been worn, washed or altered.</li></ul>
      <h2>How to return</h2>
      <ol><li>Open the order in <Link href="/account/orders" className="link">your account</Link> and choose Request a return.</li><li>Tell us the reason. For damage or a wrong tee, keep a photo ready.</li><li>We check the request and arrange a pickup.</li><li>When the parcel reaches us and passes the check, we start the refund.</li></ol>
      <h2>Refunds</h2>
      <p>Money goes back the way you paid, usually 5 to 7 working days after we approve the return. For cash orders we ask for a bank account or UPI ID on a secure page. We never ask for a PIN, a password or an OTP.</p>
      <h2>Exchanges</h2>
      <p>To change a size, return the tee and place a new order for the right one.</p>
      <h2>Cancelling</h2>
      <p>You can cancel an order yourself until it is shipped. If you have paid, the full amount goes back to you.</p>
    </Article>
  );
}
