// Generates 8 architectural "light study" placeholders into public/placeholders/ (forest-0..7.svg).
// They stand in for photography until the client supplies it (spec 6.4) and draw on the brand cues in
// spec section 1: arches, teak slats, terracotta brick, dappled courtyard light, a window, a circular
// partition, cane weave and stepped volumes. Real <img> files, so LCP behaves like a real poster.
// Re-run with `node scripts/gen-placeholders.mjs`.
import { mkdirSync, writeFileSync } from "node:fs";

const out = new URL("../public/placeholders/", import.meta.url);
mkdirSync(out, { recursive: true });

const W = 1600;
const H = 1000;
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const r = (a, b) => a + rnd() * (b - a);
const f = (n) => Math.round(n * 10) / 10;

const C = { f950: "#0b1a14", f900: "#10261c", f800: "#163527", f700: "#1f4a36", moss: "#5b7f57", sage: "#a9bfa3", mist: "#e6ece2", bone: "#f4f1e8", clay: "#b5683c", brass: "#c2a15f" };

// Shared finish: soft bloom, film grain, vignette, and a cinematic darkening so white captions stay legible.
const finish = (id) => `
<rect width="${W}" height="${H}" fill="url(#vig${id})"/>
<rect width="${W}" height="${H}" filter="url(#grain)" opacity=".5" style="mix-blend-mode:overlay"/>`;

const defs = (id, extra = "") => `<defs>
<radialGradient id="vig${id}" cx="50%" cy="46%" r="75%"><stop offset=".45" stop-color="#0b1a14" stop-opacity="0"/><stop offset="1" stop-color="#0b1a14" stop-opacity=".62"/></radialGradient>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="${id}" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .55 0"/></filter>
<filter id="b6"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="b14"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="b40"><feGaussianBlur stdDeviation="40"/></filter>
${extra}</defs>`;

const wrap = (id, body, extra) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${defs(id, extra)}${body}${finish(id)}</svg>`;

// A leaf-shaped shadow (pointed ellipse) at a position, size and rotation.
const leaf = (x, y, s, rot, fill, op) =>
  `<path d="M0 0C${f(s * 0.45)} ${f(-s * 0.35)} ${f(s * 0.95)} ${f(-s * 0.2)} ${f(s)} 0C${f(s * 0.95)} ${f(s * 0.2)} ${f(s * 0.45)} ${f(s * 0.35)} 0 0Z" fill="${fill}" opacity="${op}" transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})"/>`;

/* 0: Arcade. Terracotta plaster arches opening onto a lit garden. */
function arcade() {
  const n = 4;
  const aw = 270;
  const gap = 120;
  const x0 = (W - (n * aw + (n - 1) * gap)) / 2;
  const top = 190;
  const base = 720;
  const arches = Array.from({ length: n }, (_, i) => {
    const x = x0 + i * (aw + gap);
    const sp = top + aw / 2;
    const d = `M${x} ${base}V${sp}A${aw / 2} ${aw / 2} 0 0 1 ${x + aw} ${sp}V${base}Z`;
    return `<path d="${d}" fill="url(#in)"/>
<ellipse cx="${x + aw / 2 + r(-30, 30)}" cy="${base - 90}" rx="${aw * 0.38}" ry="120" fill="#e9d9a8" opacity=".5" filter="url(#b40)"/>
<path d="${d}" fill="none" stroke="#2a1208" stroke-opacity=".35" stroke-width="10"/>`;
  }).join("");
  const sun = Array.from({ length: n }, (_, i) => {
    const x = x0 + i * (aw + gap);
    return `<path d="M${x - 20} ${base}L${x + aw - 260 + 120} ${base + 270}L${x + aw + 40} ${base + 270}L${x + aw + 90} ${base}Z" fill="#f4e3b6" opacity=".34" filter="url(#b14)"/>`;
  }).join("");
  return wrap(
    0,
    `<rect width="${W}" height="${H}" fill="url(#wall)"/>
<rect x="0" y="${base}" width="${W}" height="${H - base}" fill="url(#floor)"/>
${arches}${sun}
<rect y="${base - 6}" width="${W}" height="10" fill="#1a0b05" opacity=".35" filter="url(#b6)"/>`,
    `<linearGradient id="wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9a5632"/><stop offset=".55" stop-color="#b5683c"/><stop offset="1" stop-color="#7a3f22"/></linearGradient>
<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e4a32"/><stop offset="1" stop-color="#2a1a10"/></linearGradient>
<linearGradient id="in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1a14"/><stop offset=".55" stop-color="#1f4a36"/><stop offset="1" stop-color="#6f8f55"/></linearGradient>`,
  );
}

