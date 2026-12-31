import type { Metadata } from "next";
import { EnquiryForm } from "@/components/pages/EnquiryForm";
import { contact } from "@/data/site";

export const metadata: Metadata = { title: "Contact us", description: "Write to us, call us or find our grievance officer." };

export default function Contact() {
  const rows: [string, React.ReactNode][] = [
    ["Email", <a key="e" href={`mailto:${contact.email}`} className="link">{contact.email}</a>], ["Phone", <><a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="link">{contact.phone}</a><span className="block text-dim">{contact.hours}</span></>],
    ["Address", contact.address], ["Grievance officer", <>{contact.grievanceOfficer}<span className="block text-dim">Write to the email above with “Grievance” in the subject.</span></>],
  ];
  return (
    <>
      <h1 className="poster text-6xl md:text-7xl">Contact us</h1>
      <p className="mt-4 max-w-[60ch] text-lg text-dim">Asking about an order? Add its number, it starts with FE.</p>
      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <section aria-label="Write to us" className="panel p-5 md:p-7"><EnquiryForm /></section>
        <dl className="panel h-fit divide-y divide-line px-5 md:px-6">{rows.map(([k, v]) => <div key={k} className="py-4"><dt className="label text-dim">{k}</dt><dd className="mt-1 break-words">{v}</dd></div>)}</dl>
      </div>
    </>
  );
}
