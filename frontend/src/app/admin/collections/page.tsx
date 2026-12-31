import type { Metadata } from "next";
import { Collections } from "@/components/admin/Records";

export const metadata: Metadata = { title: "Collections" };

export default function Page() {
  return <Collections />;
}
