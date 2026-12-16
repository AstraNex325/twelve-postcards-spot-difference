// Twelve Postcards — The Grand Tour.
// Boot, tour flow, rendering both postcards, input, HUD and overlays.
// Twelve scenes, 161 differences, six modes, stars and streaks.
import { SCENES, buildElements, TOTAL_DIFFS } from "./scenes.js";
import { paintBackdrop } from "./backdrops.js";
import { paintElement } from "./elements.js";
import { dealDifferences, mutatedElements, hitTest } from "./differences.js";
import { MODES, modeById, starsFor } from "./modes.js";
import { sfx } from "./audio.js";
import { hashText } from "./rng.js";

const $ = (id) => document.getElementById(id);
const cvA = $("cvA"), cvB = $("cvB");
const gA = cvA.getContext("2d"), gB = cvB.getContext("2d");
const params = new URLSearchParams(location.search);
const SHOT = params.get("shot");

const store = {
  get stars() { try { return JSON.parse(localStorage.getItem("tp-stars") || "{}"); } catch { return {}; } },
  set stars(v) { try { localStorage.setItem("tp-stars", JSON.stringify(v)); } catch {} },
};

const S = {
  mode: modeById("campaign"), sceneIdx: 0, queue: SCENES.map((_, i) => i), queuePos: 0,
  scene: SCENES[0], elements: [], mutated: [], diffs: [],
  found: 0, misses: 0, score: 0, streak: 0, bestStreak: 0,
  hintsLeft: 3, timeLeft: 240, playing: false, paused: false,
  hintPulse: null, cross: { x: 320, y: 240, side: 1, show: false },
  particles: [], rings: [], shake: 0, turn: 0, versusScore: [0, 0],
  seedBase: 20261217, lastTickSec: -1, finished: false,
};

