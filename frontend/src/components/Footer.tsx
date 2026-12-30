import { ChevronDown, Mail, MessageCircle, Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { contact, social } from "@/data/site";
import { Newsletter } from "./Newsletter";

const ICONS: Record<(typeof social)[number]["name"], React.ReactNode> = {
  Instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.2" cy="6.8" r=".6" fill="currentColor" /></>,
  X: <path d="M4 4l16 16M20 4L4 20" />,
  Facebook: <path d="M14 21v-8h3l.6-3.6H14V7.2c0-1.1.5-1.9 2-1.9h1.8V2.2C17.400 2.100 16.400 2 15.400 2 12.400 2 10.400 3.800 10.400 6.900v2.500H7.200V13h3.200v8" />,
  YouTube: <><rect x="2" y="5" width="20" height="14" rx="4" /><path d="M10 9.200l5 2.800-5 2.800z" fill="currentColor" /></>,
};

const helpLinks = ["Size guide", "Print types", "Artwork tips", "Track order", "Returns", "Bulk orders"];

export function Footer() {
  const panel = "bg-white p-6 shadow-card";
  return (
    <footer id="contact" className="mt-8 border-t-4 border-gold bg-mist">
      <div className="wrap grid grid-cols-1 gap-6 py-8 lg:grid-cols-[1fr_1fr_1.25fr] lg:gap-10">
        <div className={`${panel} grid content-center`}>
          <h2 className="mb-3 text-center font-bold">Help with your design</h2>
          <ul className="grid grid-cols-2 gap-x-4">
            {helpLinks.map((l) => <li key={l}><Link href={`/${l.toLowerCase().replace(/ /g, "-")}`} className="block py-2.5 text-sm hover:underline hover:decoration-gold hover:decoration-2 hover:underline-offset-4">{l}</Link></li>)}
          </ul>
        </div>
        <div className={`${panel} grid content-center`}>
          <h2 className="mb-4 text-center font-bold">Stay in touch</h2>
          <ul className="flex justify-around">
            {social.map((s) => (
              <li key={s.name}>
                <a href={s.href} className="group grid min-w-14 justify-items-center gap-2 text-xs font-semibold">
                  <span className="slant grid size-11 place-items-center [--slant-bg:var(--color-ink)] text-white group-hover:text-ink group-hover:[--slant-bg:var(--color-gold)]">
                    <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">{ICONS[s.name]}</svg>
                  </span>
                  {s.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className={panel}>
          <h2 className="mb-3 text-center font-bold">Talk to us</h2>
          <ul className="grid gap-2.5 text-sm">
            <ContactRow icon={<Phone className="size-4" />} label="Call"><a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="font-semibold hover:underline">{contact.phone}</a> <span className="text-steel">{contact.phoneHours}</span></ContactRow>
            <ContactRow icon={<Mail className="size-4" />} label="Email"><a href={`mailto:${contact.email}`} className="font-semibold hover:underline">{contact.email}</a></ContactRow>
            <ContactRow icon={<MessageCircle className="size-4" />} label="Design"><Link href="/#studio" className="font-semibold hover:underline">Try it in the studio first</Link></ContactRow>
          </ul>
          <Newsletter />
        </div>
      </div>
      <div className="bg-ink pb-24 text-white md:pb-0">
        <div className="wrap grid gap-8 py-9 lg:grid-cols-[300px_1fr]">
          <Image src="/brand/logo-light.png" alt="Fashionista Engine, customized T-shirts" width={1376} height={438} sizes="260px" className="h-auto w-[260px]" />
          <div>
            <p className="max-w-[70ch] text-white/85">We print customized T-shirts for people who have something to say. Pick a tee, add your words or artwork, and we make it one at a time.</p>
            <details className="group mt-3">
              <summary className="inline-flex min-h-11 list-none items-center gap-2 font-semibold">More about our tees<ChevronDown className="size-4 transition-transform group-open:rotate-180" /></summary>
              <div className="grid max-w-[75ch] gap-3 pb-2 text-sm leading-relaxed text-white/80">
                <p><b className="text-white">Fits:</b> regular, oversized and polo, in adult and kids’ sizes.</p>
                <p><b className="text-white">Prints:</b> choose from our Desi Swag, Pahadi, Gully Club, Code &amp; Coffee and Little Engines collections, or add your own text.</p>
                <p><b className="text-white">Teams:</b> names and numbers on the back for college fests, offices, clubs and family functions.</p>
              </div>
            </details>
          </div>
        </div>
        <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-1 border-t border-white/20 py-3 text-sm">
          <Link href="/privacy-policy" className="py-2 hover:text-gold">Privacy policy</Link>
          <p>© {new Date().getFullYear()} Fashionista Engine. All rights reserved.</p>
          <Link href="/terms" className="py-2 hover:text-gold">Terms and conditions</Link>
        </div>
      </div>
    </footer>
  );
}

function ContactRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-4 sm:gap-5">
      <span className="slant ml-1 inline-flex h-9 w-24 shrink-0 items-center gap-2 px-3.5 sm:w-28 sm:px-4 text-xs font-bold">{icon}{label}</span>
      <span className="min-w-0 break-words">{children}</span>
    </li>
  );
}
