// Difference dealing: choose elements, mutate them on the right panel only.
// Kinds: vanished, recoloured, resized, flipped, shifted, and a surprise
// extra guest. Every mutation is big enough to spot at panel size, and the
// hit radius forgives near-misses.
import { mulberry, pick, shuffle } from "./rng.js";

const KINDS = ["vanish", "recolour", "resize", "flip", "shift", "extra"];
const NAMES = {
  vanish: "Something vanished", recolour: "A colour changed", resize: "It grew or shrank",
  flip: "It turned around", shift: "It moved house", extra: "An extra guest appeared",
};

export function dealDifferences(scene, elements, seed, count) {
  const rng = mulberry(seed ^ 0x9e3779b9);
  const candidates = shuffle(rng, elements.filter((e) => e.band !== "sky" || rng() < 0.7));
  const chosen = [];
  for (const el of candidates) {
    if (chosen.length >= count) break;
    if (chosen.some((d) => Math.hypot(d.x - el.x, d.y - el.y) < 74)) continue;
    chosen.push(el);
  }
  // Top up without the spacing rule if a crowded scene starved the deal.
  for (const el of candidates) {
    if (chosen.length >= count) break;
    if (!chosen.includes(el)) chosen.push(el);
  }
  return chosen.map((el, i) => {
    let kind = KINDS[i % KINDS.length];
    if (kind === "flip" && (el.kind === "star" || el.kind === "cloud" || el.kind === "rock")) kind = "recolour";
    const d = { id: i, elId: el.id, kind, x: el.x, y: el.y, r: 34 * el.s + 12, found: false, label: NAMES[kind] };
    if (kind === "recolour") {
      const others = scene.palette.filter((c) => c !== el.c);
      d.newColour = pick(rng, others);
    }
    if (kind === "resize") d.newScale = el.s * (rng() < 0.5 ? 0.55 : 1.65);
    if (kind === "shift") { d.dx = (rng() < 0.5 ? -1 : 1) * (30 + rng() * 16); d.dy = (rng() < 0.5 ? -1 : 1) * (10 + rng() * 14); d.x += d.dx / 2; }
    if (kind === "extra") {
      d.extra = {
        id: 900 + i, kind: pick(rng, scene.fore), x: el.x + 40, y: el.y + 6,
        s: el.s * 0.95, c: pick(rng, scene.palette), flip: rng() < 0.5, band: el.band,
      };
      d.x = d.extra.x; d.y = d.extra.y;
    }
    return d;
  });
}

// The right panel's element list: base elements with mutations applied.
export function mutatedElements(elements, diffs) {
  const byId = new Map(diffs.map((d) => [d.elId, d]));
  const out = [];
  for (const el of elements) {
    const d = byId.get(el.id);
    if (!d) { out.push(el); continue; }
    if (d.kind === "vanish") continue;
    const copy = { ...el };
    if (d.kind === "recolour") copy.c = d.newColour;
    if (d.kind === "resize") copy.s = d.newScale;
    if (d.kind === "flip") copy.flip = !el.flip;
    if (d.kind === "shift") { copy.x += d.dx; copy.y += d.dy; }
    out.push(copy);
    if (d.kind === "extra") out.push(d.extra);
  }
  return out;
}

export function hitTest(diffs, x, y) {
  let best = null, bestDist = Infinity;
  for (const d of diffs) {
    if (d.found) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist < d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  return best;
}
