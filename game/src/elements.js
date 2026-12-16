// Element painters: every small thing that can hide a difference.
// Each painter draws centred on (0,0) inside a roughly 44x44 box, scaled by s.
// Colour c is the element's main colour; dark/light shades derive from it.
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
  return `rgb(${r},${g},${b})`;
}
function circ(g, x, y, r, fill) { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
function ell(g, x, y, rx, ry, fill) { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }
function rect(g, x, y, w, h, fill) { g.fillStyle = fill; g.fillRect(x, y, w, h); }
function tri(g, x1, y1, x2, y2, x3, y3, fill) {
  g.fillStyle = fill; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.closePath(); g.fill();
}
function line(g, x1, y1, x2, y2, stroke, w = 2.4) {
  g.strokeStyle = stroke; g.lineWidth = w; g.lineCap = "round";
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
}
const INK = "rgba(38,32,54,.55)";
function outline(g) { g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke(); }

const PAINTERS = {
  tree(g, c) {
    rect(g, -2.5, 2, 5, 16, "#7a4a2b");
    circ(g, 0, -10, 14, c); circ(g, -11, -2, 10, shade(c, 0.85)); circ(g, 11, -2, 10, shade(c, 1.12));
    circ(g, -6, -12, 2.6, "#e8452c"); circ(g, 7, -6, 2.6, "#e8452c"); circ(g, 1, -18, 2.6, "#ffb02e");
  },
  pine(g, c) {
    rect(g, -2.5, 8, 5, 11, "#6b3f24");
    tri(g, 0, -24, -15, 2, 15, 2, c); tri(g, 0, -14, -12, 10, 12, 10, shade(c, 0.85));
    circ(g, 0, -24, 3, "#ffd94d");
  },
  blossom(g, c) {
    line(g, 0, 18, -3, -2, "#5d3a26", 4); line(g, -3, -2, -13, -12, "#5d3a26", 3); line(g, -3, -2, 10, -14, "#5d3a26", 3);
    circ(g, -14, -14, 10, c); circ(g, 11, -16, 11, shade(c, 1.1)); circ(g, -1, -22, 10, shade(c, 0.92));
    circ(g, -14, -14, 2.2, "#fff"); circ(g, 11, -16, 2.2, "#fff");
  },
  lantern(g, c) {
    line(g, 0, -22, 0, -13, INK, 2);
    ell(g, 0, 0, 12, 14, c); ell(g, 0, 0, 6.5, 14, shade(c, 1.18));
    rect(g, -5, -16, 10, 4, "#3a2c1c"); rect(g, -5, 12, 10, 4, "#3a2c1c");
    line(g, 0, 16, 0, 23, "#e8452c", 2.6); circ(g, 0, 0, 3.4, "rgba(255,240,180,.95)");
  },
  flower(g, c) {
    line(g, 0, 18, 0, 0, "#2e7d4f", 3);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; circ(g, Math.cos(a) * 8, -8 + Math.sin(a) * 8, 6, c); }
    circ(g, 0, -8, 5, "#ffd94d");
    ell(g, -7, 10, 7, 3.4, "#3fae6a"); ell(g, 7, 13, 7, 3.4, "#2e7d4f");
  },
  mushroom(g, c) {
    rect(g, -5, 0, 10, 15, "#f3e5cf");
    g.fillStyle = c; g.beginPath(); g.arc(0, 1, 16, Math.PI, 0); g.closePath(); g.fill(); outline(g);
    circ(g, -8, -7, 3, "#fff"); circ(g, 5, -11, 3.6, "#fff"); circ(g, 10, -4, 2.4, "#fff");
  },
  rock(g, c) {
    g.fillStyle = c; g.beginPath();
    g.moveTo(-17, 13); g.lineTo(-11, -6); g.lineTo(2, -14); g.lineTo(15, -4); g.lineTo(17, 13); g.closePath(); g.fill(); outline(g);
    tri(g, 2, -14, 15, -4, 4, 6, shade(c, 1.15));
  },
  cloud(g, c) {
    ell(g, 0, 4, 19, 9, c); circ(g, -10, -2, 10, c); circ(g, 4, -6, 12, c); circ(g, 14, -1, 8, shade(c, 0.94));
  },
  bird(g, c) {
    ell(g, 0, 2, 13, 8, c); circ(g, 11, -5, 6.5, shade(c, 1.1));
    tri(g, 16, -6, 24, -3, 16, -1, "#ffb02e");
    ell(g, -3, 0, 8, 4.6, shade(c, 0.78)); tri(g, -12, 2, -22, -4, -20, 7, shade(c, 0.85));
    circ(g, 12.5, -6.5, 1.7, "#22223a");
  },
  star(g, c) {
    g.fillStyle = c; g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6.5 : 15;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.closePath(); g.fill(); outline(g);
  },
  fish(g, c) {
    ell(g, 0, 0, 16, 9, c); tri(g, -14, 0, -24, -9, -24, 9, shade(c, 0.8));
    tri(g, -2, -8, 5, -15, 8, -7, shade(c, 1.15));
    circ(g, 9, -2.5, 2.2, "#22223a"); line(g, 3, -7, 3, 7, shade(c, 0.75), 2.4);
  },
  boat(g, c) {
    tri(g, -20, 6, 20, 6, 13, 17, shade(c, 0.8)); rect(g, -20, 3, 40, 4.5, c);
    line(g, 0, 4, 0, -22, "#6b3f24", 3);
    tri(g, 1.5, -21, 1.5, 1, 16, 1, "#fff6e8"); tri(g, -1.5, -17, -1.5, 1, -12, 1, shade(c, 1.25));
    tri(g, 0, -22, 10, -19, 0, -16, "#e8452c");
  },
  tent(g, c) {
    tri(g, 0, -18, -21, 16, 21, 16, c); tri(g, 0, -18, 0, 16, 21, 16, shade(c, 0.85));
    tri(g, 0, -4, -8, 16, 8, 16, "#33334d"); line(g, 0, -18, 0, -25, INK, 2);
    tri(g, 0, -25, 11, -22, 0, -19, "#ffd94d");
  },
  cactus(g, c) {
    rect(g, -5, -20, 10, 38, c);
    g.strokeStyle = c; g.lineWidth = 7; g.lineCap = "round";
    g.beginPath(); g.moveTo(-5, -4); g.lineTo(-14, -4); g.lineTo(-14, -14); g.stroke();
    g.beginPath(); g.moveTo(5, 4); g.lineTo(14, 4); g.lineTo(14, -7); g.stroke();
    circ(g, 0, -22, 4.4, "#ff6b9d");
  },
  barrel(g, c) {
    rect(g, -11, -15, 22, 32, c); ell(g, 0, -15, 11, 4, shade(c, 1.18));
    rect(g, -11, -6, 22, 3.4, "#4a3220"); rect(g, -11, 7, 22, 3.4, "#4a3220");
  },
  crate(g, c) {
    rect(g, -15, -13, 30, 28, c);
    g.strokeStyle = shade(c, 0.7); g.lineWidth = 3; g.strokeRect(-15, -13, 30, 28);
    line(g, -15, -13, 15, 15, shade(c, 0.7), 2.6); line(g, 15, -13, -15, 15, shade(c, 0.7), 2.6);
  },
  flag(g, c) {
    line(g, -10, 19, -10, -20, "#8a6a4a", 3.4);
    g.fillStyle = c; g.beginPath(); g.moveTo(-10, -20); g.quadraticCurveTo(4, -24, 17, -18);
    g.quadraticCurveTo(4, -12, -10, -8); g.closePath(); g.fill();
    circ(g, 3, -16, 3.2, "#fff");
  },
  balloon(g, c) {
    ell(g, 0, -9, 14, 16, c); ell(g, 0, -9, 6, 16, shade(c, 1.2));
    line(g, -8, 4, -5, 13, INK, 1.8); line(g, 8, 4, 5, 13, INK, 1.8);
    rect(g, -6, 13, 12, 9, "#a06a3a");
  },
  umbrella(g, c) {
    g.fillStyle = c; g.beginPath(); g.arc(0, 2, 20, Math.PI, 0); g.closePath(); g.fill(); outline(g);
    tri(g, 0, -18, -20, 2, -7, 2, shade(c, 1.18)); tri(g, 0, -18, 7, 2, 20, 2, shade(c, 0.85));
    line(g, 0, 2, 0, 17, "#6b3f24", 3); circ(g, 0, -20, 2.6, "#ffd94d");
  },
  person(g, c) {
    circ(g, 0, -15, 7, "#f2c29b");
    g.fillStyle = c; g.beginPath(); g.arc(0, -17, 7.4, Math.PI, 0); g.closePath(); g.fill();
    rect(g, -7, -8, 14, 15, c);
    line(g, -7, -5, -14, 4, shade(c, 0.9), 4.4); line(g, 7, -5, 14, 4, shade(c, 0.9), 4.4);
    line(g, -4, 7, -5, 19, "#3a3a5c", 4.6); line(g, 4, 7, 6, 19, "#3a3a5c", 4.6);
  },
  cat(g, c) {
    ell(g, 0, 7, 13, 9, c); circ(g, 10, -3, 8, shade(c, 1.08));
    tri(g, 4, -9, 6, -17, 10, -10, c); tri(g, 12, -10, 16, -17, 17, -8, c);
    g.strokeStyle = shade(c, 0.85); g.lineWidth = 4; g.lineCap = "round";
    g.beginPath(); g.moveTo(-12, 6); g.quadraticCurveTo(-21, 0, -18, -10); g.stroke();
    circ(g, 12.5, -4, 1.6, "#22223a");
  },
  dog(g, c) {
    ell(g, -1, 4, 15, 9, c); circ(g, 13, -4, 8, shade(c, 1.08));
    ell(g, 9, -8, 4, 8, shade(c, 0.75)); ell(g, 19, -1, 5, 3.6, shade(c, 1.15));
    line(g, -15, 0, -22, -9, shade(c, 0.9), 4.4);
    line(g, -9, 11, -9, 19, shade(c, 0.9), 4.4); line(g, 7, 11, 7, 19, shade(c, 0.9), 4.4);
    circ(g, 15, -6, 1.7, "#22223a");
  },
  lamp(g, c) {
    line(g, 0, 19, 0, -8, "#33334d", 3.6);
    tri(g, 0, -21, -10, -8, 10, -8, "#33334d");
    circ(g, 0, -3, 6.4, c); circ(g, 0, -3, 11, "rgba(255,220,120,.28)");
    rect(g, -7, 17, 14, 3.6, "#33334d");
  },
  sign(g, c) {
    rect(g, -2.4, -2, 4.8, 21, "#7a4a2b");
    rect(g, -17, -18, 34, 17, c);
    g.strokeStyle = shade(c, 0.7); g.lineWidth = 2.4; g.strokeRect(-17, -18, 34, 17);
    tri(g, -9, -9.5, 6, -9.5, 6, -13, "#fff6e8"); tri(g, 6, -6, -9, -6, -9, -9.5, "#fff6e8");
  },
  coral(g, c) {
    g.strokeStyle = c; g.lineWidth = 6; g.lineCap = "round";
    g.beginPath(); g.moveTo(0, 17); g.lineTo(0, -8); g.stroke();
    g.lineWidth = 4.6;
    g.beginPath(); g.moveTo(0, 2); g.quadraticCurveTo(-11, -2, -13, -13); g.stroke();
    g.beginPath(); g.moveTo(0, -2); g.quadraticCurveTo(11, -6, 12, -17); g.stroke();
    circ(g, 0, -10, 3.6, shade(c, 1.25)); circ(g, -13, -15, 3.2, shade(c, 1.25)); circ(g, 12, -19, 3.2, shade(c, 1.25));
  },
  shell(g, c) {
    g.fillStyle = c; g.beginPath(); g.arc(0, 8, 16, Math.PI, 0); g.closePath(); g.fill(); outline(g);
    for (let i = -2; i <= 2; i++) line(g, 0, 8, i * 7, -6 + Math.abs(i) * 2.4, shade(c, 0.78), 2.2);
    ell(g, 0, 10, 9, 4, shade(c, 1.15));
  },
  buoy(g, c) {
    tri(g, 0, -19, -11, 12, 11, 12, c); rect(g, -7.4, -4, 14.8, 6, "#fff6e8");
    circ(g, 0, -21, 3.4, "#ffd94d"); ell(g, 0, 15, 15, 3.6, "rgba(255,255,255,.5)");
  },
  kite(g, c) {
    tri(g, 0, -20, 14, -2, 0, 16, c); tri(g, 0, -20, -14, -2, 0, 16, shade(c, 1.2));
    line(g, 0, 16, -4, 24, INK, 1.8);
    tri(g, -4, 21, 3, 23, -5, 26, "#ffd94d");
  },
  snowman(g, c) {
    circ(g, 0, 10, 12, "#f4f8ff"); circ(g, 0, -9, 8.6, "#f4f8ff");
    rect(g, -8, -22, 16, 4, "#33334d"); rect(g, -5.4, -31, 10.8, 10, "#33334d");
    tri(g, 0, -9, 11, -6.6, 0, -5, "#ff8a2a");
    rect(g, -8, -1, 16, 4.6, c); circ(g, 0, 7, 1.8, "#33334d"); circ(g, 0, 13, 1.8, "#33334d");
  },
  pumpkin(g, c) {
    ell(g, 0, 3, 17, 13, c); ell(g, 0, 3, 9, 13, shade(c, 1.12));
    rect(g, -2.4, -15, 4.8, 7, "#2e7d4f");
    tri(g, -8, -1, -3, -1, -5.5, 4, "#5c2e0e"); tri(g, 3, -1, 8, -1, 5.5, 4, "#5c2e0e");
    g.strokeStyle = "#5c2e0e"; g.lineWidth = 2.4;
    g.beginPath(); g.arc(0, 5, 8, 0.25, Math.PI - 0.25); g.stroke();
  },
  teapot(g, c) {
    ell(g, 0, 4, 15, 11, c);
    tri(g, -13, 0, -23, -7, -15, 7, shade(c, 0.9));
    g.strokeStyle = shade(c, 0.85); g.lineWidth = 4;
    g.beginPath(); g.arc(16, 3, 7, -1.2, 1.2); g.stroke();
    rect(g, -6, -10, 12, 4, shade(c, 0.85)); circ(g, 0, -12, 3.2, "#ffd94d");
    circ(g, -4, 3, 2.6, "#fff"); circ(g, 5, 7, 2.6, "#fff");
  },
  rocket(g, c) {
    ell(g, 0, -4, 10, 19, "#eef2f8");
    tri(g, 0, -26, -9, -13, 9, -13, c);
    tri(g, -9, 6, -19, 18, -8, 15, c); tri(g, 9, 6, 19, 18, 8, 15, c);
    circ(g, 0, -6, 5.4, "#7fd4ff"); g.strokeStyle = shade(c, 0.8); g.lineWidth = 2.2;
    g.beginPath(); g.arc(0, -6, 5.4, 0, 7); g.stroke();
    tri(g, -5, 15, 5, 15, 0, 26, "#ffb02e");
  },
  planet(g, c) {
    circ(g, 0, 0, 14, c);
    ell(g, -5, -4, 6, 4, shade(c, 1.2)); ell(g, 6, 6, 5, 3.4, shade(c, 0.85));
    g.strokeStyle = "#ffd94d"; g.lineWidth = 3.6;
    g.beginPath(); g.ellipse(0, 2, 23, 7, -0.32, 0, 7); g.stroke();
  },
  camel(g, c) {
    ell(g, -2, 2, 17, 10, c); circ(g, -6, -8, 7.4, c); circ(g, 5, -8, 7.4, shade(c, 0.94));
    line(g, 13, -4, 19, -15, c, 6.4); ell(g, 21, -16, 6.4, 4.4, shade(c, 1.08));
    line(g, -13, 9, -14, 20, shade(c, 0.9), 4.2); line(g, 8, 9, 9, 20, shade(c, 0.9), 4.2);
    rect(g, -7, -13, 13, 6, "#c93b5e");
  },
  gondola(g, c) {
    g.fillStyle = "#2b2b40"; g.beginPath();
    g.moveTo(-24, 4); g.quadraticCurveTo(0, 15, 24, 4); g.lineTo(19, 0); g.quadraticCurveTo(0, 8, -19, 0);
    g.closePath(); g.fill();
    tri(g, 23, 3, 28, -8, 19, -1, "#d9d9e6");
    rect(g, -7, -4, 14, 6, c); circ(g, 13, -9, 4.6, "#f2c29b"); rect(g, 10, -5, 6.4, 9, "#3a3a5c");
    line(g, 15, -2, 24, 12, "#8a6a4a", 2.6);
  },
  cablecar(g, c) {
    line(g, -26, -24, 26, -18, INK, 2);
    line(g, 0, -21, 0, -10, "#33334d", 3.4);
    rect(g, -15, -10, 30, 24, c);
    rect(g, -12, -6, 10, 10, "#bfe8ff"); rect(g, 2, -6, 10, 10, "#bfe8ff");
    rect(g, -15, 9, 30, 5, shade(c, 0.8)); circ(g, -6, 0, 2.6, "#f2c29b"); circ(g, 7, 0, 2.6, "#f2c29b");
  },
  igloo(g, c) {
    g.fillStyle = "#eef6ff"; g.beginPath(); g.arc(0, 14, 21, Math.PI, 0); g.closePath(); g.fill(); outline(g);
    g.strokeStyle = "#bcd6ee"; g.lineWidth = 2;
    g.beginPath(); g.arc(0, 14, 14, Math.PI, 0); g.stroke();
    g.beginPath(); g.arc(0, 14, 7, Math.PI, 0); g.stroke();
    ell(g, 0, 14, 6.4, 8, "#5c7ea6"); rect(g, -3, -12, 6, 5, c);
  },
  penguin(g, c) {
    ell(g, 0, 2, 11, 16, "#2b2b40"); ell(g, 0, 6, 7.4, 11, "#f4f8ff");
    circ(g, -3.6, -9, 1.8, "#fff"); circ(g, 3.6, -9, 1.8, "#fff");
    tri(g, -2.6, -6, 2.6, -6, 0, -2.6, "#ffb02e");
    ell(g, -12, 2, 4, 9, "#2b2b40"); ell(g, 12, 2, 4, 9, "#2b2b40");
    rect(g, -8, -3, 16, 4.4, c);
    ell(g, -5, 19, 5, 2.4, "#ffb02e"); ell(g, 5, 19, 5, 2.4, "#ffb02e");
  },
  whale(g, c) {
    ell(g, -2, 2, 21, 11, c); tri(g, 16, -2, 27, -12, 26, 4, shade(c, 0.9));
    ell(g, -4, 8, 15, 6, shade(c, 1.3));
    circ(g, -14, -1, 2, "#22223a");
    g.strokeStyle = "#bfe8ff"; g.lineWidth = 2.6; g.lineCap = "round";
    g.beginPath(); g.moveTo(-8, -10); g.quadraticCurveTo(-11, -19, -16, -20); g.stroke();
    g.beginPath(); g.moveTo(-5, -10); g.quadraticCurveTo(-4, -20, 1, -22); g.stroke();
  },
  turtle(g, c) {
    ell(g, 0, 4, 17, 11, c); ell(g, 0, 2, 11, 7.4, shade(c, 1.18));
    circ(g, 19, 0, 5.4, shade(c, 1.1));
    ell(g, -13, 13, 6.4, 3.6, shade(c, 0.9)); ell(g, 12, 13, 6.4, 3.6, shade(c, 0.9));
    circ(g, -4, 0, 2.6, shade(c, 0.75)); circ(g, 5, 4, 2.6, shade(c, 0.75));
  },
  guitar(g, c) {
    circ(g, -6, 9, 11, c); circ(g, 2, 1, 8.6, shade(c, 1.1));
    circ(g, -3, 5, 4.4, "#4a2c14");
    g.save(); g.translate(8, -6); g.rotate(-0.7); rect(g, -2.4, -19, 4.8, 20, "#7a4a2b"); rect(g, -3.4, -24, 6.8, 6, "#4a2c14"); g.restore();
  },
  drum(g, c) {
    rect(g, -15, -9, 30, 20, c); ell(g, 0, -9, 15, 5, "#fff6e8"); ell(g, 0, 11, 15, 5, shade(c, 0.85));
    line(g, -13, -8, 0, 10, "#fff6e8", 2); line(g, 13, -8, 0, 10, "#fff6e8", 2);
    line(g, -6, -20, 2, -11, "#c99a5c", 3); line(g, 12, -19, 5, -11, "#c99a5c", 3);
  },
  gift(g, c) {
    rect(g, -14, -4, 28, 20, c); rect(g, -16, -11, 32, 8, shade(c, 0.88));
    rect(g, -2.6, -11, 5.2, 27, "#ffd94d");
    ell(g, -6, -15, 6, 3.6, "#ffd94d"); ell(g, 6, -15, 6, 3.6, "#ffd94d");
  },
  sprout(g, c) {
    rect(g, -11, 4, 22, 14, "#b85c38"); rect(g, -13, 0, 26, 6, "#a04e2e");
    line(g, 0, 0, 0, -12, "#2e7d4f", 3.4);
    ell(g, -8, -14, 8, 4.4, c); ell(g, 8, -17, 8, 4.4, shade(c, 1.15));
    circ(g, 0, -19, 3.4, "#ff6b9d");
  },
  watering(g, c) {
    rect(g, -11, -6, 22, 19, c);
    tri(g, -11, 2, -23, -9, -11, -4, shade(c, 0.9)); circ(g, -23, -10, 3.6, shade(c, 1.15));
    g.strokeStyle = shade(c, 0.85); g.lineWidth = 4;
    g.beginPath(); g.arc(13, 2, 7, -1.3, 1.3); g.stroke();
    line(g, -23, -4, -25, 6, "#7fd4ff", 2.2); line(g, -19, -3, -19, 7, "#7fd4ff", 2.2);
  },
};
export const KINDS = Object.keys(PAINTERS);
export function paintElement(g, el) {
  const fn = PAINTERS[el.kind]; if (!fn) return;
  g.save();
  g.translate(el.x, el.y);
  g.scale((el.flip ? -1 : 1) * el.s, el.s);
  fn(g, el.c);
  g.restore();
}
export { shade, circ, ell, rect, tri, line };
