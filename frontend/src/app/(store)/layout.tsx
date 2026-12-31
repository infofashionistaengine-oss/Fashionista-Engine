import { BottomNav } from "@/components/BottomNav";
import { Footer } from "@/components/Footer";
import { Sidebar } from "@/components/Sidebar";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Sidebar />
      <div className="lg:pl-[136px]">
        <main id="main" className="min-h-[70svh]">{children}</main>
        <Footer />
      </div>
      <BottomNav />
    </>
  );
}
