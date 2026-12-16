// Six ways to tour: the mode table drives timers, hints, penalties and
// which postcards are dealt. Campaign is the full twelve-postcard journey.
export const MODES = [
  { id: "campaign", name: "Campaign", icon: "✈", tag: "The Grand Tour",
    blurb: "All 12 postcards in order, 161 differences, earn up to 36 stars.",
    timer: 240, hints: 3, missPenalty: 5, hintCost: 10, scenes: "all" },
  { id: "daily", name: "Daily Postcard", icon: "☀", tag: "One a day",
    blurb: "Today's seeded postcard — same for every traveller, streaks count.",
    timer: 180, hints: 2, missPenalty: 5, hintCost: 10, scenes: "daily" },
  { id: "zen", name: "Zen Garden", icon: "❀", tag: "No clock",
    blurb: "No timer, endless hints. Just you and the pictures.",
    timer: 0, hints: 99, missPenalty: 0, hintCost: 0, scenes: "all" },
  { id: "attack", name: "Time Attack", icon: "⚡", tag: "Beat the clock",
    blurb: "90 seconds for the whole tour — every find buys +6 seconds.",
    timer: 90, hints: 1, missPenalty: 3, hintCost: 8, scenes: "all", findBonus: 6 },
  { id: "hardcore", name: "Hardcore", icon: "★", tag: "No hints, no mercy",
    blurb: "Zero hints, misses cost 10 seconds, double score.",
    timer: 200, hints: 0, missPenalty: 10, hintCost: 0, scenes: "all", scoreMul: 2 },
  { id: "versus", name: "Two Travellers", icon: "⚔", tag: "Pass & play",
    blurb: "Take turns on one screen. Most finds when the postcard ends wins.",
    timer: 240, hints: 2, missPenalty: 5, hintCost: 10, scenes: "all", versus: true },
];
export function modeById(id) { return MODES.find((m) => m.id === id) || MODES[0]; }
export function starsFor(found, total, misses, secondsLeft, timer) {
  if (found < total) return 0;
  let stars = 1;
  if (misses <= 3) stars++;
  if (!timer || secondsLeft > timer * 0.35) stars++;
  return stars;
}
