import { OUTLINES, type Garment } from "./shapes";
import { Print, type PrintFace, type PrintId } from "./prints";

export type TeeSpec = {
  shape?: Garment;
  color: string;
  print?: PrintId;
  /** main print colour */
  ink?: string;
  /** second print colour */
  accent?: string;
  polo?: boolean;
  /** custom words, used by the "text", "name" prints */
  text?: string;
  number?: string;
  face?: PrintFace;
  /** The customer's own artwork, as a data URL. Drawn instead of a print. */
  image?: string;
  /** Print size (1 is normal) and how far it moves down, in tee units */
  scale?: number;
  drop?: number;
};

const PLACEMENT = {
  regular: "translate(312 232) scale(.94)",
  oversized: "translate(290 236) scale(1.05)",
  back: "translate(300 170) scale(1)",
} as const;

/** A garment drawn as an SVG group: flat colour, print, then baked fabric shading on top of both. */
export function TeeGroup({ shape = "regular", color, print, ink = "#141416", accent = "#d6101c", polo, text, number, face, image, scale = 1, drop = 0 }: TeeSpec) {
  return (
    <g>
      <image href={`/tees/${shape}-shadow.webp`} x="0" y="22" width="1000" height="1100" />
      <path d={OUTLINES[shape]} fill={color} />
      {(print || image) && (
        <g transform={print === "logo" && !image ? "translate(560 236) scale(.27)" : `translate(500 ${400 + drop}) scale(${scale}) translate(-500 -400) ${PLACEMENT[shape]}`}>
          {image ? <image href={image} width="400" height="400" preserveAspectRatio="xMidYMid meet" /> : <Print id={print!} ink={ink} accent={accent} text={text} number={number} face={face} />}
        </g>
      )}
      <image href={`/tees/${shape}-shade.webp`} width="1000" height="1100" />
      {polo && <PoloCollar color={color} trim={accent} />}
    </g>
  );
}

function PoloCollar({ color, trim }: { color: string; trim: string }) {
  return (
    <g strokeLinejoin="round">
      <path d="M470 178 H530 V372 H470Z" fill={color} />
      <path d="M470 178 H530 V372 H470Z" fill="#000000" fillOpacity=".04" stroke="#000000" strokeOpacity=".3" strokeWidth="2" />
      {[226, 284, 342].map((y) => <circle key={y} cx="500" cy={y} r="8" fill="#fff" stroke="#000000" strokeOpacity=".4" strokeWidth="2" />)}
      {["", "translate(1000 0) scale(-1 1)"].map((t) => (
        <g key={t} transform={t || undefined}>
          <path d="M384 72 C400 120 440 160 498 182 L424 262 C380 220 352 160 350 98Z" fill={color} stroke="#000000" strokeOpacity=".32" strokeWidth="2.5" />
          <path d="M362 112 C368 164 390 208 424 244 L484 180" fill="none" stroke={trim} strokeWidth="7" />
        </g>
      ))}
    </g>
  );
}

/** Standalone tee. Decorative unless a label is given. */
export function Tee({ className, label, ...spec }: TeeSpec & { className?: string; label?: string }) {
  return (
    <svg viewBox="0 40 1000 1040" className={className} overflow="visible" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <TeeGroup {...spec} />
    </svg>
  );
}
