import Image from "next/image";
import Link from "next/link";
import { footerMenu, social } from "@/data/site";
import { Newsletter } from "./Newsletter";

const ICONS: Record<(typeof social)[number]["name"], React.ReactNode> = {
  Instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.2" cy="6.800" r=".7" fill="currentColor" /></>,
  YouTube: <><rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor" /><path d="M10 9l5.200 3-5.200 3z" fill="#000" stroke="#000" /></>,
  Pinterest: <><circle cx="12" cy="12" r="9.500" /><path d="M9.500 20.500l2.500-10M9 13.200c-1.800-3.400.4-6 3.300-6 2.700 0 4.300 1.900 3.800 4.400-.5 2.700-2.700 4-4.700 2.800" /></>,
  LinkedIn: <><path d="M5 10v9M5 5.500v.1M10 19v-9M10 14c0-5 8.500-5.500 8.500 0v5" strokeWidth="2.800" /></>,
};

export function Footer() {
  return (
    <div className="no-print">
      <Newsletter />
      <footer className="bg-black pb-20 lg:pb-0">
        <div className="wrap grid grid-cols-2 gap-x-5 gap-y-8 py-10 lg:grid-cols-[1.5fr_repeat(4,1fr)_auto] lg:gap-8">
          <Link href="/" className="col-span-2 h-fit w-fit lg:col-span-1"><Image src="/brand/fe-logo-light.png" alt="Fashionista Engine home" width={1288} height={402} sizes="230px" className="h-auto w-[220px]" /></Link>
          {footerMenu.map((g) => (
            <nav key={g.title} aria-label={g.title}>
              <h2 className="label mb-2 text-[17px]">{g.title}</h2>
              <ul>{g.links.map(([label, href]) => <li key={href}><Link href={href} className="flex min-h-11 items-center text-[15px] text-dim transition duration-200 hover:translate-x-1 hover:text-fg lg:min-h-9">{label}</Link></li>)}</ul>
            </nav>
          ))}
          <div>
            <h2 className="label mb-2 text-[17px]">Follow us</h2>
            <ul className="-ml-2.5 flex">
              {social.map((s) => (
                <li key={s.name}><a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`${s.name} (opens in a new tab)`} className="icon-btn"><svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.700" strokeLinecap="round" strokeLinejoin="round">{ICONS[s.name]}</svg></a></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="wrap"><div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1 border-t border-line py-4 text-[15px]">
          <p>© 2026 Fashionista Engine. All rights reserved.</p>
          <p className="flex items-center gap-4"><Link href="/privacy-policy" className="flex min-h-11 items-center hover:text-flame">Privacy Policy</Link><span aria-hidden className="text-dim">|</span><Link href="/terms" className="flex min-h-11 items-center hover:text-flame">Terms &amp; Conditions</Link></p>
        </div></div>
      </footer>
    </div>
  );
}
