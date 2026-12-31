"use client";
import Link from "next/link";
import { useState } from "react";
import type { Address } from "@/data/seed";
import { useMe } from "@/lib/session";
import { day, deleteAddress, saveName, useReady, useShop } from "@/lib/shop";
import { SignOut } from "../panel/SignOut";
import { Thumb } from "../shop/BagLines";
import { WishlistItems } from "../shop/Bag";
import { ReviewForm } from "../shop/Reviews";
import { Confirm, Popup } from "../ui/Confirm";
import { Empty, Note, Stars } from "../ui/bits";
import { Field, needed, useForm } from "../ui/form";
import { AddressForm, AddressText } from "./AddressForm";
import { PageTitle } from "./Orders";

export function Addresses() {
  const { addresses } = useShop();
  const [editing, setEditing] = useState<Address | "new">();
  if (editing) return <><PageTitle>{editing === "new" ? "New address" : "Edit address"}</PageTitle><div className="panel max-w-2xl p-5 md:p-6"><AddressForm address={editing === "new" ? undefined : editing} onSaved={() => setEditing(undefined)} onCancel={() => setEditing(undefined)} /></div></>;
  return (
    <>
      <PageTitle right={<button type="button" onClick={() => setEditing("new")} className="btn">Add address</button>}>My addresses</PageTitle>
      {addresses.length ? (
        <ul className="grid gap-4 md:grid-cols-2">
          {addresses.map((a) => (
            <li key={a.id} className="panel flex flex-col justify-between gap-5 p-5"><p className="break-words"><AddressText address={a} /></p>
              <div className="flex gap-3"><button type="button" aria-label={`Edit ${a.line1}`} onClick={() => setEditing(a)} className="btn-line btn-small">Edit</button><Confirm button="Delete" label={`Delete ${a.line1}`} title="Delete this address?" text={`${a.line1}, ${a.city}. Orders already placed are not affected.`} yes="Delete" onYes={() => deleteAddress(a.id)} /></div></li>
          ))}
        </ul>
      ) : <Empty title="No addresses" text="Save one to check out faster." />}
    </>
  );
}

export const MyWishlist = () => <><PageTitle>My wishlist</PageTitle><WishlistItems /></>;

export function MyReviews() {
  const { orders, reviews, products } = useShop();
  const me = useMe();
  const bought = [...new Set(orders.filter((o) => o.email === me.email && o.deliveredAt).flatMap((o) => o.items.filter((i) => !i.design).map((i) => i.productId)))].flatMap((id) => products.filter((p) => p.id === id));
  return (
    <>
      <PageTitle>My reviews</PageTitle>
      <p className="mb-6 text-dim">You can review every tee that has been delivered to you.</p>
      {bought.length ? (
        <ul className="grid gap-4">
          {bought.map((p) => {
            const mine = reviews.find((r) => r.productId === p.id && r.email === me.email);
            return (
              <li key={p.id} className="panel flex flex-wrap items-start gap-5 p-5"><Thumb item={{ productId: p.id, colour: p.colours[0] }} products={products} className="w-20" />
                <div className="min-w-0 flex-1 basis-60"><h2 className="tall text-xl font-medium"><Link href={`/tee/${p.id}`} className="hover:text-flame">{p.name}</Link></h2>{mine ? <><p className="mt-1 flex items-center gap-3 text-[15px] text-dim"><Stars rating={mine.rating} />{day(mine.createdAt)}</p><p className="mt-2 whitespace-pre-line break-words">{mine.text}</p>{mine.hidden && <p className="mt-2 text-warn">The shop has hidden this review.</p>}</> : <p className="mt-1 text-dim">Not reviewed yet</p>}</div>
                <Popup button={mine ? "Edit" : "Write a review"} label={`${mine ? "Edit your review" : "Write a review"} of ${p.name}`} title={p.name}>{(close) => <ReviewForm key={mine ? `${mine.rating}${mine.text}` : "new"} productId={p.id} mine={mine} onDone={close} />}</Popup></li>
            );
          })}
        </ul>
      ) : <Empty title="Nothing to review" text="Once an order is delivered, you can tell others how the tee is." href="/account/orders" cta="See your orders" />}
    </>
  );
}

export function Profile() {
  return <ProfileForm key={`${useReady()}${useMe().email}`} />;
}
function ProfileForm() {
  const { name, email, isSample } = useMe();
  const form = useForm({ name: name ?? "" }, { name: needed("Enter your name.") });
  return (
    <>
      <PageTitle>My profile</PageTitle>
      <div className="grid max-w-2xl gap-5">
        <form noValidate onSubmit={form.submit((v) => saveName(v.name))} className="panel grid gap-4 p-5 md:p-6">
          <Field label="Your name" required autoComplete="name" maxLength={80} disabled={!isSample} hint={isSample ? "Shown on your reviews" : "Changing your name will work once the profile API is ready."} {...form.on("name")} />
          <div><p className="mb-1.5 font-medium">Email</p><p className="break-words text-dim">{email}</p></div>
          {isSample && <button type="submit" className="btn w-fit">Save</button>}
        </form>
        <section aria-labelledby="signout" className="panel p-5 md:p-6"><h2 id="signout" className="tall text-2xl font-medium">{isSample ? "Your own account" : "Sign out"}</h2>
          {isSample ? <><p className="mb-4 mt-2 text-dim">You are looking at the sample customer. Sign in to use your own email.</p><Link href="/account" className="btn">Sign in</Link></> : <><p className="mb-4 mt-2 text-dim">This ends the session on this device.</p><SignOut /></>}
        </section>
        <Note>To have your account and personal details deleted, write to us from the <Link href="/contact" className="link">contact page</Link>. Records of past orders may have to be kept for tax.</Note>
      </div>
    </>
  );
}
