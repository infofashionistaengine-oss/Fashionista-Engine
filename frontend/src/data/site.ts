/** Business details and menus. Replace the PLACEHOLDER values before going live. */
export const contact = {
  phone: "+91 00000 00000", // PLACEHOLDER
  phoneHours: "(10am to 7pm)", // PLACEHOLDER
  email: "hello@example.com", // PLACEHOLDER
};

export const social = [
  { name: "Instagram", href: "#contact" }, // PLACEHOLDER links
  { name: "X", href: "#contact" },
  { name: "Facebook", href: "#contact" },
  { name: "YouTube", href: "#contact" },
] as const;

export const topLinks = [
  { label: "Bulk orders", href: "/bulk-orders" },
  { label: "Gift card", href: "/gift-card" },
  { label: "Size guide", href: "/size-guide" },
  { label: "Track order", href: "/track-order" },
  { label: "Contact", href: "#contact" },
];

export type MenuItem = { label: string; href: string; columns?: { title: string; links: string[] }[]; occasions?: string[] };

const fits = (who: string) => ({ title: "By fit", links: ["Regular fit", "Oversized", "Polo", ...(who === "Women" ? ["Cropped", "Long line"] : ["Muscle fit", "Full sleeve"])] });

export const menu: MenuItem[] = [
  {
    label: "Women",
    href: "/women",
    columns: [
      fits("Women"),
      { title: "By print", links: ["Slogans", "Desi", "Florals", "Minimal", "Abstract"] },
      { title: "By colour", links: ["White", "Black", "Pastels", "Brights"] },
      { title: "Make it yours", links: ["Add your text", "Upload artwork", "Matching sets"] },
    ],
    occasions: ["Birthday", "Bride squad", "College fest", "Travel"],
  },
  {
    label: "Men",
    href: "/men",
    columns: [
      fits("Men"),
      { title: "By print", links: ["Slogans", "Desi", "Sports", "Tech", "Minimal"] },
      { title: "By colour", links: ["White", "Black", "Navy", "Earth tones"] },
      { title: "Make it yours", links: ["Add your text", "Upload artwork", "Name and number"] },
    ],
    occasions: ["Match day", "Office outing", "Road trip", "Birthday"],
  },
  {
    label: "Kids",
    href: "/kids",
    columns: [
      { title: "By age", links: ["2 to 4 years", "5 to 7 years", "8 to 10 years", "11 to 14 years"] },
      { title: "By print", links: ["Space", "Animals", "Sports", "Slogans"] },
      { title: "Make it yours", links: ["Add their name", "Their own drawing", "Sibling sets"] },
    ],
    occasions: ["Birthday", "Annual day", "Sports day"],
  },
  { label: "Teams & Bulk", href: "/bulk-orders" },
  { label: "Collections", href: "/collections" },
  { label: "New", href: "/new" },
];

export const slug = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
