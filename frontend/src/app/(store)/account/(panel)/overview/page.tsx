import type { Metadata } from "next";
import { Overview } from "@/components/account/Overview";

export const metadata: Metadata = { title: "My account" };

export default function Page() {
  return <Overview />;
}
