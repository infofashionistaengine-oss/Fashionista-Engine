import type { Metadata } from "next";
import { ProductForm } from "@/components/admin/Products";

export const metadata: Metadata = { title: "New product" };

export default function Page() {
  return <ProductForm />;
}
