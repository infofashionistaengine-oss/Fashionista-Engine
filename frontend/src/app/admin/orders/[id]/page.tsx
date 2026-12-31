import type { Metadata } from "next";
import { OrderDetail } from "@/components/admin/Orders";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Order ${(await params).id.slice(0, 20)}` };
}

export default async function Page({ params }: Props) {
  return <OrderDetail id={(await params).id} />;
}
