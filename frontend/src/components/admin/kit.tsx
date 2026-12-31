"use client";
import { ArrowLeft, Download, Search } from "lucide-react";
import Link from "next/link";
import { useId } from "react";

export function Head({ title, back, children }: { title: string; back?: [href: string, text: string]; children?: React.ReactNode }) {
  return (
    <div className="mb-6">
      {back && <Link href={back[0]} className="mb-1 flex min-h-11 w-fit items-center gap-2 text-dim hover:text-fg"><ArrowLeft className="size-4" />{back[1]}</Link>}
      <div className="flex flex-wrap items-end justify-between gap-4"><h1 className="poster text-5xl md:text-6xl">{title}</h1><div className="flex flex-wrap gap-3">{children}</div></div>
    </div>
  );
}

/** A table that scrolls sideways inside its own box on small screens */
export function TableBox({ label, head, children, empty }: { label: string; head: (string | [text: string, className: string])[]; children: React.ReactNode[]; empty: string }) {
  if (!children.length) return <p className="panel px-5 py-12 text-center text-dim">{empty}</p>;
  return (
    <div role="region" aria-label={label} tabIndex={0} className="panel overflow-x-auto">
      <table className="table"><thead><tr>{head.map((h) => { const [text, className] = typeof h === "string" ? [h, ""] : h; return <th key={text} scope="col" className={className}>{text}</th>; })}</tr></thead><tbody>{children}</tbody></table>
    </div>
  );
}

export function SearchField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const id = useId();
  return <div className="relative w-full sm:w-72"><label htmlFor={id} className="sr-only">{label}</label><Search aria-hidden className="pointer-events-none absolute left-3 top-3.5 size-5 text-dim" /><input id={id} type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={label} className="field !pl-10" /></div>;
}

export function Tabs<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [value: T, text: string, count?: number][]; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="rail -mx-4 scroll-px-4 gap-2 px-4 md:mx-0 md:flex-wrap md:px-0">
      {options.map(([v, text, count]) => <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)} className={`label min-h-11 rounded-[4px] border px-3.5 transition duration-200 active:scale-95 ${v === value ? "border-red bg-red text-white" : "border-line hover:border-fg"}`}>{text}{count !== undefined && <span className={v === value ? "" : "text-dim"}> {count}</span>}</button>)}
    </div>
  );
}

export const Check = ({ children, ...input }: React.ComponentProps<"input">) => <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="check" {...input} />{children}</label>;

/** Opens in Excel. A leading quote stops a cell that starts like a formula from running. */
export function DownloadCsv({ name, rows }: { name: string; rows: () => (string | number)[][] }) {
  function save() {
    const cell = (v: string | number) => { const s = typeof v === "string" && /^[=+\-@\t\r]/.test(v) ? `'${v}` : String(v); return `"${s.replaceAll('"', '""')}"`; };
    const url = URL.createObjectURL(new Blob([`\uFEFF${rows().map((r) => r.map(cell).join(",")).join("\r\n")}`], { type: "text/csv;charset=utf-8" }));
    Object.assign(document.createElement("a"), { href: url, download: `${name}.csv` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <button type="button" onClick={save} className="btn-line btn-small"><Download />Download CSV</button>;
}
