/**
 * CRDC lettering.
 * The letters hang from a headline bar, as Bengali and Tibetan letters hang from their matra / head stroke.
 * Stems end in wedge-cut terminals taken from Kutil and Tibetan uchen pen strokes; the bar opens with a
 * small descending hook, like the start of a written line. Readable as Latin, rooted in Indic manuscript form.
 */
type P = { className?: string; title?: string; color?: string };

export function Wordmark({ className, title = "CRDC", color = "currentColor" }: P) {
  const s = { stroke: color, strokeWidth: 11, fill: "none", strokeLinecap: "butt" as const, strokeLinejoin: "miter" as const };
  const wedge = { fill: color };
  return (
    <svg viewBox="0 0 412 122" className={className} role="img" aria-label={title}>
      <title>{title}</title>
      {/* headline bar with opening hook and tapering tail */}
      <path d="M14 13 H404 L398 23 H14 Z" fill={color} />
      <path d="M14 13 C6 15 4 24 9 32 L15 28 C12 24 13 21 18 20 Z" fill={color} />
      {/* C */}
      <path d="M98 23 V34 M98 34 C76 22 34 26 34 66 C34 104 78 110 100 92" {...s} />
      <path d="M94 86 L112 100 L96 102 Z" {...wedge} />
      {/* R */}
      <path d="M134 23 V104 M134 28 H160 C190 28 190 66 160 66 H134 M156 66 L188 104" {...s} />
      <path d="M126 104 H146 L134 116 Z" {...wedge} />
      <path d="M182 104 H202 L196 114 Z" {...wedge} />
      {/* D */}
      <path d="M228 23 V104 M228 30 H250 C298 30 300 104 250 104 H222" {...s} />
      <path d="M220 104 H240 L228 116 Z" {...wedge} />
      {/* C */}
      <path d="M384 23 V34 M384 34 C362 22 320 26 320 66 C320 104 364 110 386 92" {...s} />
      <path d="M380 86 L398 100 L382 102 Z" {...wedge} />
    </svg>
  );
}

/** Compact seal for favicon, stamps and the mobile header: a hanging C inside an inscription frame, with a tsheg dot. */
export function Seal({ className, title = "CRDC seal", color = "currentColor" }: P) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label={title}>
      <title>{title}</title>
      <rect x="3" y="3" width="58" height="58" fill="none" stroke={color} strokeWidth="3" />
      <rect x="9" y="9" width="46" height="46" fill="none" stroke={color} strokeWidth="1" />
      <path d="M14 17 H50 L48 21 H14 Z" fill={color} />
      <path d="M41 21 V25 C33 19 20 22 20 35 C20 48 34 51 42 44" fill="none" stroke={color} strokeWidth="4.5" />
      <path d="M40 41 L47 47 L41 48 Z" fill={color} />
      <path d="M48 31 l3 3 -3 3 -3 -3 Z" fill={color} />
    </svg>
  );
}

/** Ornamental rule: headline bar with a central tsheg, used between sections. */
export function Rule({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 12" className={className} aria-hidden="true" preserveAspectRatio="none">
      <path d="M0 5 H112 M128 5 H240" stroke="currentColor" strokeWidth="1.2" />
      <path d="M120 0 l5 5 -5 5 -5 -5 Z" fill="currentColor" />
    </svg>
  );
}
