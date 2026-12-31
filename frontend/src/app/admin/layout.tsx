import type { Metadata } from "next";
import { Shell } from "@/components/admin/Shell";
import { Gate } from "@/components/panel/Gate";

export const metadata: Metadata = { title: { default: "Admin | Fashionista Engine", template: "%s | Admin" }, robots: { index: false, follow: false } };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <Gate admin><Shell>{children}</Shell></Gate>;
}
