"use client";
import { X } from "lucide-react";
import { useId, useRef } from "react";

/** A small window over the page. Whoever holds `box` opens it. */
export function Box({ box, title, wide, onClose, children }: { box: React.RefObject<HTMLDialogElement | null>; title: string; wide?: boolean; onClose?: () => void; children: React.ReactNode }) {
  const id = useId();
  const close = () => box.current?.close();
  return (
    <dialog ref={box} aria-labelledby={id} onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) close(); }} className={`panel max-h-[92dvh] w-[calc(100vw-2rem)] overflow-y-auto shadow-lift ${wide ? "max-w-2xl" : "max-w-md"}`}>
      <div className="p-5 text-left font-sans text-base font-normal normal-case tracking-normal text-fg md:p-6">
        <div className="mb-3 flex items-start justify-between gap-4"><h2 id={id} className="tall pt-2 text-2xl font-medium">{title}</h2><button type="button" aria-label="Close" onClick={close} className="icon-btn -mr-2"><X /></button></div>
        {children}
      </div>
    </dialog>
  );
}

/** A button that opens a small window. `children` gets `close` to call when it is done. */
export function Popup({ button, buttonClass = "btn-line btn-small", label, title, disabled, wide, children }: { button: React.ReactNode; buttonClass?: string; /** for a button that is only an icon */ label?: string; title: string; disabled?: boolean; wide?: boolean; children: (close: () => void) => React.ReactNode }) {
  const box = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" aria-label={label} disabled={disabled} onClick={() => box.current?.showModal()} className={buttonClass}>{button}</button>
      <Box box={box} title={title} wide={wide}>{children(() => box.current?.close())}</Box>
    </>
  );
}

export const Sure = ({ text, yes, no = "Go back", onYes, close }: { text: string; yes: string; no?: string; onYes: () => void; close: () => void }) => <><p className="text-dim">{text}</p><div className="mt-6 flex flex-wrap gap-3"><button type="button" onClick={() => { close(); onYes(); }} className="btn">{yes}</button><button type="button" onClick={close} className="btn-line">{no}</button></div></>;

/** Asks before doing something that is hard to undo */
export function Confirm({ text, yes, no, onYes, ...popup }: Omit<React.ComponentProps<typeof Popup>, "children" | "wide"> & { text: string; yes: string; no?: string; onYes: () => void }) {
  return <Popup {...popup}>{(close) => <Sure text={text} yes={yes} no={no} onYes={onYes} close={close} />}</Popup>;
}
