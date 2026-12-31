import { HelpNav } from "@/components/pages/HelpNav";

export default function HelpLayout({ children }: { children: React.ReactNode }) {
  return <div className="wrap grid gap-8 py-10 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-12 lg:py-14"><HelpNav /><div className="min-w-0">{children}</div></div>;
}
