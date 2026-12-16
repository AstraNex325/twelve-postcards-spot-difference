// Landmark backdrops: one hand-drawn setting per postcard (640x480 panel).
// The backdrop is identical on both panels; differences live in the elements.
import { circ, ell, rect, tri, line, shade } from "./elements.js";

function sky(g, top, bottom) {
  const gr = g.createLinearGradient(0, 0, 0, 480);
  gr.addColorStop(0, top); gr.addColorStop(1, bottom);
  g.fillStyle = gr; g.fillRect(0, 0, 640, 480);
}
function sun(g, x, y, r, c = "#ffd94d") {
  circ(g, x, y, r * 1.7, "rgba(255,217,77,.25)"); circ(g, x, y, r, c);
}
function hills(g, y, c, amp = 34) {
  g.fillStyle = c; g.beginPath(); g.moveTo(0, 480);
  for (let x = 0; x <= 640; x += 40) g.lineTo(x, y - Math.abs(Math.sin(x * 0.011 + y)) * amp);
  g.lineTo(640, 480); g.closePath(); g.fill();
}
function stars(g, seed, n = 46) {
  g.fillStyle = "rgba(255,255,255,.85)";
  let s = seed;
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    const x = s % 640; s = (s * 16807) % 2147483647;
    circ(g, x, s % 240, 1.4 + (s % 3) * 0.7, "rgba(255,255,255,.8)");
  }
}
function water(g, y, c) {
  rect(g, 0, y, 640, 480 - y, c);
  g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 2.4; g.lineCap = "round";
  for (let i = 0; i < 22; i++) {
    const x = (i * 97) % 600 + 12, yy = y + 14 + ((i * 53) % (440 - y));
    g.beginPath(); g.moveTo(x, yy); g.lineTo(x + 26 + (i % 4) * 8, yy); g.stroke();
  }
}
function house(g, x, y, w, h, wall, roof) {
  rect(g, x, y - h, w, h, wall);
  tri(g, x - 6, y - h, x + w / 2, y - h - h * 0.55, x + w + 6, y - h, roof);
  rect(g, x + w * 0.38, y - h * 0.52, w * 0.24, h * 0.52, "#5d3a26");
  rect(g, x + w * 0.1, y - h * 0.78, w * 0.2, h * 0.24, "#ffe9a8");
  rect(g, x + w * 0.7, y - h * 0.78, w * 0.2, h * 0.24, "#ffe9a8");
}

