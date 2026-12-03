import { memo, useId } from "react";

/**
 * Pochampally-style ikat repeat, drawn weft row by weft row so the
 * resist-dyed edges feather horizontally like real tie-dyed thread.
 * Deterministic: the same props always render the same cloth.
 */

type Tone = "indigo" | "madder";

const PALETTES: Record<Tone, { ground: string; outer: string; inner: string; core: string }> = {
  indigo: { ground: "#144A58", outer: "#F1C26E", inner: "#CDE8F5", core: "#FFFFFF" },
  madder: { ground: "#CBE7F6", outer: "#144A58", inner: "#FFFFFF", core: "#F1C26E" },
};

// small deterministic PRNG (mulberry32)
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One diamond as stacked weft bars with feathered ends. */
function diamondRows(cx: number, cy: number, half: number, row: number, bleed: number, rand: () => number) {
  const bars: string[] = [];
  for (let y = cy - half; y < cy + half; y += row) {
    const w = half - Math.abs(y + row / 2 - cy);
    if (w <= 0) continue;
    const jl = (rand() - 0.5) * bleed * 2;
    const jr = (rand() - 0.5) * bleed * 2;
    const x0 = cx - w + jl;
    const x1 = cx + w + jr;
    bars.push(`M${x0.toFixed(1)} ${y}h${(x1 - x0).toFixed(1)}v${row}h${-(x1 - x0).toFixed(1)}z`);
  }
  return bars.join("");
}

function buildTile(size: number, seed: number) {
  const rand = rng(seed);
  const c = size / 2;
  const row = Math.max(2, Math.round(size / 40));
  const bleed = size * 0.035;
  // main diamond in the centre + quarter diamonds at the corners so the tile repeats seamlessly
  const centres: [number, number][] = [[c, c], [0, 0], [size, 0], [0, size], [size, size]];
  const outer = centres.map(([x, y]) => diamondRows(x, y, size * 0.42, row, bleed, rand)).join("");
  const inner = centres.map(([x, y]) => diamondRows(x, y, size * 0.27, row, bleed * 0.8, rand)).join("");
  const core = centres.map(([x, y]) => diamondRows(x, y, size * 0.1, row, bleed * 0.5, rand)).join("");
  // thin warp threads between motifs
  const warps: string[] = [];
  for (let i = 0; i < 4; i++) {
    const x = (size / 4) * i + size / 8;
    warps.push(`M${x} 0v${size}`);
  }
  return { outer, inner, core, warp: warps.join("") };
}

interface IkatFieldProps {
  tone?: Tone;
  /** tile size in px */
  size?: number;
  seed?: number;
  className?: string;
  /** 0–1, how strongly the motif shows over the ground */
  intensity?: number;
}

const IkatField = ({ tone = "indigo", size = 120, seed = 7, className = "", intensity = 1 }: IkatFieldProps) => {
  const id = useId().replace(/:/g, "");
  const p = PALETTES[tone];
  const t = buildTile(size, seed);
  return (
    <svg aria-hidden="true" focusable="false" className={className} width="100%" height="100%" preserveAspectRatio="none">
      <defs>
        <pattern id={`ikat-${id}`} width={size} height={size} patternUnits="userSpaceOnUse">
          <rect width={size} height={size} fill={p.ground} />
          <g opacity={intensity}>
            <path d={t.warp} stroke={p.inner} strokeOpacity={0.08} strokeWidth={1} />
            <path d={t.outer} fill={p.outer} />
            <path d={t.inner} fill={p.inner} />
            <path d={t.core} fill={p.core} />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#ikat-${id})`} />
    </svg>
  );
};

export default memo(IkatField);
