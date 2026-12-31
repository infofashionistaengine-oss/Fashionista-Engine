import type { Metadata } from "next";
import { Addresses } from "@/components/account/Records";

export const metadata: Metadata = { title: "My addresses" };

export default function Page() {
  return <Addresses />;
}