const PAINT = {
  kyoto(g) {
    sky(g, "#f7c8d8", "#fdeeda"); sun(g, 548, 74, 30, "#ffb3c2");
    hills(g, 300, "#b7a6c9", 52); hills(g, 352, "#7fae8e", 36);
    // five-storey pagoda
    const x = 118;
    for (let i = 0; i < 5; i++) {
      const w = 118 - i * 17, y = 392 - i * 52;
      rect(g, x - w / 2 + 12, y - 34, w - 24, 36, i % 2 ? "#f3e2c8" : "#e8d3ae");
      tri(g, x - w / 2, y - 32, x, y - 58, x + w / 2, y - 32, "#8e3b46");
      rect(g, x - 7, y - 30, 14, 24, "#6e2a33");
    }
    line(g, x, 392 - 5 * 52 - 4, x, 392 - 5 * 52 - 34, "#8e3b46", 4);
    circ(g, x, 392 - 5 * 52 - 38, 6, "#ffd94d");
    rect(g, 0, 392, 640, 88, "#9cc49a");
    ell(g, 430, 436, 150, 30, "#a8d8ea"); ell(g, 430, 432, 128, 22, "#bfe6f4");
    tri(g, 300, 392, 356, 322, 412, 392, "#8e3b46"); rect(g, 318, 356, 76, 36, "#f3e2c8");
    line(g, 250, 452, 610, 452, "#e8d3ae", 10);
  },
  arctic(g) {
    sky(g, "#9fd4ee", "#eaf7ff"); sun(g, 84, 66, 26, "#fff3b0");
    hills(g, 330, "#cfe8f7", 44);
    rect(g, 0, 368, 640, 112, "#f4fbff");
    // research station on stilts
    rect(g, 392, 252, 176, 74, "#e8572a"); rect(g, 392, 252, 176, 16, "#c7431f");
    for (let i = 0; i < 4; i++) rect(g, 408 + i * 42, 282, 28, 24, "#bfe8ff");
    line(g, 410, 326, 402, 384, "#5c7ea6", 7); line(g, 550, 326, 558, 384, "#5c7ea6", 7);
    line(g, 480, 326, 480, 384, "#5c7ea6", 7);
    rect(g, 452, 214, 56, 40, "#f2f6fa"); tri(g, 446, 214, 480, 188, 514, 214, "#e8572a");
    line(g, 480, 188, 480, 140, "#5c7ea6", 3.4); tri(g, 480, 140, 512, 148, 480, 156, "#e8572a");
    ell(g, 140, 420, 130, 26, "#dff2fd"); ell(g, 520, 446, 150, 24, "#dff2fd");
    tri(g, 60, 368, 120, 292, 180, 368, "#ffffff"); tri(g, 96, 368, 146, 312, 196, 368, "#e6f4fd");
  },
  balloons(g) {
    sky(g, "#8ec9ee", "#fdeecb"); sun(g, 566, 70, 30);
    hills(g, 356, "#a8c686", 40); rect(g, 0, 398, 640, 82, "#8fbf6f");
    for (let i = 0; i < 6; i++) rect(g, i * 112 + 8, 404 + (i % 2) * 30, 96, 22, i % 2 ? "#7ab35c" : "#a5d18a");
    // festival arch + bunting
    line(g, 70, 402, 70, 300, "#8a6a4a", 7); line(g, 570, 402, 570, 300, "#8a6a4a", 7);
    g.strokeStyle = "#8a6a4a"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(70, 300); g.quadraticCurveTo(320, 352, 570, 300); g.stroke();
    const cols = ["#e8452c", "#ffb02e", "#2ea8a0", "#c93b5e", "#5b8def"];
    for (let i = 0; i < 13; i++) {
      const t = i / 12, x = 70 + t * 500, y = 300 + Math.sin(t * Math.PI) * 26;
      tri(g, x - 11, y, x + 11, y, x, y + 20, cols[i % 5]);
    }
    house(g, 452, 402, 84, 62, "#fff2dd", "#c93b5e");
    house(g, 96, 402, 72, 54, "#ffe9d2", "#2ea8a0");
  },
  submarine(g) {
    sky(g, "#0d3b66", "#14608f");
    g.fillStyle = "rgba(160,225,255,.14)";
    for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(60 + i * 130, 0); g.lineTo(120 + i * 130, 0); g.lineTo(190 + i * 130, 480); g.lineTo(90 + i * 130, 480); g.closePath(); g.fill(); }
    rect(g, 0, 414, 640, 66, "#0a2c4c");
    ell(g, 120, 448, 150, 26, "#11456e"); ell(g, 520, 452, 170, 24, "#11456e");
    // research submersible
    ell(g, 330, 196, 128, 52, "#ffb02e");
    ell(g, 330, 182, 110, 34, "#ffc65c");
    rect(g, 288, 128, 84, 30, "#f59b1d"); circ(g, 330, 128, 20, "#bfe8ff");
    for (let i = 0; i < 4; i++) { circ(g, 252 + i * 52, 204, 15, "#dff4ff"); circ(g, 252 + i * 52, 204, 9, "#7fd4ff"); }
    tri(g, 448, 178, 492, 146, 492, 224, "#f59b1d");
    circ(g, 212, 196, 17, "#ffe9a8"); circ(g, 212, 196, 26, "rgba(255,233,168,.3)");
    tri(g, 196, 182, 96, 140, 110, 258, "rgba(255,240,190,.20)");
    line(g, 330, 128, 330, 96, "#f59b1d", 6); circ(g, 330, 92, 7, "#e8452c");
  },
  western(g) {
    sky(g, "#f6b26b", "#fde3b8"); sun(g, 320, 118, 42, "#ffcf7d");
    rect(g, 70, 190, 150, 190, "#c97b4a"); rect(g, 420, 168, 170, 212, "#b96a3e");
    rect(g, 70, 190, 150, 18, "#a85a32"); rect(g, 420, 168, 170, 18, "#9c522c");
    rect(g, 0, 380, 640, 100, "#e0a866");
    // main street storefronts
    const shops = [[28, "#a85a32", "SALOON"], [168, "#8e5a3b", "BANK"], [308, "#b96a3e", "HOTEL"], [452, "#96603c", "STORE"]];
    for (const [x, c] of shops) {
      rect(g, x, 268, 122, 114, c); rect(g, x - 4, 252, 130, 20, shade(c, 0.8));
      rect(g, x + 12, 300, 34, 82, "#5d3a26"); rect(g, x + 62, 296, 44, 40, "#ffe9a8");
      rect(g, x + 8, 278, 106, 14, "#f3e2c8");
    }
    line(g, 0, 446, 640, 446, "#c98d54", 8);
    rect(g, 596, 300, 10, 84, "#7a4a2b"); ell(g, 601, 292, 26, 12, "#8a6a4a");
  },
  rainforest(g) {
    sky(g, "#bfe8d8", "#eafbe9"); sun(g, 90, 64, 26, "#fff3b0");
    hills(g, 300, "#5da271", 48); hills(g, 356, "#3f8a57", 34);
    // waterfall
    rect(g, 268, 150, 104, 250, "#8a9a8e");
    rect(g, 288, 150, 64, 252, "#cdeffb");
    g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = 4; g.lineCap = "round";
    for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(296 + i * 10, 162); g.lineTo(294 + i * 10, 388); g.stroke(); }
    ell(g, 320, 418, 128, 30, "#8fd8e8"); ell(g, 320, 412, 96, 20, "#cdeffb");
    rect(g, 0, 402, 640, 78, "#2e7d4f");
    for (let i = 0; i < 9; i++) {
      const x = 26 + i * 72;
      if (x > 240 && x < 400) continue;
      tri(g, x, 402, x + 22, 322 - (i % 3) * 22, x + 44, 402, i % 2 ? "#2e7d4f" : "#3fae6a");
    }
    g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 5;
    g.beginPath(); g.arc(320, 330, 118, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
    g.strokeStyle = "rgba(255,180,200,.7)";
    g.beginPath(); g.arc(320, 330, 104, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
  },
  venice(g) {
    sky(g, "#f9c784", "#fdeeda"); sun(g, 92, 72, 28, "#ffb26b");
    const cols = ["#e8a87c", "#d98c6a", "#f0c297", "#c97b6a", "#e5b98a", "#d9a05b"];
    for (let i = 0; i < 6; i++) {
      const x = i * 108 + 4, h = 196 + (i % 3) * 34;
      rect(g, x, 330 - h, 100, h, cols[i]);
      tri(g, x - 4, 330 - h, x + 50, 330 - h - 30, x + 104, 330 - h, "#9c4a3c");
      for (let r = 0; r < 3; r++) for (let cc = 0; cc < 2; cc++) {
        const wx = x + 16 + cc * 44, wy = 330 - h + 26 + r * 56;
        rect(g, wx, wy, 24, 36, "#5c4a6e");
        g.fillStyle = "#5c4a6e"; g.beginPath(); g.arc(wx + 12, wy, 12, Math.PI, 0); g.fill();
        rect(g, wx - 4, wy + 36, 32, 5, "#8a6a4a");
      }
    }
    water(g, 330, "#3e8ea6");
    // arched bridge
    g.strokeStyle = "#e8d3ae"; g.lineWidth = 17;
    g.beginPath(); g.arc(320, 402, 150, Math.PI * 1.18, Math.PI * 1.82); g.stroke();
    g.strokeStyle = "#c9ab7c"; g.lineWidth = 4;
    g.beginPath(); g.arc(320, 402, 162, Math.PI * 1.18, Math.PI * 1.82); g.stroke();
    for (let i = 0; i < 7; i++) { const a = Math.PI * (1.24 + i * 0.085); line(g, 320 + Math.cos(a) * 150, 402 + Math.sin(a) * 150, 320 + Math.cos(a) * 168, 402 + Math.sin(a) * 168, "#8a6a4a", 3.4); }
  },
  caravan(g) {
    sky(g, "#f9a65a", "#fde3b8"); sun(g, 520, 96, 38, "#ffcf7d");
    hills(g, 330, "#e8b06a", 58); hills(g, 392, "#d99a4e", 40);
    rect(g, 0, 420, 640, 60, "#e5aa5e");
    // oasis + palms
    ell(g, 128, 438, 112, 24, "#5ec8d8"); ell(g, 128, 434, 86, 16, "#8fe0ea");
    for (const [x, h] of [[52, 120], [206, 96]]) {
      g.strokeStyle = "#8a6a4a"; g.lineWidth = 8; g.lineCap = "round";
      g.beginPath(); g.moveTo(x, 438); g.quadraticCurveTo(x + 12, 438 - h * 0.6, x + 22, 438 - h); g.stroke();
      g.strokeStyle = "#3fae6a"; g.lineWidth = 6;
      for (let i = 0; i < 6; i++) {
        const a = Math.PI * (0.08 + i * 0.17);
        g.beginPath(); g.moveTo(x + 22, 438 - h);
        g.quadraticCurveTo(x + 22 + Math.cos(a) * 44, 438 - h - Math.sin(a) * 34, x + 22 + Math.cos(a) * 66, 438 - h - Math.sin(a) * 22 + 16);
        g.stroke();
      }
    }
    // tents
    for (const [x, c] of [[356, "#c93b5e"], [486, "#2ea8a0"]]) {
      tri(g, x, 330, x - 62, 424, x + 62, 424, c);
      tri(g, x, 356, x - 22, 424, x + 22, 424, "#5c2e3e");
      tri(g, x, 330, x + 30, 340, x, 350, "#ffd94d");
    }
  },
  cablecar(g) {
    sky(g, "#a8d4f0", "#eaf6ff"); sun(g, 566, 62, 26);
    tri(g, -40, 400, 190, 130, 420, 400, "#7d94b8");
    tri(g, 190, 130, 150, 198, 230, 198, "#ffffff");
    tri(g, 240, 400, 470, 168, 700, 400, "#93a9c9");
    tri(g, 470, 168, 434, 228, 506, 228, "#ffffff");
    rect(g, 0, 400, 640, 80, "#eef6ff");
    // lift line + towers
    line(g, -10, 118, 650, 196, "#44506e", 3); line(g, -10, 132, 650, 210, "#44506e", 2.2);
    for (const [x, y] of [[96, 400], [544, 400]]) {
      line(g, x - 26, y, x, 150, "#5c6a8a", 6); line(g, x + 26, y, x, 150, "#5c6a8a", 6);
      line(g, x - 34, 152, x + 34, 152, "#5c6a8a", 6);
    }
    house(g, 258, 440, 110, 74, "#f3e2c8", "#8e3b46");
    rect(g, 292, 330, 42, 38, "#c9ab7c");
  },
  nightmarket(g) {
    sky(g, "#2b2a5e", "#6e3b6e"); stars(g, 4242, 40);
    circ(g, 566, 66, 24, "#f7ead0"); circ(g, 556, 58, 20, "#3a3370");
    hills(g, 330, "#3a2a52", 40);
    // temple gate
    rect(g, 262, 268, 18, 128, "#c93b3b"); rect(g, 360, 268, 18, 128, "#c93b3b");
    tri(g, 228, 272, 320, 222, 412, 272, "#8e2a3a");
    rect(g, 238, 286, 164, 14, "#a83246");
    rect(g, 292, 300, 56, 34, "#ffd94d"); circ(g, 320, 317, 10, "#c93b3b");
    rect(g, 0, 396, 640, 84, "#4a2c4e");
    // stall rows
    for (const x of [24, 140, 452, 548]) {
      rect(g, x, 336, 84, 62, "#6e3b2e");
      for (let i = 0; i < 4; i++) tri(g, x - 4 + i * 24, 336, x + 8 + i * 24, 312, x + 20 + i * 24, 336, i % 2 ? "#ffd94d" : "#e8452c");
      rect(g, x + 8, 356, 68, 10, "#f3e2c8");
    }
    g.strokeStyle = "rgba(255,220,140,.6)"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, 150); g.quadraticCurveTo(320, 206, 640, 150); g.stroke();
  },
  lighthouse(g) {
    sky(g, "#f7a56b", "#fde3c8"); sun(g, 118, 150, 34, "#ffb26b");
    hills(g, 340, "#8e7ba8", 36);
    water(g, 352, "#2e7ea6");
    // rocky point + lighthouse
    g.fillStyle = "#6e5a7a"; g.beginPath();
    g.moveTo(396, 480); g.lineTo(446, 356); g.lineTo(560, 330); g.lineTo(640, 392); g.lineTo(640, 480);
    g.closePath(); g.fill();
    const x = 512;
    for (let i = 0; i < 4; i++) rect(g, x - 26 + i * 3, 344 - i * 46, 52 - i * 6, 46, i % 2 ? "#e8452c" : "#fff6e8");
    rect(g, x - 20, 140, 40, 26, "#33334d"); circ(g, x, 153, 11, "#ffe9a8");
    tri(g, x - 26, 140, x, 112, x + 26, 140, "#33334d");
    tri(g, x - 8, 146, 120, 96, 120, 196, "rgba(255,240,190,.30)");
    house(g, 548, 392, 76, 52, "#fff2dd", "#c93b5e");
  },
  greenhouse(g) {
    sky(g, "#141433", "#2b2a5e"); stars(g, 777, 70);
    circ(g, 96, 330, 88, "#3e7ec9"); ell(g, 66, 306, 40, 22, "#5da271"); ell(g, 128, 352, 34, 18, "#5da271");
    ell(g, 96, 330, 108, 20, "rgba(255,255,255,.25)");
    rect(g, 0, 420, 640, 60, "#23234a");
    // station ring + glass dome
    ell(g, 400, 424, 210, 30, "#3a3a6e");
    g.fillStyle = "rgba(160,225,255,.30)";
    g.beginPath(); g.arc(400, 420, 168, Math.PI, 0); g.closePath(); g.fill();
    g.strokeStyle = "#9fd8f0"; g.lineWidth = 4;
    g.beginPath(); g.arc(400, 420, 168, Math.PI, 0); g.stroke();
    for (const r of [128, 84]) { g.beginPath(); g.arc(400, 420, r, Math.PI, 0); g.stroke(); }
    for (let i = 0; i <= 6; i++) {
      const a = Math.PI + i * Math.PI / 6;
      line(g, 400, 420, 400 + Math.cos(a) * 168, 420 + Math.sin(a) * 168, "rgba(159,216,240,.7)", 2.6);
    }
    rect(g, 218, 392, 364, 30, "#4a4a86");
    for (let i = 0; i < 8; i++) rect(g, 238 + i * 44, 400, 26, 14, "#ffe9a8");
    line(g, 400, 252, 400, 206, "#9fd8f0", 4); circ(g, 400, 200, 7, "#e8452c");
    ell(g, 400, 416, 150, 16, "#2e7d4f");
  },
};
export function paintBackdrop(g, key) { (PAINT[key] || PAINT.kyoto)(g); }
export const BACKDROP_KEYS = Object.keys(PAINT);
