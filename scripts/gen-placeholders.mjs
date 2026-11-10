// Generates 8 forest-toned "light study" placeholders into public/placeholders/.
// They stand in for photography (spec 6.4) and are real <img> files so the LCP behaves like it will
// with a poster. Re-run with `node scripts/gen-placeholders.mjs`. Replace via the CMS media field.
import { mkdirSync, writeFileSync } from "node:fs";

const out = new URL("../public/placeholders/", import.meta.url);
mkdirSync(out, { recursive: true });

const palettes = [
  ["#1f4a36", "#0b1a14", "#c2a15f", "#5b7f57"],
  ["#163527", "#0b1a14", "#b5683c", "#a9bfa3"],
  ["#10261c", "#1f4a36", "#c2a15f", "#b5683c"],
  ["#1f4a36", "#10261c", "#a9bfa3", "#c2a15f"],
  ["#163527", "#0b1a14", "#5b7f57", "#e6ece2"],
  ["#10261c", "#0b1a14", "#b5683c", "#c2a15f"],
  ["#1f4a36", "#163527", "#e6ece2", "#5b7f57"],
  ["#0b1a14", "#1f4a36", "#c2a15f", "#a9bfa3"],
];

let seed = 7;
const rnd = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

palettes.forEach(([a, b, warm, cool], i) => {
  const blobs = Array.from({ length: 9 }, () => {
    const x = Math.round(rnd() * 1600);
    const y = Math.round(rnd() * 1000);
    const rx = Math.round(90 + rnd() * 240);
    const ry = Math.round(60 + rnd() * 160);
    const c = rnd() > 0.45 ? warm : cool;
    const o = (0.1 + rnd() * 0.22).toFixed(2);
    const rot = Math.round(rnd() * 80 - 40);
    return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${o}" transform="rotate(${rot} ${x} ${y})"/>`;
  }).join("");
  // Slatted "light through trunks" bands.
  const bands = Array.from({ length: 7 }, (_, k) => {
    const x = Math.round(120 + k * 220 + rnd() * 60);
    const w = Math.round(14 + rnd() * 50);
    return `<rect x="${x}" y="-50" width="${w}" height="1200" fill="#0b1a14" opacity="${(0.12 + rnd() * 0.18).toFixed(2)}" transform="skewX(-8)"/>`;
  }).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
<filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="55"/></filter>
</defs>
<rect width="1600" height="1000" fill="url(#g)"/>
<g filter="url(#b)">${blobs}</g>
${bands}
</svg>`;
  writeFileSync(new URL(`forest-${i}.svg`, out), svg);
});
console.log("wrote", palettes.length, "placeholders");
