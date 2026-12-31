"use client";
import { Check } from "lucide-react";
import { useState } from "react";
import { addEnquiry } from "@/lib/shop";
import { Note } from "../ui/bits";
import { Area, Field, isEmail, isPhone, needed, Select, useForm } from "../ui/form";

const uses = ["Company tees", "Team or club", "Event or festival", "Merch to sell", "Something else"];

export function EnquiryForm({ corporate }: { corporate?: boolean }) {
  const [sent, setSent] = useState(false);
  const form = useForm({ name: "", email: "", phone: "", use: "", pieces: "", message: "" }, {
    name: needed("Enter your name."), email: isEmail, phone: (v) => (corporate || v ? isPhone(v) : undefined), message: needed(corporate ? "Tell us a little about the design and the date you need it." : "Write your message."),
    ...(corporate && { use: needed("Pick what it is for."), pieces: (v: string) => !(/^\d+$/.test(v) && +v >= 10 && +v <= 100_000) && "Enter how many tees you need, 10 or more." }),
  });
  if (sent) return <div role="status" className="grid justify-items-start gap-4"><span className="grid size-12 place-items-center rounded-full bg-red"><Check aria-hidden /></span><h3 className="tall text-3xl font-medium">Got it</h3><p className="text-dim">Preview: your message is saved in this browser’s admin panel, under Enquiries. No email was sent.</p><button type="button" onClick={() => { form.reset(); setSent(false); }} className="btn-line">Write another</button></div>;
  return (
    <form noValidate className="grid gap-4 sm:grid-cols-2" onSubmit={form.submit((v) => { addEnquiry({ kind: corporate ? "Corporate" : "Contact", name: v.name, email: v.email, phone: v.phone, message: corporate ? `${v.use}, ${v.pieces} pieces\n${v.message}` : v.message }); setSent(true); })}>
      <Field label="Your name" required autoComplete="name" maxLength={80} className="sm:col-span-2" {...form.on("name")} />
      <Field label="Email" required type="email" autoComplete="email" maxLength={120} {...form.on("email")} />
      <Field label="Mobile number" required={corporate} type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} {...form.on("phone")} />
      {corporate && <><Select label="What is it for?" options={[["", "Pick one"], ...uses]} {...form.on("use")} /><Field label="How many tees?" required inputMode="numeric" maxLength={6} {...form.on("pieces")} /></>}
      <Area label={corporate ? "Design, sizes and the date you need them" : "Message"} required maxLength={2000} className="sm:col-span-2" {...form.on("message")} />
      <div className="grid gap-4 sm:col-span-2"><button type="submit" className="btn w-fit">{corporate ? "Ask for a price" : "Send message"}</button><Note>Preview: this form does not send anything yet. It only saves the message in this browser.</Note></div>
    </form>
  );
}
