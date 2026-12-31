import type { Metadata } from "next";
import { OrderPage } from "@/components/account/Orders";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Order ${(await params).id.slice(0, 20)}` };
}

export default async function Page({ params }: Props) {
  return <OrderPage id={(await params).id} />;
}
