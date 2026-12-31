import type { Metadata } from "next";
import Link from "next/link";
import { Film } from "@/components/pages/Film";
import { Photo } from "@/components/ui/Photo";
import { PageHead } from "@/components/ui/bits";
import { artwork, photos } from "@/data/photos";

export const metadata: Metadata = { title: "Lookbook", description: "Ways to wear a T-shirt, in black, white and red." };

/** `tall` pictures take two rows */
const looks = [
  { photo: artwork.women, title: "Red Bloom, tucked in", href: "/tee/bloom", tall: true }, { photo: photos.look3, title: "White tee, black trousers", href: "/tee/core" }, { photo: artwork.graphic, title: "Red Sun Peaks", href: "/tee/peaks" },
  { photo: photos.storyOversized, title: "Prints on the back", href: "/customize", tall: true }, { photo: photos.look6, title: "Charcoal on brick", href: "/shop?colour=charcoal" }, { photo: artwork.oversized, title: "All red, all big", href: "/tee/heavy" },
  { photo: photos.heroOversized, title: "Two loose whites", href: "/collections/oversized" }, { photo: photos.look5, title: "Black tee, beige trousers", href: "/shop?colour=black", tall: true }, { photo: artwork.couple, title: "Open Heart, times two", href: "/tee/heart" },
  { photo: photos.look1, title: "Just a white tee", href: "/shop?colour=white" }, { photo: photos.look2, title: "Print with blue jeans", href: "/collections/graphic-lab" }, { photo: photos.look8, title: "Outdoors in grey", href: "/collections/essentials" },
];

export default function Lookbook() {
  return (
    <>
      <PageHead eyebrow="Explore" title="Lookbook">Ways to wear a tee, from the plainest white one to the loudest red. Pick a look to see the tee.</PageHead>
      <Film />
      <ul className="wrap grid auto-rows-[220px] grid-flow-dense grid-cols-2 gap-3 py-12 md:auto-rows-[300px] md:grid-cols-3 md:gap-4 xl:grid-cols-4">
        {looks.map((l) => (
          <li key={l.title} className={l.tall ? "row-span-2" : ""}>
            <Link href={l.href} className="group relative block size-full overflow-hidden bg-panel"><Photo photo={l.photo} decorative sizes="(min-width: 1280px) 22vw, (min-width: 768px) 32vw, 50vw" className="transition-transform duration-700 ease-out-soft group-hover:scale-104" /><span aria-hidden className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-black to-transparent" /><span className="tall absolute bottom-3 left-3 right-3 text-lg font-normal tracking-wide md:bottom-4 md:left-4 md:text-xl">{l.title}</span></Link>
          </li>
        ))}
      </ul>
    </>
  );
}
