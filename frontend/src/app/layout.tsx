import type { Metadata, Viewport } from "next";
import { Anton, Antonio, Barlow, Barlow_Condensed, Bodoni_Moda, League_Gothic, Montserrat, Rozha_One, Shrikhand, Space_Mono } from "next/font/google";
import { Toast } from "@/components/ui/Toast";
import "./globals.css";

const tall = Antonio({ subsets: ["latin"], variable: "--font-tall-face" });
const poster = League_Gothic({ subsets: ["latin"], axes: ["wdth"], variable: "--font-poster-face" });
const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-barlow" });
const condensed = Barlow_Condensed({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-barlow-condensed" });
const serif = Bodoni_Moda({ subsets: ["latin"], variable: "--font-serif-face" });
// Lettering used only inside T-shirt prints
const montserrat = Montserrat({ subsets: ["latin"], style: "italic", weight: "900", variable: "--font-montserrat", preload: false });
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton", preload: false });
const shrikhand = Shrikhand({ subsets: ["latin"], weight: "400", variable: "--font-shrikhand", preload: false });
const rozha = Rozha_One({ subsets: ["devanagari"], weight: "400", variable: "--font-rozha", preload: false });
const mono = Space_Mono({ subsets: ["latin"], weight: "700", variable: "--font-mono-print", preload: false });
const fonts = [tall, poster, barlow, condensed, serif, montserrat, anton, shrikhand, rozha, mono].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  title: { default: "Fashionista Engine | Custom T-Shirts and Streetwear", template: "%s | Fashionista Engine" },
  description: "Custom T-shirts, oversized fits and limited drops. Add your text, artwork or logo and we turn it into a premium tee.",
};
export const viewport: Viewport = { themeColor: "#060607" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={fonts}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-red focus:px-4 focus:py-3 focus:font-semibold focus:text-white">Skip to content</a>
        {children}
        <Toast />
      </body>
    </html>
  );
}