/* 1: Teak slat screen, backlit, striping the floor with light. */
function slats() {
  const sw = 46;
  const gap = 26;
  const n = Math.ceil(W / (sw + gap)) + 1;
  const hz = 640;
  let body = `<rect width="${W}" height="${H}" fill="url(#glow)"/>`;
  for (let i = 0; i < n; i++) {
    const x = i * (sw + gap) - 20;
    const tone = ["#7a4a28", "#8a5a34", "#6c3f22", "#94623a"][Math.floor(rnd() * 4)];
    body += `<rect x="${x}" y="0" width="${sw}" height="${hz}" fill="${tone}"/><rect x="${x}" y="0" width="${f(sw * 0.22)}" height="${hz}" fill="#fff" opacity=".1"/><rect x="${x + sw - 8}" y="0" width="8" height="${hz}" fill="#000" opacity=".28"/>`;
  }
  body += `<rect y="${hz}" width="${W}" height="${H - hz}" fill="url(#fl)"/>`;
  for (let i = 0; i < n; i++) {
    const x = i * (sw + gap) + sw - 20;
    body += `<path d="M${x} ${hz}L${x + gap} ${hz}L${x + gap + 210} ${H}L${x + 150} ${H}Z" fill="#f6e2ae" opacity=".3" filter="url(#b6)"/>`;
  }
  body += `<rect y="0" width="${W}" height="${hz}" fill="#0b1a14" opacity=".18"/>`;
  return wrap(
    1,
    body,
    `<radialGradient id="glow" cx="55%" cy="40%" r="70%"><stop offset="0" stop-color="#ffe9b0"/><stop offset="1" stop-color="#b57a3a"/></radialGradient>
<linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2616"/><stop offset="1" stop-color="#150d07"/></linearGradient>`,
  );
}

/* 2: Terracotta brick wall with light rolling across it and a leaf shadow. */
function brick() {
  const bw = 118;
  const bh = 44;
  let bricks = "";
  for (let row = 0; row * bh < H + bh; row++) {
    const off = row % 2 ? -bw / 2 : 0;
    for (let x = off; x < W; x += bw) {
      const t = rnd();
      const fill = t < 0.3 ? "#a85a33" : t < 0.6 ? "#b86a3e" : t < 0.85 ? "#9a4f2c" : "#c4784a";
      bricks += `<rect x="${f(x + 2)}" y="${row * bh + 2}" width="${bw - 4}" height="${bh - 4}" fill="${fill}"/>`;
    }
  }
  let leaves = "";
  for (let i = 0; i < 26; i++) leaves += leaf(r(900, 1500), r(60, 520) + i * 6, r(90, 210), r(-70, 70), "#1a0a05", r(0.16, 0.3));
  for (let i = 0; i < 18; i++) leaves += leaf(r(1000, 1550), r(150, 560), r(60, 150), r(100, 260), "#1a0a05", r(0.12, 0.24));
  return wrap(
    2,
    `<rect width="${W}" height="${H}" fill="#3a1d0e"/>${bricks}
<rect width="${W}" height="${H}" fill="url(#sweep)"/>
<g filter="url(#b6)">${leaves}</g>
<rect y="760" width="${W}" height="240" fill="url(#gnd)"/>`,
    `<linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0.35"><stop offset="0" stop-color="#1a0a05" stop-opacity=".62"/><stop offset=".38" stop-color="#ffd9a0" stop-opacity=".34"/><stop offset=".62" stop-color="#ffd9a0" stop-opacity=".12"/><stop offset="1" stop-color="#1a0a05" stop-opacity=".55"/></linearGradient>
<linearGradient id="gnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0a05" stop-opacity="0"/><stop offset="1" stop-color="#0b1a14" stop-opacity=".92"/></linearGradient>`,
  );
}

