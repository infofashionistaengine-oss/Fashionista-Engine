/** Original print artwork. Every print is drawn in a 400 x 400 box. */
export type PrintProps = { ink: string; accent: string; text?: string; number?: string; face?: PrintFace };

/** Lettering the customer can choose in the design studio */
export const FACES = {
  bold: { fontFamily: "var(--font-montserrat)", fontWeight: 900, fontStyle: "italic" },
  tall: { fontFamily: "var(--font-anton)", textTransform: "uppercase" },
  serif: { fontFamily: "var(--font-serif-face)", fontWeight: 600 },
  script: { fontFamily: "var(--font-shrikhand)" },
  mono: { fontFamily: "var(--font-mono-print)", fontWeight: 700 },
} as const;
export type PrintFace = keyof typeof FACES;

const DISPLAY = FACES.bold;
const TALL = { fontFamily: "var(--font-anton)" } as const;
const SWASH = { fontFamily: "var(--font-shrikhand)" } as const;
const HINDI = { fontFamily: "var(--font-rozha)" } as const;
const MONO = { fontFamily: "var(--font-mono-print)", fontWeight: 700 } as const;
const mid = { textAnchor: "middle" } as const;

/** The F of the logo, traced as vectors: two blades and two bars. */
export function FMark({ ink, accent }: { ink: string; accent: string }) {
  return (
    <g transform="translate(24 -2) scale(.36)">
      <path fill={accent} d="M48 75H272C345 190 395 330 410 478L300 378C255 340 215 312 175 290L190 283C150 200 100 130 48 75Z" />
      <path fill={accent} d="M37 212C90 228 140 255 178 292L300 378C325 560 300 760 85 1098C150 900 180 740 170 600C160 440 110 310 37 212Z" />
      <path fill={ink} d="M328 74L958 36L875 199L398 222ZM428 305L818 287L738 424L454 434Z" />
    </g>
  );
}

