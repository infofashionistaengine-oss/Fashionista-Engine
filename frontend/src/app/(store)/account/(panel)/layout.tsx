import type { Metadata } from "next";
import { AccountNav } from "@/components/account/AccountNav";
import { Gate } from "@/components/panel/Gate";

export const metadata: Metadata = { robots: { index: false } };

export default function AccountLayout({ children }: LayoutProps<"/account">) {
  return (
    <Gate>
      <div className="wrap grid gap-8 py-8 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-10 lg:py-12">
        <AccountNav />
        <div className="min-w-0">{children}</div>
      </div>
    </Gate>
  );
}
