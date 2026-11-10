/**
 * Hand-inked botanical line art (spec 4.4.5): 1px brass strokes that draw themselves in on scroll
 * (data-reveal="draw", see Motion.tsx). Paths are generated from a seeded generator so each sprig is
 * slightly irregular rather than icon-perfect. Kinds: fern, palm, olive, leaf, reed (5 of 5-8).
 */
type Kind = "fern" | "palm" | "olive" | "leaf" | "reed";
type Pt = [number, number];

const mulberry = (a: number) => () => {
  a |= 0;
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const f = (n: number) => n.toFixed(1);
const bez = (p0: Pt, p1: Pt, p2: Pt, t: number): Pt => [
  (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t ** 2 * p2[0],
  (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t ** 2 * p2[1],
];
const tan = (p0: Pt, p1: Pt, p2: Pt, t: number): Pt => {
  const dx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
  const dy = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
  const l = Math.hypot(dx, dy) || 1;
  return [dx / l, dy / l];
};

/** A stem (quadratic) with paired leaflets along it. */
function frond(p0: Pt, p1: Pt, p2: Pt, n: number, maxLen: number, rnd: () => number): string[] {
  const out = [`M${f(p0[0])} ${f(p0[1])}Q${f(p1[0])} ${f(p1[1])} ${f(p2[0])} ${f(p2[1])}`];
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1);
    const p = bez(p0, p1, p2, t);
    const d = tan(p0, p1, p2, t);
    const nrm: Pt = [-d[1], d[0]];
    const len = maxLen * (1 - t * 0.85) * (0.85 + rnd() * 0.3);
    for (const s of [1, -1]) {
      const e: Pt = [p[0] + (nrm[0] * s * len + d[0] * len * 0.55), p[1] + (nrm[1] * s * len + d[1] * len * 0.55)];
      const c: Pt = [
        p[0] + nrm[0] * s * len * 0.55 + d[0] * len * 0.05 + (rnd() - 0.5) * 3,
        p[1] + nrm[1] * s * len * 0.55 + d[1] * len * 0.05 + (rnd() - 0.5) * 3,
      ];
      out.push(`M${f(p[0])} ${f(p[1])}Q${f(c[0])} ${f(c[1])} ${f(e[0])} ${f(e[1])}`);
    }
  }
  return out;
}

function build(kind: Kind, seed: number): { box: string; paths: string[] } {
  const rnd = mulberry(seed);
  switch (kind) {
    case "fern":
      return {
        box: "0 0 200 400",
        paths: frond([100, 392], [100 + 36 + rnd() * 14, 220], [112, 18], 17, 62, rnd),
      };
    case "palm": {
      const paths: string[] = [];
      const angles = [-72, -48, -24, 0, 24, 48, 72];
      for (const a of angles) {
        const r = (a * Math.PI) / 180;
        const dir: Pt = [Math.sin(r), -Math.cos(r)];
        const base: Pt = [150, 392];
        const len = 230 + rnd() * 40 - Math.abs(a) * 0.5;
        const c: Pt = [base[0] + dir[0] * len * 0.55, base[1] + dir[1] * len * 0.55];
        const e: Pt = [base[0] + dir[0] * len, base[1] + dir[1] * len + Math.abs(a) * 0.9];
        paths.push(...frond(base, c, e, 9, 34, rnd));
      }
      return { box: "0 0 300 400", paths };
    }
    case "olive": {
      const p0: Pt = [30, 380];
      const p1: Pt = [70, 150];
      const p2: Pt = [150, 20];
      const paths = [`M${p0[0]} ${p0[1]}Q${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]}`];
      const n = 11;
      for (let i = 1; i <= n; i++) {
        const t = i / (n + 1);
        const p = bez(p0, p1, p2, t);
        const d = tan(p0, p1, p2, t);
        const s = i % 2 ? 1 : -1;
        const nrm: Pt = [-d[1] * s, d[0] * s];
        const L = 38 - t * 12 + rnd() * 6;
        const e: Pt = [p[0] + nrm[0] * L + d[0] * L * 0.5, p[1] + nrm[1] * L + d[1] * L * 0.5];
        const m: Pt = [(p[0] + e[0]) / 2, (p[1] + e[1]) / 2];
        const w = L * 0.26;
        const o: Pt = [-(e[1] - p[1]) / L, (e[0] - p[0]) / L];
        paths.push(
          `M${f(p[0])} ${f(p[1])}Q${f(m[0] + o[0] * w)} ${f(m[1] + o[1] * w)} ${f(e[0])} ${f(e[1])}Q${f(m[0] - o[0] * w)} ${f(m[1] - o[1] * w)} ${f(p[0])} ${f(p[1])}`,
        );
      }
      return { box: "0 0 200 400", paths };
    }
    case "leaf": {
      const paths = [
        "M100 392C14 326 6 170 100 22C194 170 186 326 100 392Z",
        "M100 392L100 40",
      ];
      for (let i = 0; i < 7; i++) {
        const y = 340 - i * 40;
        const w = 62 - i * 5 + rnd() * 6;
        paths.push(`M100 ${y}Q${f(100 + w * 0.5)} ${f(y - 8)} ${f(100 + w)} ${f(y - 34)}`);
        paths.push(`M100 ${y}Q${f(100 - w * 0.5)} ${f(y - 8)} ${f(100 - w)} ${f(y - 34)}`);
      }
      return { box: "0 0 200 400", paths };
    }
    case "reed": {
      const paths: string[] = [];
      for (let i = 0; i < 7; i++) {
        const x = 40 + i * 20 + rnd() * 8;
        const bend = (rnd() - 0.5) * 90;
        const top = 30 + rnd() * 140;
        paths.push(`M${f(x)} 394Q${f(x + bend * 0.4)} ${f(top + 150)} ${f(x + bend)} ${f(top)}`);
      }
      return { box: "0 0 200 400", paths };
    }
  }
}

export default function Sprig({
  kind,
  seed = 3,
  className = "",
  flip,
}: {
  kind: Kind;
  seed?: number;
  className?: string;
  flip?: boolean;
}) {
  const { box, paths } = build(kind, seed);
  return (
    <svg
      viewBox={box}
      aria-hidden="true"
      focusable="false"
      data-reveal="draw"
      className={`pointer-events-none text-brass-400 ${className}`}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      fill="none"
      stroke="currentColor"
      strokeWidth={1}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths.map((d, i) => (
        <path key={i} d={d} vectorEffect="non-scaling-stroke" opacity={0.7} />
      ))}
    </svg>
  );
}