const PRINTS = {
  logo: (p) => <FMark {...p} />,
  fmark: (p) => <FMark {...p} />,

  peaks: ({ ink, accent }) => (
    <g fill="none" stroke={ink} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
      <circle cx="232" cy="126" r="62" fill={accent} stroke="none" />
      <path d="M14 268L74 206L96 224L150 150L186 196L206 178L262 246L296 204L386 268" />
      <path d="M150 150L140 196L160 214L148 246M186 196L196 226M74 206L70 236L84 250M296 204L290 232L306 250M262 246L250 262" strokeWidth="3.5" />
      <path d="M36 296H300M70 316H350M128 336H262" strokeWidth="3.5" />
    </g>
  ),

  bloom: ({ ink, accent }) => (
    <g>
      <g fill="none" stroke={ink} strokeWidth="6" strokeLinecap="round">
        <path d="M206 396C210 320 208 240 200 130M206 330C170 280 140 250 116 214M208 300C240 260 262 226 286 196" />
      </g>
      <path fill={ink} d="M206 356C170 352 142 330 134 300C172 300 198 322 206 356ZM208 338C238 332 264 312 270 282C236 284 212 306 208 338ZM202 250C178 244 162 226 160 204C186 208 202 226 202 250Z" />
      {[[200, 96, 1], [106, 190, 0.82], [296, 172, 0.86]].map(([x, y, k]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
          {Array.from({ length: 9 }, (_, i) => <path key={i} transform={`rotate(${i * 40})`} d="M0 0C-22 -22 -20 -54 0 -68C20 -54 22 -22 0 0Z" fill={accent} stroke={ink} strokeOpacity=".28" strokeWidth="2.5" />)}
          <circle r="13" fill={ink} />
        </g>
      ))}
    </g>
  ),

  heart: ({ accent }) => (
    <g fill="none" stroke={accent} strokeLinecap="round" strokeLinejoin="round">
      <path strokeWidth="13" d="M206 352C120 268 62 214 66 146C70 90 136 66 178 108C190 120 198 134 202 150C208 118 236 82 282 88C338 96 350 162 318 216C290 262 246 306 196 360" />
      <path strokeWidth="5" d="M214 334C140 262 86 210 88 152" opacity=".7" />
    </g>
  ),

  pakka: ({ ink, accent }) => (
    <g {...mid} style={DISPLAY}>
      <text x="200" y="120" fontSize="92" fill={ink} textLength="330" lengthAdjust="spacingAndGlyphs">KAL SE</text>
      <path d="M34 146H384L366 268H16Z" fill={accent} />
      <text x="200" y="240" fontSize="98" fill={ink} textLength="306" lengthAdjust="spacingAndGlyphs">PAKKA</text>
      <text x="200" y="312" fontSize="28" fill={ink} letterSpacing="5">(PROMISE)</text>
    </g>
  ),

  chai: ({ ink, accent }) => (
    <g {...mid}>
      <g fill="none" stroke={ink} strokeWidth="9" strokeLinecap="round">
        <path d="M168 78C150 58 186 44 168 18M204 78C186 58 222 44 204 18M240 78C222 58 258 44 240 18" />
      </g>
      <path d="M132 100H276L256 262H152Z" fill="none" stroke={ink} strokeWidth="9" strokeLinejoin="round" />
      <path d="M143 142H265L252 254H156Z" fill={accent} />
      <path d="M176 142L182 254M204 142V254M232 142L226 254" stroke={ink} strokeWidth="4" opacity=".55" />
      <text x="204" y="372" fontSize="112" fill={ink} style={HINDI}>चाय</text>
    </g>
  ),

  sunset: ({ ink, accent }) => (
    <g {...mid}>
      <path d="M56 176A144 144 0 0 1 344 176Z" fill={accent} />
      <path d="M57 190H343L338 212H62ZM68 228H332L322 246H78ZM92 264H308L292 278H108ZM130 298H270L240 308H160Z" fill={accent} />
      <path d="M278 292C284 230 280 176 262 124" stroke={ink} strokeWidth="11" fill="none" />
      <path d="M262 126C230 104 204 108 184 134C214 122 238 124 262 126ZM262 126C262 88 284 68 318 72C292 86 276 104 262 126ZM262 126C300 108 334 122 346 156C318 134 292 128 262 126ZM262 126C238 136 226 158 228 188C238 162 248 142 262 126Z" fill={ink} />
      <text x="200" y="376" fontSize="58" fill={ink} style={TALL} letterSpacing="4">GOA MODE: ON</text>
    </g>
  ),

  code: ({ ink, accent }) => (
    <g style={MONO} fontSize="42" fill={ink}>
      <text x="18" y="104"><tspan fill={accent}>while</tspan>(alive) {"{"}</text>
      <text x="60" y="164">chai();</text>
      <text x="60" y="224">code();</text>
      <text x="60" y="284"><tspan opacity=".55">{"// sleep();"}</tspan></text>
      <text x="18" y="344">{"}"}</text>
    </g>
  ),

  rickshaw: ({ ink, accent }) => (
    <g {...mid}>
      <path d="M92 142C94 60 128 28 200 28S306 60 308 142Z" fill={ink} />
      <path d="M118 146L130 78C134 60 266 60 270 78L282 146Z" fill={accent} opacity=".28" />
      <path d="M200 64V146" stroke={ink} strokeWidth="6" />
      <path d="M84 146H316L304 236C300 262 262 272 200 272S100 262 96 236Z" fill={accent} />
      <path d="M150 170H250L240 214H160Z" fill={ink} opacity=".16" />
      <circle cx="200" cy="184" r="22" fill="#fff" stroke={ink} strokeWidth="7" />
      <circle cx="118" cy="188" r="11" fill="#fff" stroke={ink} strokeWidth="5" />
      <circle cx="282" cy="188" r="11" fill="#fff" stroke={ink} strokeWidth="5" />
      <rect x="180" y="226" width="40" height="72" rx="16" fill={ink} />
      <rect x="84" y="252" width="26" height="40" rx="10" fill={ink} />
      <rect x="290" y="252" width="26" height="40" rx="10" fill={ink} />
      <text x="200" y="372" fontSize="56" fill={ink} style={TALL} textLength="384" lengthAdjust="spacingAndGlyphs">HORN OK PLEASE</text>
    </g>
  ),

  pahad: ({ ink, accent }) => (
    <g {...mid}>
      <circle cx="262" cy="104" r="58" fill={accent} />
      <path d="M10 282L128 88L186 182L232 122L390 282Z" fill={ink} />
      <path d="M128 88L96 142L118 134L132 152L148 128L164 146ZM232 122L212 148L230 146L242 158L258 148Z" fill="#fff" />
      <path d="M10 296H390" stroke={accent} strokeWidth="8" />
      <text x="200" y="368" fontSize="60" fill={ink} style={TALL} textLength="384" lengthAdjust="spacingAndGlyphs">PAHAD CALLING</text>
    </g>
  ),

  orbit: ({ ink, accent }) => (
    <g>
      <circle cx="200" cy="200" r="104" fill={accent} />
      <path d="M104 160C150 184 250 150 296 158M98 214C160 240 236 206 303 212M120 266C170 282 230 262 280 266" stroke={ink} strokeWidth="9" fill="none" opacity=".5" />
      <path d="M100 232C24 268 4 304 30 318C76 342 236 276 322 204C392 146 400 108 368 98C346 92 318 100 292 114" fill="none" stroke={ink} strokeWidth="15" strokeLinecap="round" />
      <path d="M62 62L70 86L94 94L70 102L62 126L54 102L30 94L54 86ZM336 268L342 288L362 294L342 300L336 320L330 300L310 294L330 288Z" fill={ink} />
      <circle cx="318" cy="46" r="8" fill={ink} /><circle cx="150" cy="352" r="7" fill={ink} />
    </g>
  ),

  rocket: ({ ink, accent }) => (
    <g {...mid}>
      <g transform="rotate(28 200 160)">
        <path d="M200 0C254 48 262 120 250 216H150C138 120 146 48 200 0Z" fill="#fff" stroke={ink} strokeWidth="9" strokeLinejoin="round" />
        <path d="M200 0C224 20 238 44 246 72H154C162 44 176 20 200 0Z" fill={ink} />
        <circle cx="200" cy="124" r="27" fill={accent} stroke={ink} strokeWidth="9" />
        <path d="M150 150L104 212L108 254L152 216ZM250 150L296 212L292 254L248 216Z" fill={ink} />
        <path d="M168 226H232C234 270 218 292 200 322C182 292 166 270 168 226Z" fill={accent} />
      </g>
      <text x="200" y="392" fontSize="66" fill={ink} style={SWASH}>Zooom!</text>
    </g>
  ),

  ripple: ({ ink, accent }) => (
    <g fill="none" strokeWidth="13">
      {[180, 154, 128, 102, 76, 50, 24].map((r, i) => <circle key={r} cx={200 + i * 9} cy={200 - i * 6} r={r} stroke={i % 3 === 1 ? accent : ink} />)}
    </g>
  ),

  daisy: ({ ink, accent }) => (
    <g>
      {Array.from({ length: 10 }, (_, i) => <ellipse key={i} cx="200" cy="82" rx="42" ry="74" fill="#fff" stroke={ink} strokeWidth="8" transform={`rotate(${i * 36} 200 200)`} />)}
      <circle cx="200" cy="200" r="88" fill={accent} stroke={ink} strokeWidth="9" />
      <ellipse cx="172" cy="182" rx="10" ry="18" fill={ink} /><ellipse cx="228" cy="182" rx="10" ry="18" fill={ink} />
      <path d="M150 218C168 258 232 258 250 218" fill="none" stroke={ink} strokeWidth="10" strokeLinecap="round" />
    </g>
  ),

  hum: ({ ink, accent }) => (
    <g {...mid}>
      <text x="200" y="232" fontSize="188" fill={ink} style={SWASH} textLength="370" lengthAdjust="spacingAndGlyphs">Hum</text>
      <path d="M200 340C150 306 146 272 172 266C186 263 196 272 200 284C204 272 214 263 228 266C254 272 250 306 200 340Z" fill={accent} />
    </g>
  ),
  tum: ({ ink, accent }) => (
    <g {...mid}>
      <text x="200" y="232" fontSize="188" fill={ink} style={SWASH} textLength="370" lengthAdjust="spacingAndGlyphs">Tum</text>
      <path d="M200 340C150 306 146 272 172 266C186 263 196 272 200 284C204 272 214 263 228 266C254 272 250 306 200 340Z" fill={accent} />
    </g>
  ),

  cassette: ({ ink, accent }) => (
    <g {...mid}>
      <rect x="28" y="56" width="344" height="220" rx="20" fill={ink} />
      <path d="M52 80H348V196H52Z" fill="#fff" /><path d="M52 80H348V112H52Z" fill={accent} />
      <rect x="104" y="128" width="192" height="58" rx="29" fill={ink} />
      {[138, 262].map((x) => <g key={x}><circle cx={x} cy="157" r="19" fill="#fff" /><path d={`M${x} 143V171M${x - 14} 157H${x + 14}`} stroke={ink} strokeWidth="6" /></g>)}
      <path d="M104 276L118 226H282L296 276Z" fill="#fff" opacity=".9" />
      <text x="200" y="362" fontSize="64" fill={ink} style={TALL} textLength="384" lengthAdjust="spacingAndGlyphs">90s KA BACCHA</text>
    </g>
  ),

  bass: ({ ink, accent }) => (
    <g>
      {[70, 150, 230, 120, 300, 200, 340, 180, 260, 110, 190, 80].map((h, i) => (
        <rect key={i} x={12 + i * 32} y={200 - h / 2} width="18" height={h} rx="9" fill={i === 6 ? accent : ink} />
      ))}
    </g>
  ),

  gully: ({ ink, accent }) => (
    <g {...mid}>
      <path d="M150 96V268M186 96V268M222 96V268" stroke={ink} strokeWidth="12" strokeLinecap="round" />
      <path d="M144 88H190M184 88H228" stroke={accent} strokeWidth="10" strokeLinecap="round" />
      <g transform="rotate(36 270 170)"><rect x="262" y="14" width="16" height="78" rx="7" fill={ink} /><path d="M246 92H294V260C294 284 246 284 246 260Z" fill={accent} stroke={ink} strokeWidth="8" /></g>
      <circle cx="86" cy="222" r="30" fill={ink} /><path d="M66 204C82 214 90 232 88 250M80 194C98 206 106 226 104 244" stroke={accent} strokeWidth="4" fill="none" strokeDasharray="6 5" />
      <text x="200" y="354" fontSize="50" fill={ink} style={TALL} textLength="384" lengthAdjust="spacingAndGlyphs">GULLY CRICKET CLUB</text>
    </g>
  ),

  bindaas: ({ ink, accent }) => (
    <g {...mid}>
      {Array.from({ length: 13 }, (_, i) => <path key={i} d="M194 40H206L203 118H197Z" fill={accent} transform={`rotate(${-90 + i * 15} 200 232)`} />)}
      <g transform="rotate(-6 200 230)">
        <text x="200" y="262" fontSize="112" fill={ink} style={SWASH} textLength="384" lengthAdjust="spacingAndGlyphs">Bindaas</text>
        <path d="M40 292C140 276 270 276 366 288C270 288 150 292 66 310Z" fill={ink} />
      </g>
    </g>
  ),

  stripes: ({ ink, accent }) => (
    <g transform="skewY(-8)"><path d="M10 180H390V214H10Z" fill={ink} /><path d="M10 226H390V260H10Z" fill={accent} /><path d="M10 272H390V286H10Z" fill={ink} /></g>
  ),

  name: ({ ink, accent, text = "CAPTAIN", number = "10" }) => (
    <g {...mid} style={TALL}>
      <text x="200" y="84" fontSize="62" fill={ink} letterSpacing="6">{text}</text>
      <text x="200" y="400" fontSize="330" fill={ink} stroke={accent} strokeWidth="9" paintOrder="stroke">{number}</text>
    </g>
  ),

  text: ({ ink, accent, text = "", face = "bold" }) => {
    const words = text.trim().split(/\s+/).filter(Boolean);
    // Up to three words get a line each. More are packed into lines of about 11 letters.
    const lines = words.length < 4 ? words : words.reduce<string[]>((all, w) => (all.length && `${all.at(-1)} ${w}`.length < 12 ? [...all.slice(0, -1), `${all.at(-1)} ${w}`] : [...all, w]), []);
    const size = lines.length < 3 ? 128 : lines.length === 3 ? 104 : 330 / lines.length;
    const top = 200 - ((lines.length - 1) * size * 0.92) / 2 + size * 0.34;
    return (
      <g {...mid} style={FACES[face]}>
        {lines.map((line, i) => (
          <text key={i} x="200" y={top + i * size * 0.92} fontSize={Math.min(size, 560 / Math.max(line.length, 1))} fill={i % 2 ? accent : ink}>{line}</text>
        ))}
      </g>
    );
  },
} satisfies Record<string, (p: PrintProps) => React.ReactNode>;

export type PrintId = keyof typeof PRINTS;

export function Print({ id, ...props }: PrintProps & { id: PrintId }) {
  return PRINTS[id](props);
}
