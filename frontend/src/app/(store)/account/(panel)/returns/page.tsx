import type { Metadata } from "next";
import { Returns } from "@/components/account/Orders";

export const metadata: Metadata = { title: "My returns" };

export default function Page() {
  return <Returns />;
}
