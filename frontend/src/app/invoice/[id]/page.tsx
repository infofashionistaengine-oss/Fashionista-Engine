import type { Metadata } from "next";
import { Invoice } from "@/components/account/Invoice";
import { Gate } from "@/components/panel/Gate";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Invoice ${(await params).id.slice(0, 20)}`, robots: { index: false } };
}

export default async function Page({ params }: Props) {
  return <Gate><Invoice id={(await params).id} /></Gate>;
}