/* 3: Courtyard: tree shadows dappling a pale wall, a dark doorway to the garden. */
function courtyard() {
  let leaves = "";
  for (let i = 0; i < 90; i++) leaves += leaf(r(-40, W), r(-20, 760), r(50, 170), r(0, 360), "#10261c", r(0.14, 0.42));
  const doorX = 1010;
  return wrap(
    3,
    `<rect width="${W}" height="${H}" fill="url(#wall)"/>
<g filter="url(#b6)">${leaves}</g>
<rect x="${doorX}" y="210" width="300" height="560" rx="150" fill="url(#door)"/>
<rect x="${doorX}" y="210" width="300" height="560" rx="150" fill="none" stroke="#10261c" stroke-opacity=".5" stroke-width="12"/>
<rect y="770" width="${W}" height="230" fill="url(#flr)"/>
${Array.from({ length: 8 }, (_, i) => `<path d="M${i * 230 - 40} 770L${i * 360 - 300} ${H}" stroke="#2a2418" stroke-opacity=".35" stroke-width="3"/>`).join("")}
<g filter="url(#b14)">${Array.from({ length: 14 }, () => leaf(r(0, W), r(800, 980), r(80, 200), r(0, 360), "#fff4d0", r(0.1, 0.26))).join("")}</g>`,
    `<linearGradient id="wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9e0c9"/><stop offset="1" stop-color="#bdb394"/></linearGradient>
<linearGradient id="door" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1a14"/><stop offset="1" stop-color="#5b7f57"/></linearGradient>
<linearGradient id="flr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8c8468"/><stop offset="1" stop-color="#2e2a1c"/></linearGradient>`,
  );
}

/* 4: Window light: a mullioned window throws a light parallelogram across a dark room; a plant in the corner. */
function windowLight() {
  const wx = 560;
  const wy = 110;
  const ww = 520;
  const wh = 520;
  let plant = "";
  for (let i = 0; i < 16; i++) plant += leaf(210 + r(-30, 30), 900, r(120, 260), r(-125, -55), "#0b1a14", 0.95);
  return wrap(
    4,
    `<rect width="${W}" height="${H}" fill="url(#room)"/>
<path d="M${wx + 20} ${wy + wh}L${wx + ww - 20} ${wy + wh}L${wx + ww + 520} ${H}L${wx - 260} ${H}Z" fill="#fff0c8" opacity=".42" filter="url(#b14)"/>
<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="url(#sun)"/>
<g fill="#10261c"><rect x="${wx - 14}" y="${wy - 14}" width="${ww + 28}" height="14"/><rect x="${wx - 14}" y="${wy + wh}" width="${ww + 28}" height="14"/><rect x="${wx - 14}" y="${wy}" width="14" height="${wh}"/><rect x="${wx + ww}" y="${wy}" width="14" height="${wh}"/><rect x="${wx + ww / 2 - 6}" y="${wy}" width="12" height="${wh}"/><rect x="${wx}" y="${wy + wh / 2 - 6}" width="${ww}" height="12"/></g>
<ellipse cx="${wx + ww / 2}" cy="${wy + wh / 2}" rx="${ww * 0.9}" ry="${wh * 0.9}" fill="#ffe8b0" opacity=".22" filter="url(#b40)"/>
<g>${plant}</g>
<rect x="1060" y="760" width="420" height="40" fill="#050d09" opacity=".9"/><rect x="1090" y="800" width="26" height="200" fill="#050d09" opacity=".9"/><rect x="1430" y="800" width="26" height="200" fill="#050d09" opacity=".9"/>`,
    `<linearGradient id="room" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#163527"/><stop offset="1" stop-color="#050d09"/></linearGradient>
<radialGradient id="sun" cx="50%" cy="60%" r="70%"><stop offset="0" stop-color="#fffbe6"/><stop offset="1" stop-color="#f1c97a"/></radialGradient>`,
  );
}

