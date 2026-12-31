import Image from "next/image";
import type { Photo as PhotoData } from "@/data/photos";

/** Fills its parent, which sets the shape. Pass `decorative` when the text beside it already says the same thing. */
export function Photo({ photo, sizes, decorative, className = "", ...rest }: {
  photo: PhotoData; sizes: string; decorative?: boolean; className?: string;
  preload?: boolean; loading?: "eager" | "lazy"; fetchPriority?: "high" | "low" | "auto";
}) {
  return <Image src={photo.src} alt={decorative ? "" : photo.alt} fill sizes={sizes} draggable={false} className={`object-cover ${photo.mono ? "mono" : ""} ${className}`} style={{ objectPosition: photo.focus }} {...rest} />;
}
