"use client";
import Link from "next/link";
import { useState } from "react";
import type { ReturnRequest } from "@/data/seed";
import { decideReturn, shortDay, useShop } from "@/lib/shop";
import { ReturnPill } from "../account/Orders";
import { Confirm } from "../ui/Confirm";
import { Head, TableBox, Tabs } from "./kit";
import { NextStep } from "./StatusMenu";

export const ReturnActions = ({ request: r }: { request: ReturnRequest }) => (
  <div className="flex flex-wrap gap-3">
    <Confirm button="Approve" buttonClass="btn btn-small" title={`Approve ${r.id}?`} text="The tees are added back to stock and the order waits for its refund. Do this after the pickup is checked." yes="Approve return" onYes={() => decideReturn(r.id, true)} />
    <Confirm button="Reject" title={`Reject ${r.id}?`} text="The order goes back to delivered and the customer sees that the return was not accepted." yes="Reject return" onYes={() => decideReturn(r.id, false)} />
  </div>
);

export function Returns() {
  const { returns, orders } = useShop();
  const [status, setStatus] = useState<ReturnRequest["status"] | "ALL">("ALL");
  const list = returns.filter((r) => status === "ALL" || r.status === status);
  return (
    <>
      <Head title="Returns" />
      <div className="mb-5"><Tabs label="Status" value={status} onChange={setStatus} options={[["ALL", "All", returns.length], ["REQUESTED", "To check"], ["APPROVED", "To refund"], ["REFUNDED", "Refunded"], ["REJECTED", "Rejected"]]} /></div>
      <TableBox label="Returns" head={["Return", "Order", "Reason", "Asked", "Status", "Action"]} empty="No returns here.">
        {list.map((r) => { const o = orders.find((x) => x.id === r.orderId); return <tr key={r.id}><td className="font-medium">{r.id}</td><td><Link href={`/admin/orders/${r.orderId}`} className="link whitespace-nowrap">{r.orderId}</Link><span className="block text-dim">{o?.customer}</span></td><td className="min-w-52">{r.reason}{r.note && <span className="block text-dim">{r.note}</span>}</td><td className="whitespace-nowrap">{shortDay(r.createdAt)}</td><td><ReturnPill status={r.status} /></td><td>{r.status === "REQUESTED" ? <ReturnActions request={r} /> : r.status === "APPROVED" && o ? <NextStep order={o} /> : <span className="text-dim">Done</span>}</td></tr>; })}
      </TableBox>
    </>
  );
}
