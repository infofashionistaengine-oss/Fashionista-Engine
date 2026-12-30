import type { Metadata, Viewport } from "next";
import { Anton, Figtree, Montserrat, Rozha_One, Shrikhand, Space_Mono } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { Toast } from "@/components/Toast";
import "./globals.css";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const montserrat = Montserrat({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-montserrat" });
// Lettering used only inside T-shirt prints
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton", preload: false });
const shrikhand = Shrikhand({ subsets: ["latin"], weight: "400", variable: "--font-shrikhand", preload: false });
const rozha = Rozha_One({ subsets: ["devanagari"], weight: "400", variable: "--font-rozha", preload: false });
const mono = Space_Mono({ subsets: ["latin"], weight: "700", variable: "--font-mono-print", preload: false });

export const metadata: Metadata = {
  title: "Fashionista Engine | Customized T-Shirts",
  description: "Pick a tee, add your own words or artwork, and wear it. Customized T-shirts for you, your crew and your team.",
};

export const viewport: Viewport = { themeColor: "#00142d" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const fonts = [figtree, montserrat, anton, shrikhand, rozha, mono].map((f) => f.variable).join(" ");
  return (
    <html lang="en-IN" className={fonts}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-gold focus:px-4 focus:py-3 focus:font-bold">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <BottomNav />
        <Toast />
      </body>
    </html>
  );
}
