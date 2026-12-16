// The twelve postcards of the Grand Tour. Each scene is data: a backdrop,
// a palette, themed element pools for sky / middle / foreground bands, and
// how many differences it deals. Elements are scattered with a seeded RNG
// and a minimum spacing so every difference stays findable.
import { mulberry, pick, range } from "./rng.js";

export const SCENES = [
  { id: "kyoto", name: "Kyoto Garden", sub: "Pagoda & cherry blossom", diffs: 9,
    sky: ["cloud", "bird", "kite"], mid: ["blossom", "lantern", "tree", "person"],
    fore: ["flower", "cat", "teapot", "mushroom", "rock", "lantern"],
    palette: ["#f2a7c3", "#e8452c", "#7fb069", "#f7d154", "#c93b5e", "#8e6cc9"] },
  { id: "arctic", name: "Arctic Station", sub: "Penguins & polar research", diffs: 10,
    sky: ["cloud", "bird", "star"], mid: ["igloo", "pine", "flag", "person"],
    fore: ["penguin", "snowman", "rock", "crate", "dog", "lamp"],
    palette: ["#e8572a", "#2ea8a0", "#5b8def", "#f7d154", "#c93b5e", "#7fb069"] },
  { id: "balloons", name: "Balloon Festival", sub: "Dawn launch over the fields", diffs: 11,
    sky: ["balloon", "cloud", "bird", "kite"], mid: ["balloon", "tent", "tree", "flag"],
    fore: ["person", "dog", "crate", "flower", "umbrella", "gift"],
    palette: ["#e8452c", "#ffb02e", "#2ea8a0", "#c93b5e", "#5b8def", "#8e6cc9"] },
  { id: "submarine", name: "Deep-Sea Sub", sub: "Two thousand metres down", diffs: 12,
    sky: ["fish", "turtle", "whale"], mid: ["fish", "coral", "turtle", "star"],
    fore: ["coral", "shell", "rock", "fish", "mushroom", "star"],
    palette: ["#ffb02e", "#ff6b9d", "#2ea8a0", "#c93b5e", "#f7d154", "#8e6cc9"] },
  { id: "western", name: "Western Town", sub: "High noon on main street", diffs: 12,
    sky: ["cloud", "bird", "flag"], mid: ["cactus", "sign", "barrel", "person"],
    fore: ["barrel", "crate", "cactus", "dog", "guitar", "lamp"],
    palette: ["#c96f3b", "#2ea8a0", "#e8452c", "#f7d154", "#7fb069", "#8e6cc9"] },
  { id: "rainforest", name: "Rainforest Falls", sub: "Mist, rainbow & orchids", diffs: 13,
    sky: ["bird", "cloud", "butterfly"], mid: ["tree", "flower", "mushroom", "bird"],
    fore: ["flower", "mushroom", "turtle", "rock", "cat", "sprout"],
    palette: ["#3fae6a", "#ff6b9d", "#ffb02e", "#2ea8a0", "#c93b5e", "#f7d154"] },
  { id: "venice", name: "Venice Canals", sub: "Gondolas at golden hour", diffs: 14,
    sky: ["bird", "cloud", "kite"], mid: ["gondola", "boat", "lamp", "person"],
    fore: ["gondola", "buoy", "cat", "flower", "crate", "lamp"],
    palette: ["#c93b5e", "#2ea8a0", "#ffb02e", "#5b8def", "#e8452c", "#7fb069"] },
  { id: "caravan", name: "Desert Caravan", sub: "Oasis camp at sunset", diffs: 14,
    sky: ["bird", "cloud", "star"], mid: ["camel", "tent", "cactus", "person"],
    fore: ["camel", "barrel", "crate", "teapot", "gift", "rock"],
    palette: ["#e8a24a", "#c93b5e", "#2ea8a0", "#f7d154", "#e8452c", "#8e6cc9"] },
  { id: "cablecar", name: "Alpine Cable Cars", sub: "Above the snow line", diffs: 15,
    sky: ["cablecar", "cloud", "bird"], mid: ["pine", "cablecar", "snowman", "flag"],
    fore: ["pine", "snowman", "person", "dog", "lamp", "crate"],
    palette: ["#e8452c", "#2ea8a0", "#ffb02e", "#5b8def", "#c93b5e", "#7fb069"] },
  { id: "nightmarket", name: "Night Market", sub: "Lanterns & temple fair", diffs: 16,
    sky: ["lantern", "star", "kite"], mid: ["lantern", "person", "drum", "flag"],
    fore: ["lantern", "teapot", "gift", "cat", "drum", "flower"],
    palette: ["#e8452c", "#ffb02e", "#ff6b9d", "#2ea8a0", "#f7d154", "#c93b5e"] },
  { id: "lighthouse", name: "Lighthouse Bay", sub: "Last light over the harbour", diffs: 17,
    sky: ["bird", "cloud", "kite"], mid: ["boat", "buoy", "gull", "flag"],
    fore: ["boat", "buoy", "shell", "crate", "barrel", "cat"],
    palette: ["#e8452c", "#2ea8a0", "#ffb02e", "#5b8def", "#f7d154", "#c93b5e"] },
  { id: "greenhouse", name: "Orbital Greenhouse", sub: "Tomatoes in zero gravity", diffs: 18,
    sky: ["star", "planet", "rocket"], mid: ["sprout", "person", "planet", "star"],
    fore: ["sprout", "watering", "cat", "gift", "mushroom", "flower"],
    palette: ["#3fae6a", "#ff6b9d", "#ffb02e", "#2ea8a0", "#f7d154", "#8e6cc9"] },
];
// A couple of pool names are aliases of painters that already exist.
const ALIAS = { butterfly: "kite", gull: "bird" };

const BANDS = [
  { key: "sky", y0: 46, y1: 156, n: 11, s0: 0.62, s1: 0.95 },
  { key: "mid", y0: 192, y1: 332, n: 16, s0: 0.85, s1: 1.25 },
  { key: "fore", y0: 356, y1: 448, n: 15, s0: 1.0, s1: 1.45 },
];

export function buildElements(scene, seed) {
  const rng = mulberry(seed);
  const els = [];
  for (const band of BANDS) {
    let placed = 0, guard = 0;
    while (placed < band.n && guard++ < 400) {
      const x = range(rng, 44, 596), y = range(rng, band.y0, band.y1);
      if (els.some((e) => Math.hypot(e.x - x, e.y - y) < 56)) continue;
      const kind = ALIAS[pick(rng, scene[band.key])] || pick(rng, scene[band.key]);
      els.push({
        id: els.length, kind, x, y,
        s: range(rng, band.s0, band.s1),
        c: pick(rng, scene.palette),
        flip: rng() < 0.35, band: band.key,
      });
      placed++;
    }
  }
  return els;
}
export const TOTAL_DIFFS = SCENES.reduce((a, s) => a + s.diffs, 0);
