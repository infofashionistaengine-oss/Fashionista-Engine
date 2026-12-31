"use client";
import { ChevronDown, RotateCcw, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { money } from "@/data/catalog";
import type { Order, OrderStatus } from "@/data/seed";
import { rules } from "@/data/site";
import { movesFor, PATH, setOrderStatus, type Move } from "@/lib/shop";
import { Box, Sure } from "../ui/Confirm";
import { Pill, STATUS_TEXT, StatusPill } from "../ui/bits";

const nameOf = (s: OrderStatus) => STATUS_TEXT[s][0];
const go = (o: Order, to: OrderStatus) => setOrderStatus(o.id, to, `${o.id} is now: ${nameOf(to).toLowerCase()}`);

/** What to say before a move that touches stock, money or the return window. Other moves can simply be moved back. */
function question(o: Order, { to, kind }: Move): { title: string; text: string; yes: string } | undefined {
  const paid = o.paymentMethod === "ONLINE" && o.history.some((h) => h.status === "CONFIRMED"); // an online order is confirmed only by its payment
  if (to === "CANCELLED") return { title: `Cancel ${o.id}?`, text: `The tees go back into stock${paid ? ` and ${money(o.total)} has to be refunded to the customer` : ""}.`, yes: "Cancel order" };
  if (to === "REFUNDED") return { title: `Refund ${money(o.total)}?`, text: "In this preview only the status changes. No money moves until Razorpay is connected. A refund can’t be moved back.", yes: "Mark as refunded" };
  if (o.status === "CANCELLED") return { title: `Open ${o.id} again?`, text: `The tees are taken out of stock again. Do this only if the customer still wants them${paid ? " and the money was not sent back" : ""}.`, yes: "Open again" };
  if (o.status === "RETURNED") return { title: "Take back the approval?", text: "The tees are taken out of stock again and the return waits for your check.", yes: "Take it back" };
  if (o.status === "DELIVERED" && kind === "back") return { title: `Move ${o.id} back to ${nameOf(to).toLowerCase()}?`, text: `The delivery date is removed. The ${rules.returnDays} days for a return start again when you mark it as delivered.`, yes: "Move back" };
}

/** Opens a question when the move needs one, and makes the move at once when it does not */
function useMove(o: Order) {
  const box = useRef<HTMLDialogElement>(null);
  const [asked, setAsked] = useState<Move>();
  useEffect(() => { if (asked) box.current?.showModal(); }, [asked]);
  const ask = asked && question(o, asked);
  return {
    move: (m: Move) => { if (question(o, m)) setAsked(m); else go(o, m.to); },
    dialog: <Box box={box} title={ask?.title ?? ""} onClose={() => setAsked(undefined)}>{ask && <Sure text={ask.text} yes={ask.yes} close={() => box.current?.close()} onYes={() => go(o, asked.to)} />}</Box>,
  };
}

const VERB: Partial<Record<OrderStatus, string>> = { PACKED: "Mark as packed", SHIPPED: "Mark as shipped", DELIVERED: "Mark as delivered", REFUNDED: "Mark as refunded" };

/** One button for the usual next step */
export function NextStep({ order: o }: { order: Order }) {
  const { move, dialog } = useMove(o);
  const next = movesFor(o).find((m) => m.kind === "next");
  return <>{next && <button type="button" onClick={() => move(next)} className="btn btn-small"><span key={next.to} className="animate-fade">{VERB[next.to]}</span></button>}{dialog}</>;
}

/** The status as a button. It opens a list of every step the order can move to, forward and back. */
export function StatusMenu({ order: o, big }: { order: Order; big?: boolean }) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const { move, dialog } = useMove(o);
  const changes = o.changes?.length ?? 0;
  const [seen] = useState(changes); // the label moves only when the status changes while you watch
  const moves = movesFor(o);
  const label = <span key={changes} className={`inline-block ${changes === seen ? "" : "animate-stamp"}`}><Pill tone={STATUS_TEXT[o.status][1]} className={big ? "px-3 py-1.5 text-lg" : undefined}>{nameOf(o.status)}{moves.length > 0 && <ChevronDown aria-hidden className="-mt-0.5 ml-1.5 inline size-4 transition-transform duration-200" />}</Pill></span>;
  // Also when there is nothing to choose the dialog stays, so it can finish closing
  if (!moves.length) return <>{big ? label : <StatusPill status={o.status} />}{dialog}</>;

  const onPath = PATH.includes(o.status);
  const items: { to: OrderStatus; move?: Move; text: string; note: string }[] = (onPath ? PATH : moves.map((m) => m.to)).map((to) => {
    const m = moves.find((x) => x.to === to);
    return { to, move: m, text: nameOf(to), note: !m ? "Now" : m.kind === "back" ? (o.status === "CANCELLED" ? "Open again" : "Move back") : m.kind === "next" ? "Move on" : "" };
  });
  const cancel = moves.find((m) => m.to === "CANCELLED");
  const height = items.length * 46 + (cancel && onPath ? 63 : 0) + 18;

  function place() {
    const b = button.current!.getBoundingClientRect();
    const up = b.bottom + height + 12 > innerHeight && b.top > height + 12;
    Object.assign(menu.current!.style, { inset: "auto", left: `${Math.max(8, Math.min(b.left, innerWidth - 264))}px`, top: `${up ? b.top - height - 4 : b.bottom + 4}px` });
  }
  const close = () => menu.current?.hidePopover();
  const options = () => [...menu.current!.querySelectorAll<HTMLElement>("button:not([aria-disabled=true])")];
  function onKey(e: React.KeyboardEvent) {
    if (e.key === "Tab") return close();
    const all = options();
    const at = all.indexOf(document.activeElement as HTMLElement);
    const to = { ArrowDown: (at + 1) % all.length, ArrowUp: (at - 1 + all.length) % all.length, Home: 0, End: all.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    all[to].focus();
  }
  const item = "flex min-h-[46px] w-full items-center gap-3 px-4 text-left transition-colors";

  return (
    <>
      <button ref={button} type="button" popoverTarget={id} aria-haspopup="menu" aria-label={`${nameOf(o.status)}. Change the status of ${o.id}`} className="group inline-flex min-h-11 items-center transition active:scale-95 [&:has(+:popover-open)_svg]:rotate-180">{label}</button>
      <div ref={menu} id={id} popover="auto" role="menu" aria-label={`Status of ${o.id}`} onKeyDown={onKey}
        onBeforeToggle={(e) => { if (e.newState === "open") place(); }}
        onToggle={(e) => { if (e.newState === "open") { options()[0]?.focus({ preventScroll: true }); addEventListener("scroll", close, { capture: true, once: true, passive: true }); } else removeEventListener("scroll", close, { capture: true }); }}
        className="menu w-64 rounded-[4px] border border-edge bg-panel-2 py-2 font-sans text-base font-normal normal-case tracking-normal text-fg shadow-lift">
        {items.map((x, i) => {
          const done = onPath && i <= PATH.indexOf(o.status);
          return (
            <button key={x.to} type="button" role="menuitem" tabIndex={-1} aria-disabled={!x.move} aria-current={x.move ? undefined : "step"} onClick={() => { if (x.move) { close(); move(x.move); } }} className={`${item} relative ${x.move ? "hover:bg-red/25 focus-visible:bg-red/25" : "cursor-default bg-red/15"}`}>
              {onPath ? <><span aria-hidden className={`size-3 shrink-0 rounded-full border-2 ${done ? "border-red bg-red" : "border-edge"}`} />{i < items.length - 1 && <span aria-hidden className={`absolute left-[21px] top-[31px] h-[30px] w-0.5 ${i < PATH.indexOf(o.status) ? "bg-red" : "bg-line"}`} />}</>
                : x.move?.kind === "end" ? <X aria-hidden className="size-4 text-flame" /> : x.move?.kind === "back" ? <RotateCcw aria-hidden className="size-4 text-dim" /> : <ChevronDown aria-hidden className="size-4 -rotate-90 text-dim" />}
              <span className="flex-1 whitespace-nowrap">{x.move?.kind === "end" ? "Cancel order" : x.text}</span>{x.note && <span className="whitespace-nowrap text-sm text-dim">{x.note}</span>}
            </button>
          );
        })}
        {cancel && onPath && <div className="mt-2 border-t border-line pt-2"><button type="button" role="menuitem" tabIndex={-1} onClick={() => { close(); move(cancel); }} className={`${item} text-flame hover:bg-red/25 focus-visible:bg-red/25`}><X aria-hidden className="size-4" />Cancel order</button></div>}
      </div>
      {dialog}
    </>
  );
}
