import { artwork, photos, type Photo } from "./photos";

export type Post = { slug: string; title: string; intro: string; date: string; photo: Photo; body: { heading: string; text: string[] }[]; link: [href: string, text: string] };

export const posts: Post[] = [
  {
    slug: "how-an-oversized-tee-should-fit", title: "How an oversized tee should fit", date: "2026-12-22", photo: photos.heroOversized,
    intro: "Oversized is a cut, not a size. Buying two sizes up gives you a big T-shirt, which is something else.",
    body: [
      { heading: "Look at the shoulder first", text: ["On an oversized tee the shoulder seam sits a few centimetres down your arm. That drop is what makes the sleeve reach your elbow and the body hang straight.", "If the seam sits on the bone, it is a regular tee. If the neck is falling off you too, it is simply too large."] },
      { heading: "Then the hem", text: ["A good length ends around the middle of your trouser zip. Longer than that and your legs look shorter."] },
      { heading: "Which size to take", text: ["Take your usual size for the look in our photos. Take one size down if you want room without the drama. Measure a tee you already like and compare it with the size guide."] },
    ], link: ["/collections/oversized", "Shop oversized"],
  },
  {
    slug: "artwork-that-prints-well", title: "Artwork that prints well", date: "2026-12-15", photo: { ...artwork.studio, focus: "8% 50%" },
    intro: "Five minutes with your file can make the difference between a crisp print and a blurry one.",
    body: [
      { heading: "Start big", text: ["A picture saved from a chat app is usually small and squeezed. Ask for the original file. Around 3,000 pixels on the long side is a safe target for a chest print."] },
      { heading: "Clear the background", text: ["A white box around a logo prints as a white box. Save the logo as a PNG with a transparent background."] },
      { heading: "Mind thin lines and tiny text", text: ["Hold your phone at arm’s length and look at the design. If you can’t read it there, nobody will read it on a tee."] },
      { heading: "Make sure you may use it", text: ["Film stills, team crests and other brands’ logos belong to someone. Use your own work, or get written permission."] },
    ], link: ["/customize", "Open the studio"],
  },
  {
    slug: "wash-a-printed-tee", title: "Wash a printed tee so it lasts", date: "2026-12-08", photo: photos.look1,
    intro: "Heat and rubbing wear out a print. Avoid both and it will stay sharp for much longer.",
    body: [
      { heading: "Before the wash", text: ["Turn the tee inside out. Wash it with similar colours, and keep it away from zips and denim."] },
      { heading: "In the wash", text: ["Use cold water and a mild detergent. Skip the bleach."] },
      { heading: "After the wash", text: ["Dry it in shade, still inside out. Strong sun fades black and red first. Iron on the back of the print, never directly on it."] },
    ], link: ["/collections/essentials", "Shop essentials"],
  },
  {
    slug: "matching-tees-without-the-cringe", title: "Matching tees without the cringe", date: "2026-12-01", photo: { ...artwork.couple, focus: "50% 20%" },
    intro: "The best couple tees still work when only one of you is in the room.",
    body: [
      { heading: "Match one thing, not everything", text: ["Same print in two colours. Same colour with two prints. If everything matches, it starts to look like a uniform."] },
      { heading: "Pick a joke that lasts", text: ["Dates and inside jokes beat slogans. You will still like them next year."] },
      { heading: "Buy your own sizes", text: ["Two people rarely wear the same size well. In our Couple Edit each tee is sold on its own, so each of you can pick."] },
    ], link: ["/collections/couple-edit", "Shop the Couple Edit"],
  },
];