function sceneSeed(idx) {
  if (S.mode.id === "daily") {
    const d = new Date();
    return hashText(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}-${idx}`);
  }
  return S.seedBase + idx * 7919 + S.queuePos * 104729;
}

function dealScene(idx) {
  S.sceneIdx = idx;
  S.scene = SCENES[idx];
  const seed = sceneSeed(idx);
  S.elements = buildElements(S.scene, seed);
  S.diffs = dealDifferences(S.scene, S.elements, seed, S.scene.diffs);
  S.mutated = mutatedElements(S.elements, S.diffs);
  S.found = 0; S.misses = 0; S.streak = 0; S.finished = false;
  S.hintsLeft = S.mode.hints;
  S.timeLeft = S.mode.timer;
  S.hintPulse = null; S.particles = []; S.rings = [];
  S.playing = true; S.paused = false; S.lastTickSec = -1;
  $("overlay").classList.remove("show");
  syncHud(); buildStrip();
}

function startMode(modeId, atScene = 0) {
  S.mode = modeById(modeId);
  S.score = 0; S.bestStreak = 0; S.versusScore = [0, 0]; S.turn = 0;
  if (S.mode.scenes === "daily") {
    const d = new Date();
    S.queue = [hashText(`daily-${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`) % SCENES.length];
  } else {
    S.queue = SCENES.map((_, i) => i);
  }
  S.queuePos = Math.max(0, S.queue.indexOf(atScene));
  if (S.queuePos < 0) S.queuePos = 0;
  buildModeRow();
  dealScene(S.queue[S.queuePos]);
  toast(`${S.mode.icon} ${S.mode.name} — ${S.scene.name}`);
}

function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

function syncHud() {
  $("sceneName").textContent = S.scene.name;
  $("sceneSub").textContent =
    `Postcard ${S.sceneIdx + 1} of 12 · ${S.scene.sub} · ${S.scene.diffs} differences`;
  $("modeName").textContent = `${S.mode.icon} ${S.mode.name}` +
    (S.mode.versus ? ` · P${S.turn + 1} to play` : "");
  $("foundText").textContent = S.mode.versus
    ? `P1 ${S.versusScore[0]} · P2 ${S.versusScore[1]}`
    : `${S.found} / ${S.diffs.length}`;
  $("remainText").textContent = S.diffs.length - S.found;
  $("scoreText").textContent = S.score.toLocaleString();
  $("streakText").textContent = S.streak >= 2 ? `🔥 ×${S.streak}` : "—";
  $("hintBtn").textContent = S.mode.hints > 90 ? "💡 Hint ∞" : `💡 Hint ×${S.hintsLeft}`;
  $("hintBtn").disabled = S.hintsLeft <= 0 || !S.playing;
  const bar = $("timerBar");
  if (S.mode.timer === 0) {
    bar.style.width = "100%"; bar.classList.remove("low");
    $("timerText").textContent = "∞ zen";
  } else {
    const frac = Math.max(0, Math.min(1, S.timeLeft / S.mode.timer));
    bar.style.width = `${frac * 100}%`;
    bar.classList.toggle("low", S.timeLeft < 30);
    $("timerText").textContent = fmtTime(S.timeLeft);
  }
}

function buildStrip() {
  const stars = store.stars;
  $("strip").innerHTML = SCENES.map((sc, i) => {
    const st = stars[sc.id] || 0;
    const cls = i === S.sceneIdx ? "now" : st > 0 ? "done" : "";
    return `<div class="chip ${cls}" data-scene="${i}" title="${sc.name} — ${sc.diffs} differences">
      <b>${i + 1}</b>${sc.name.split(" ")[0]}<span class="stars">${"★".repeat(st)}${"☆".repeat(3 - st)}</span></div>`;
  }).join("");
  document.querySelectorAll(".chip").forEach((el) =>
    el.addEventListener("click", () => { sfx.flip(); startMode(S.mode.id === "daily" ? "campaign" : S.mode.id, +el.dataset.scene); }));
}

function buildModeRow() {
  const row = $("modeRow");
  row.querySelectorAll(".modeChip").forEach((e) => e.remove());
  for (const m of MODES) {
    const b = document.createElement("button");
    b.className = "modeChip" + (m.id === S.mode.id ? " now" : "");
    b.textContent = `${m.icon} ${m.name}`;
    b.title = m.blurb;
    b.addEventListener("click", () => { sfx.flip(); startMode(m.id, S.sceneIdx); });
    row.insertBefore(b, $("keys"));
  }
}

let toastTimer = 0;
function toast(msg) {
  const t = $("toast");
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 1900);
}

// ---------- rendering ----------
function drawPanel(g, elements, isRight, now) {
  g.save();
  if (S.shake > 0) g.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake);
  paintBackdrop(g, S.scene.id);
  const sorted = [...elements].sort((a, b) => a.y - b.y);
  for (const el of sorted) paintElement(g, el);
  // found rings on both postcards, numbered in find order
  let n = 0;
  for (const d of S.diffs) {
    if (!d.found) continue;
    n++;
    g.strokeStyle = "#e8452c"; g.lineWidth = 4.5;
    g.beginPath(); g.arc(d.x, d.y, d.r * 0.82, 0, 7); g.stroke();
    g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 1.8;
    g.beginPath(); g.arc(d.x, d.y, d.r * 0.82 + 3.4, 0, 7); g.stroke();
    g.fillStyle = "#e8452c";
    g.beginPath(); g.arc(d.x + d.r * 0.62, d.y - d.r * 0.62, 12, 0, 7); g.fill();
    g.fillStyle = "#fff"; g.font = "900 14px Trebuchet MS"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(String(n), d.x + d.r * 0.62, d.y - d.r * 0.62 + 1);
  }
  if (S.hintPulse && now < S.hintPulse.until) {
    const p = 1 - (S.hintPulse.until - now) / 2600;
    g.strokeStyle = `rgba(255,176,46,${0.95 - p * 0.5})`; g.lineWidth = 5;
    g.beginPath(); g.arc(S.hintPulse.x, S.hintPulse.y, 26 + Math.sin(p * 12) * 9, 0, 7); g.stroke();
    g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 2;
    g.beginPath(); g.arc(S.hintPulse.x, S.hintPulse.y, 40 + Math.sin(p * 12) * 9, 0, 7); g.stroke();
  }
  for (const p of S.particles) {
    g.globalAlpha = Math.max(0, p.life);
    g.fillStyle = p.c;
    g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
  if (S.cross.show && ((isRight && S.cross.side === 1) || (!isRight && S.cross.side === 0))) {
    g.strokeStyle = "#33255c"; g.lineWidth = 3;
    g.beginPath(); g.arc(S.cross.x, S.cross.y, 21, 0, 7); g.stroke();
    g.strokeStyle = "#ffd94d"; g.lineWidth = 1.8;
    g.beginPath(); g.arc(S.cross.x, S.cross.y, 24, 0, 7); g.stroke();
    g.fillStyle = "#e8452c"; g.beginPath(); g.arc(S.cross.x, S.cross.y, 3.4, 0, 7); g.fill();
  }
  g.restore();
}

function frame(now) {
  drawPanel(gA, S.elements, false, now);
  drawPanel(gB, S.mutated, true, now);
  requestAnimationFrame(frame);
}

// ---------- gameplay ----------
function burst(x, y) {
  const cols = ["#ffd94d", "#ff6b9d", "#2ea8a0", "#ffb02e", "#fff"];
  for (let i = 0; i < 22; i++) {
    const a = Math.random() * Math.PI * 2, v = 0.6 + Math.random() * 2.4;
    S.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.1, r: 2.4 + Math.random() * 3.4, c: cols[i % cols.length], life: 1 });
  }
}

function guess(x, y) {
  if (!S.playing || S.paused || S.finished) return;
  const d = hitTest(S.diffs, x, y);
  if (d) {
    d.found = true; S.found++; S.streak++;
    S.bestStreak = Math.max(S.bestStreak, S.streak);
    const gain = Math.round((100 + S.streak * 25) * (S.mode.scoreMul || 1));
    S.score += gain;
    if (S.mode.versus) S.versusScore[S.turn]++;
    if (S.mode.findBonus) S.timeLeft += S.mode.findBonus;
    burst(d.x, d.y);
    sfx.find(S.streak);
    toast(`✔ ${d.label}! +${gain}${S.streak >= 3 ? ` · 🔥 streak ×${S.streak}` : ""}` +
      (S.mode.versus ? ` · P${S.turn + 1} scores` : ""));
    if (S.found >= S.diffs.length) return completeScene();
  } else {
    S.misses++; S.streak = 0; S.shake = 9;
    if (S.mode.missPenalty) S.timeLeft = Math.max(0, S.timeLeft - S.mode.missPenalty);
    sfx.miss();
    toast(S.mode.missPenalty ? `✘ Not there — −${S.mode.missPenalty}s` : "✘ Not there — keep looking");
    if (S.mode.versus) S.turn = 1 - S.turn;
    if (S.mode.timer && S.timeLeft <= 0) return timeUp();
  }
  syncHud();
}

function useHint() {
  if (!S.playing || S.paused || S.hintsLeft <= 0) return;
  const left = S.diffs.filter((d) => !d.found);
  if (!left.length) return;
  const d = left[Math.floor(Math.random() * left.length)];
  S.hintsLeft--;
  if (S.mode.hintCost) S.timeLeft = Math.max(0, S.timeLeft - S.mode.hintCost);
  S.hintPulse = { x: d.x, y: d.y, until: performance.now() + 2600 };
  S.streak = 0;
  sfx.hint();
  toast(`💡 Look near the golden ring${S.mode.hintCost ? ` (−${S.mode.hintCost}s)` : ""}`);
  syncHud();
}

function completeScene() {
  S.finished = true; S.playing = false;
  const stars = starsFor(S.found, S.diffs.length, S.misses, S.timeLeft, S.mode.timer);
  const all = store.stars;
  if (stars > (all[S.scene.id] || 0)) { all[S.scene.id] = stars; store.stars = all; }
  const bonus = Math.round(S.timeLeft) * 5;
  S.score += bonus;
  sfx.fanfare(); buildStrip(); syncHud();
  const last = S.queuePos >= S.queue.length - 1;
  const totalStars = SCENES.reduce((a, sc) => a + (store.stars[sc.id] || 0), 0);
  showOverlay(`
    <h2>${"★".repeat(stars)}${"☆".repeat(3 - stars)} Postcard stamped!</h2>
    <p class="sub">${S.scene.name} complete — all ${S.diffs.length} differences found</p>
    <div class="statRow">
      <div class="pill"><small>TIME LEFT</small>${S.mode.timer ? fmtTime(S.timeLeft) : "∞"}</div>
      <div class="pill"><small>MISSES</small>${S.misses}</div>
      <div class="pill"><small>BEST STREAK</small>🔥 ×${S.bestStreak}</div>
      <div class="pill"><small>SCORE</small>${S.score.toLocaleString()}</div>
      ${S.mode.versus ? `<div class="pill"><small>VERSUS</small>P1 ${S.versusScore[0]} — P2 ${S.versusScore[1]}</div>` : ""}
    </div>
    <p class="sub">Tour progress: ${totalStars} / 36 stars · ${TOTAL_DIFFS} differences across 12 postcards</p>
    <div class="centre">
      ${last ? `<button class="bigBtn" id="ovNext">🏆 Finish the Grand Tour</button>`
             : `<button class="bigBtn" id="ovNext">Next postcard: ${SCENES[S.queue[S.queuePos + 1]].name} →</button>`}
      <button id="ovMap">🗺 Tour Map</button>
    </div>`);
  $("ovNext").addEventListener("click", () => {
    sfx.stamp();
    if (last) showFinal(); else { S.queuePos++; dealScene(S.queue[S.queuePos]); }
  });
  $("ovMap").addEventListener("click", showMap);
}

function timeUp() {
  S.finished = true; S.playing = false;
  sfx.miss(); syncHud();
  showOverlay(`
    <h2>⏰ The tour bus left!</h2>
    <p class="sub">${S.scene.name}: you found ${S.found} of ${S.diffs.length} — ${S.diffs.length - S.found} still hiding</p>
    <div class="statRow">
      <div class="pill"><small>SCORE</small>${S.score.toLocaleString()}</div>
      <div class="pill"><small>BEST STREAK</small>🔥 ×${S.bestStreak}</div>
    </div>
    <div class="centre">
      <button class="bigBtn" id="ovRetry">↻ Try this postcard again</button>
      <button id="ovMap">🗺 Tour Map</button>
    </div>`);
  $("ovRetry").addEventListener("click", () => dealScene(S.sceneIdx));
  $("ovMap").addEventListener("click", showMap);
}

function showFinal() {
  const totalStars = SCENES.reduce((a, sc) => a + (store.stars[sc.id] || 0), 0);
  sfx.fanfare();
  showOverlay(`
    <h1>🏆 Grand Tour Complete!</h1>
    <p class="sub">Twelve postcards, ${TOTAL_DIFFS} differences, one very sharp pair of eyes.</p>
    <div class="statRow">
      <div class="pill"><small>FINAL SCORE</small>${S.score.toLocaleString()}</div>
      <div class="pill"><small>STARS</small>${totalStars} / 36</div>
      <div class="pill"><small>MODE</small>${S.mode.icon} ${S.mode.name}</div>
    </div>
    <div class="centre"><button class="bigBtn" id="ovAgain">✈ Tour again</button>
    <button id="ovMap">🗺 Tour Map</button></div>`);
  $("ovAgain").addEventListener("click", () => startMode(S.mode.id, 0));
  $("ovMap").addEventListener("click", showMap);
}

function showOverlay(html) {
  const ov = $("overlay");
  ov.innerHTML = html;
  ov.classList.add("show");
}

function showMap() {
  S.playing = false;
  const stars = store.stars;
  const totalStars = SCENES.reduce((a, sc) => a + (stars[sc.id] || 0), 0);
  showOverlay(`
    <h1>✈ Twelve Postcards</h1>
    <p class="sub">The Grand Tour · 12 scenes · ${TOTAL_DIFFS} differences · 6 modes · ${totalStars}/36 stars earned</p>
    <div class="modeGrid">
      ${MODES.map((m) => `<button class="modeCard" data-mode="${m.id}">
        <span class="tag">${m.tag.toUpperCase()}</span><b>${m.icon} ${m.name}</b><p>${m.blurb}</p></button>`).join("")}
    </div>
    <div class="mapGrid">
      ${SCENES.map((sc, i) => `<button class="mapCard" data-scene="${i}">
        <span class="stars">${"★".repeat(stars[sc.id] || 0)}${"☆".repeat(3 - (stars[sc.id] || 0))}</span>
        <b>${i + 1}. ${sc.name}</b><span>${sc.sub} · ${sc.diffs} diffs</span></button>`).join("")}
    </div>`);
  document.querySelectorAll(".modeCard").forEach((el) =>
    el.addEventListener("click", () => { sfx.flip(); startMode(el.dataset.mode, S.sceneIdx); }));
  document.querySelectorAll(".mapCard").forEach((el) =>
    el.addEventListener("click", () => { sfx.flip(); startMode("campaign", +el.dataset.scene); }));
}

// ---------- input ----------
function panelPos(cv, ev) {
  const r = cv.getBoundingClientRect();
  return { x: (ev.clientX - r.left) / r.width * 640, y: (ev.clientY - r.top) / r.height * 480 };
}
for (const cv of [cvA, cvB]) {
  cv.addEventListener("pointerdown", (ev) => {
    const p = panelPos(cv, ev);
    S.cross = { x: p.x, y: p.y, side: cv === cvB ? 1 : 0, show: true };
    guess(p.x, p.y);
  });
}
document.addEventListener("keydown", (ev) => {
  const step = ev.shiftKey ? 26 : 13;
  if (ev.key === "Tab") { ev.preventDefault(); S.cross.side = 1 - S.cross.side; S.cross.show = true; }
  else if (ev.key.startsWith("Arrow")) {
    ev.preventDefault(); S.cross.show = true;
    if (ev.key === "ArrowLeft") S.cross.x = Math.max(8, S.cross.x - step);
    if (ev.key === "ArrowRight") S.cross.x = Math.min(632, S.cross.x + step);
    if (ev.key === "ArrowUp") S.cross.y = Math.max(8, S.cross.y - step);
    if (ev.key === "ArrowDown") S.cross.y = Math.min(472, S.cross.y + step);
  }
  else if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); guess(S.cross.x, S.cross.y); }
  else if (ev.key.toLowerCase() === "h") useHint();
  else if (ev.key.toLowerCase() === "p") togglePause();
});
function togglePause() {
  if (!S.playing) return;
  S.paused = !S.paused;
  $("pauseBtn").textContent = S.paused ? "▶" : "⏸";
  if (S.paused) toast("⏸ Paused — the postcards wait");
}
$("hintBtn").addEventListener("click", useHint);
$("pauseBtn").addEventListener("click", togglePause);
$("restartBtn").addEventListener("click", () => { sfx.flip(); dealScene(S.sceneIdx); });
$("mapBtn").addEventListener("click", showMap);
document.addEventListener("visibilitychange", () => { if (document.hidden && S.playing && !S.paused) togglePause(); });

// ---------- clock & particles ----------
setInterval(() => {
  if (S.playing && !S.paused && S.mode.timer > 0 && !SHOT) {
    S.timeLeft -= 0.1;
    const sec = Math.ceil(S.timeLeft);
    if (sec <= 10 && sec !== S.lastTickSec && sec > 0) { S.lastTickSec = sec; sfx.tick(); }
    if (S.timeLeft <= 0) { S.timeLeft = 0; syncHud(); timeUp(); return; }
    syncHud();
  }
  if (S.shake > 0) S.shake = Math.max(0, S.shake - 1.6);
  S.particles = S.particles.filter((p) => (p.life -= 0.022) > 0);
  for (const p of S.particles) { p.x += p.vx; p.y += p.vy; p.vy += 0.05; }
}, 100);

// ---------- screenshot staging (?shot=1..4) ----------
function stageShot(n) {
  const setups = {
    1: { mode: "campaign", scene: 0, found: 4, time: 168, score: 1450, streak: 4 },
    2: { mode: "attack", scene: 6, found: 6, time: 47, score: 2980, streak: 6, hint: true, cross: true },
    3: { mode: "hardcore", scene: 9, found: 7, time: 96, score: 5120, streak: 3 },
    4: { mode: "campaign", scene: 4, found: 5, time: 141, score: 3640, streak: 2, map: true },
  };
  const cfg = setups[n] || setups[1];
  startMode(cfg.mode, cfg.scene);
  for (let i = 0; i < cfg.found && i < S.diffs.length; i++) S.diffs[i].found = true;
  S.found = cfg.found; S.score = cfg.score; S.streak = cfg.streak; S.bestStreak = cfg.streak;
  S.timeLeft = cfg.time; S.misses = 1;
  if (cfg.hint) {
    const next = S.diffs.find((d) => !d.found);
    S.hintPulse = { x: next.x, y: next.y, until: performance.now() + 60000 };
  }
  if (cfg.cross) S.cross = { x: 418, y: 268, side: 1, show: true };
  if (cfg.map) {
    const all = store.stars;
    SCENES.forEach((sc, i) => { if (i < 6) all[sc.id] = [3, 2, 3, 2, 1, 3][i]; });
    store.stars = all;
    buildStrip();
    showMap();
  }
  $("toast").classList.remove("show");
  syncHud();
  document.title = `shot-${n}-ready`;
}

if (SHOT) stageShot(+SHOT);
else startMode("campaign", 0);
requestAnimationFrame(frame);
window.__tour = S; // handy for smoke tests
