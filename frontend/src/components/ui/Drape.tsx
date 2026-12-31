/** Folded red cloth, drawn. It hangs in from a bottom corner; flip it for the right side. */
export function Drape({ id, className = "" }: { id: string; className?: string }) {
  const folds = [["M0 0C34 70 96 142 240 200H176C80 168 26 96 0 36Z", 0.95], ["M0 36C26 96 80 168 176 200H124C58 180 20 130 0 84Z", 0.6], ["M0 84C20 130 58 180 124 200H72C38 190 14 164 0 136Z", 1], ["M0 136C14 164 38 190 72 200H0Z", 0.5]] as const;
  return (
    <svg aria-hidden viewBox="0 0 240 200" preserveAspectRatio="none" className={`pointer-events-none ${className}`}>
      <defs>
        <linearGradient id={id} x1="0" y1="1" x2=".62" y2="0"><stop offset="0" stopColor="#4d0005" /><stop offset=".45" stopColor="#e20b18" /><stop offset=".62" stopColor="#ff2a34" /><stop offset=".8" stopColor="#a4060f" /><stop offset="1" stopColor="#3b0004" /></linearGradient>
        <filter id={`${id}-soft`} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="3.2" /></filter>
      </defs>
      {folds.map(([d, o]) => <path key={d} d={d} fill={`url(#${id})`} opacity={o} />)}
      <g filter={`url(#${id}-soft)`} fill="none" strokeLinecap="round">
        <path d="M0 40C26 98 80 168 178 202M0 138C14 166 38 190 74 202" stroke="#200002" strokeWidth="8" opacity=".8" />
        <path d="M0 18C30 84 88 154 206 200M0 104C20 146 50 180 100 200" stroke="#ff7077" strokeWidth="3" opacity=".6" />
      </g>
    </svg>
  );
}
