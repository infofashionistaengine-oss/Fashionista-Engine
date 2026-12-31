/** Business details, menus and shop rules. Replace every PLACEHOLDER before going live. */
export const contact = {
  phone: "+91 00000 00000", // PLACEHOLDER
  hours: "10am to 7pm, Monday to Saturday", // PLACEHOLDER
  email: "hello@example.com", // PLACEHOLDER
  address: "Your registered address, City, State, PIN", // PLACEHOLDER
  grievanceOfficer: "Name to be added", // PLACEHOLDER
  gstin: "", // PLACEHOLDER: fill in only if the business is GST registered
};

/** SAMPLE values. prd.md (section 6) lists these as still to be decided. All money is in paise. */
export const rules = {
  freeShippingFrom: 99_900,
  shippingFee: 7_900,
  codFee: 0,
  /** Undelivered cash-on-delivery orders one customer can have */
  codLimit: 2,
  returnDays: 7,
  lowStock: 5,
  maxPerLine: 10,
};

/** PLACEHOLDER links: put the brand's own pages here */
export const social = [
  { name: "Instagram", href: "https://www.instagram.com/" },
  { name: "YouTube", href: "https://www.youtube.com/" },
  { name: "Pinterest", href: "https://www.pinterest.com/" },
  { name: "LinkedIn", href: "https://www.linkedin.com/" },
] as const;

export const mainNav = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Collections", href: "/collections" },
  { label: "Customize", href: "/customize" },
  { label: "The Brand", href: "/brand" },
  { label: "Lookbook", href: "/lookbook" },
  { label: "Journal", href: "/journal" },
];

/** The strip under the hero */
export const collectionStrip = [
  { label: "Essentials", href: "/collections/essentials" },
  { label: "Oversized", href: "/collections/oversized" },
  { label: "Graphic Lab", href: "/collections/graphic-lab" },
  { label: "Couple Edit", href: "/collections/couple-edit" },
  { label: "Custom Studio", href: "/customize" },
  { label: "Corporate", href: "/corporate" },
  { label: "Limited Drops", href: "/collections/limited-drops" },
];

export const footerMenu = [
  { title: "Shop", links: [["Men", "/shop?for=men"], ["Women", "/shop?for=women"], ["Couple", "/collections/couple-edit"], ["Oversized", "/collections/oversized"], ["New Arrivals", "/shop?new=1"]] },
  { title: "Customize", links: [["Design Your T-Shirt", "/customize"], ["Bulk & Corporate Orders", "/corporate"], ["Team Uniforms", "/corporate#teams"], ["Events & Merch", "/corporate#events"]] },
  { title: "Explore", links: [["Our Story", "/brand"], ["Lookbook", "/lookbook"], ["The Campaign", "/campaign"], ["Journal", "/journal"]] },
  { title: "Support", links: [["FAQ", "/faq"], ["Shipping & Delivery", "/shipping"], ["Returns & Exchange", "/returns"], ["Track Order", "/track-order"], ["Size Guide", "/size-guide"], ["Contact Us", "/contact"]] },
] as const;

export const states = ["Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"];

export const slug = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
