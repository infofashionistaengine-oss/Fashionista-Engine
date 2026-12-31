"use client";
import type { Address } from "@/data/seed";
import { states } from "@/data/site";
import { saveAddress } from "@/lib/shop";
import { Field, isPhone, isPincode, needed, Select, useForm } from "../ui/form";

const blank = { name: "", phone: "", line1: "", city: "", state: "", pincode: "" };

export function AddressForm({ address, onSaved, onCancel }: { address?: Address; onSaved: (id: string) => void; onCancel?: () => void }) {
  const { id = "", ...start } = address ?? {};
  const form = useForm({ ...blank, ...start }, {
    name: needed("Enter the name of the person who will receive it."), phone: isPhone, line1: needed("Enter the house number and street."),
    city: needed("Enter the city or town."), state: needed("Pick the state."), pincode: isPincode,
  });
  return (
    <form noValidate onSubmit={form.submit((values) => onSaved(saveAddress({ id, ...values })))} className="grid gap-4 sm:grid-cols-2">
      <Field label="Full name" required autoComplete="name" maxLength={80} {...form.on("name")} />
      <Field label="Mobile number" required type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} hint="10 digits, for the delivery partner" {...form.on("phone")} />
      <Field label="House number and street" required autoComplete="street-address" maxLength={200} className="sm:col-span-2" {...form.on("line1")} />
      <Field label="City" required autoComplete="address-level2" maxLength={80} {...form.on("city")} />
      <Field label="PIN code" required inputMode="numeric" autoComplete="postal-code" maxLength={6} {...form.on("pincode")} />
      <Select label="State" required autoComplete="address-level1" options={[["", "Pick a state"], ...states]} className="sm:col-span-2" {...form.on("state")} />
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <button type="submit" className="btn">Save address</button>
        {onCancel && <button type="button" onClick={onCancel} className="btn-line">Cancel</button>}
      </div>
    </form>
  );
}

export const AddressText = ({ address: a }: { address: Address }) => <><b className="font-semibold">{a.name}</b><span className="block text-dim">{a.line1}, {a.city}, {a.state} {a.pincode}</span><span className="block text-dim">+91 {a.phone}</span></>;
