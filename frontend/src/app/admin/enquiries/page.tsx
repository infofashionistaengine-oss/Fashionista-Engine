import type { Metadata } from "next";
import { Enquiries } from "@/components/admin/Records";

export const metadata: Metadata = { title: "Enquiries" };

export default function Page() {
  return <Enquiries />;
}