/* 5: Circular partition: a lit circular opening ringed by radial brass fins, on a sage wall. */
function circle() {
  const cx = 800;
  const cy = 470;
  const R = 330;
  let fins = "";
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    fins += `<line x1="${f(cx + Math.cos(a) * (R * 0.42))}" y1="${f(cy + Math.sin(a) * (R * 0.42))}" x2="${f(cx + Math.cos(a) * R)}" y2="${f(cy + Math.sin(a) * R)}" stroke="#c2a15f" stroke-width="5" stroke-opacity=".85"/>`;
  }
  return wrap(
    5,
    `<rect width="${W}" height="${H}" fill="url(#wall)"/>
<circle cx="${cx + 26}" cy="${cy + 30}" r="${R + 30}" fill="#0b1a14" opacity=".32" filter="url(#b14)"/>
<circle cx="${cx}" cy="${cy}" r="${R + 22}" fill="#c2a15f"/><circle cx="${cx}" cy="${cy}" r="${R + 8}" fill="#0b1a14"/>
<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#lit)"/>
<g>${fins}</g><circle cx="${cx}" cy="${cy}" r="${R * 0.42}" fill="none" stroke="#c2a15f" stroke-width="6"/>
<circle cx="${cx}" cy="${cy}" r="${R * 0.2}" fill="#fff6d8" opacity=".9" filter="url(#b14)"/>
<rect y="800" width="${W}" height="200" fill="url(#fl)"/>`,
    `<linearGradient id="wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8fa88a"/><stop offset="1" stop-color="#3f5f48"/></linearGradient>
<radialGradient id="lit" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#e9e3b8"/><stop offset=".6" stop-color="#6f8f55"/><stop offset="1" stop-color="#163527"/></radialGradient>
<linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1a14" stop-opacity=".1"/><stop offset="1" stop-color="#0b1a14" stop-opacity=".85"/></linearGradient>`,
  );
}

/* 6: Cane weave panel in a teak frame with a glowing pendant. */
function cane() {
  return wrap(
    6,
    `<rect width="${W}" height="${H}" fill="url(#bg)"/>
<rect x="250" y="150" width="1100" height="700" fill="#4a2e18"/>
<rect x="290" y="190" width="1020" height="620" fill="url(#weave)"/>
<rect x="290" y="190" width="1020" height="620" fill="url(#shade)"/>
<line x1="800" y1="0" x2="800" y2="360" stroke="#050d09" stroke-width="4"/>
<circle cx="800" cy="410" r="70" fill="#fff0c0"/><circle cx="800" cy="410" r="260" fill="#ffd98a" opacity=".5" filter="url(#b40)"/>
<path d="M730 400A70 70 0 0 1 870 400Z" fill="#2a1a0e"/>
<rect y="850" width="${W}" height="150" fill="#050d09" opacity=".6"/>`,
    `<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#163527"/><stop offset="1" stop-color="#050d09"/></linearGradient>
<pattern id="weave" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="34" height="34" fill="#c9a266"/><rect width="17" height="34" fill="#a97f45"/><rect width="34" height="17" fill="#b88c50" opacity=".8"/><path d="M0 17H34M17 0V34" stroke="#6b4a24" stroke-width="2"/></pattern>
<radialGradient id="shade" cx="50%" cy="22%" r="85%"><stop offset="0" stop-color="#fff0b0" stop-opacity=".55"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>`,
  );
}

/* 7: Stepped volumes: layered terraces catching a shaft of light. */
function steps() {
  const n = 7;
  let body = `<rect width="${W}" height="${H}" fill="url(#sky)"/>`;
  for (let i = 0; i < n; i++) {
    const y = 330 + i * 98;
    const x = 120 + i * 140;
    const tone = ["#c98d5a", "#b5683c", "#9a5632", "#7a4426", "#5e331c", "#44240f", "#2f180a"][i];
    body += `<rect x="${x}" y="${y}" width="${W - x + 40}" height="${H - y + 40}" fill="${tone}"/><rect x="${x}" y="${y}" width="${W - x + 40}" height="16" fill="#ffe2b0" opacity=".5"/><rect x="${x}" y="${y + 16}" width="12" height="82" fill="#000" opacity=".25"/>`;
  }
  body += `<path d="M180 0L760 0L1380 ${H}L520 ${H}Z" fill="#ffe9b8" opacity=".24" filter="url(#b14)"/>`;
  body += `<g filter="url(#b6)">${Array.from({ length: 22 }, () => leaf(r(100, 700), r(60, 420), r(80, 190), r(-40, 70), "#0b1a14", r(0.5, 0.9))).join("")}</g>`;
  return wrap(
    7,
    body,
    `<linearGradient id="sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1d7a0"/><stop offset="1" stop-color="#5b7f57"/></linearGradient>`,
  );
}

[arcade, slats, brick, courtyard, windowLight, circle, cane, steps].forEach((fn, i) => {
  seed = 11 + i * 97;
  writeFileSync(new URL(`forest-${i}.svg`, out), fn());
});
console.log("wrote 8 architectural placeholders");
