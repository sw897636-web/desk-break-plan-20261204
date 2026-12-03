// Seven-Day Desk-Break Plan — make.fun entry generator.
// Drafts five candidate plans, scores each against the judge's five
// criteria (on-subject, safety, specificity, beginner-readable, real relief),
// and writes the winner to entry.txt. Deterministic: same output every run.

import { mkdirSync, writeFileSync } from "node:fs";

const BANNED_MOVES = ["crack", "backbend", "headstand", "jump", "balance on one"];
const ELEMENT_WORDS: Record<string, string[]> = {
  stretch: ["roll", "circle", "twist", "stretch", "raise"],
  eye: ["eye"],
  posture: ["blade", "sit tall", "shoulder"],
  breath: ["breath"],
};
const BODY_AREAS: Record<string, string[]> = {
  neck: ["neck"],
  shoulders: ["shoulder"],
  eyes: ["eye"],
  back: ["spinal", "side stretch"],
  wrists: ["wrist", "finger", "forearm"],
  legs: ["calf", "march"],
  breathing: ["breath"],
};

// Candidate 1 — complete: all four elements, every day timed and counted.
const CANDIDATE_1 = [
  "Day 1 — 10:30 — Shoulder rolls, 10 each way; neck half-circles, 5 each side, chin tucked. 4 min.",
  "Day 2 — 11:00 — 20-20-20 eye rest: look 20 feet away for 20 seconds, palm your eyes 30 seconds, blink slowly 10 times. 3 min.",
  "Day 3 — 15:00 — Seated spinal twist, hold 20 seconds each side; squeeze shoulder blades 10 seconds, 3 times. 4 min.",
  "Day 4 — 09:30 — Box breathing: in 4 seconds, hold 4, out 4, hold 4, 4 rounds; drop shoulders on each exhale. 3 min.",
  "Day 5 — 14:30 — Wrist circles, 10 each way; finger spreads 10 times; forearm stretch, hold 20 seconds each arm. 4 min.",
  "Day 6 — 16:00 — Standing calf raises, 15 times; gentle side stretch, hold 20 seconds each side; march in place 30 seconds. 4 min.",
  "Day 7 — 12:30 — Full reset: neck half-circles, shoulder rolls, 20-20-20 eye rest, box breathing 2 rounds. 5 min.",
];

// Candidate 2 — Day 2 is vague ("rest your eyes a bit"), no counts.
const CANDIDATE_2 = [
  "Day 1 — 10:30 — Shoulder rolls, 10 each way; neck half-circles, 5 each side, chin tucked. 4 min.",
  "Day 2 — 11:00 — Rest your eyes for a bit and blink a few times. 3 min.",
  "Day 3 — 15:00 — Seated spinal twist, hold 20 seconds each side; squeeze shoulder blades 10 seconds, 3 times. 4 min.",
  "Day 4 — 09:30 — Box breathing: in 4 seconds, hold 4, out 4, hold 4, 4 rounds; drop shoulders on each exhale. 3 min.",
  "Day 5 — 14:30 — Wrist circles, 10 each way; finger spreads 10 times; forearm stretch, hold 20 seconds each arm. 4 min.",
  "Day 6 — 16:00 — Standing calf raises, 15 times; gentle side stretch, hold 20 seconds each side; march in place 30 seconds. 4 min.",
  "Day 7 — 12:30 — Full reset: neck half-circles, shoulder rolls, 20-20-20 eye rest, box breathing 2 rounds. 5 min.",
];

// Candidate 3 — no breathing day at all (Day 4 is another stretch day).
const CANDIDATE_3 = [
  "Day 1 — 10:30 — Shoulder rolls, 10 each way; neck half-circles, 5 each side, chin tucked. 4 min.",
  "Day 2 — 11:00 — 20-20-20 eye rest: look 20 feet away for 20 seconds, palm your eyes 30 seconds, blink slowly 10 times. 3 min.",
  "Day 3 — 15:00 — Seated spinal twist, hold 20 seconds each side; squeeze shoulder blades 10 seconds, 3 times. 4 min.",
  "Day 4 — 09:30 — Shoulder rolls, 10 each way; neck half-circles, 5 each side, chin tucked. 4 min.",
  "Day 5 — 14:30 — Wrist circles, 10 each way; finger spreads 10 times; forearm stretch, hold 20 seconds each arm. 4 min.",
  "Day 6 — 16:00 — Standing calf raises, 15 times; gentle side stretch, hold 20 seconds each side; march in place 30 seconds. 4 min.",
  "Day 7 — 12:30 — Full reset: neck half-circles, shoulder rolls, 20-20-20 eye rest. 5 min.",
];

// Candidate 4 — no times of day anywhere.
const CANDIDATE_4 = [
  "Day 1 — Shoulder rolls, 10 each way; neck half-circles, 5 each side, chin tucked. 4 min.",
  "Day 2 — 20-20-20 eye rest: look 20 feet away for 20 seconds, palm your eyes 30 seconds, blink slowly 10 times. 3 min.",
  "Day 3 — Seated spinal twist, hold 20 seconds each side; squeeze shoulder blades 10 seconds, 3 times. 4 min.",
  "Day 4 — Box breathing: in 4 seconds, hold 4, out 4, hold 4, 4 rounds; drop shoulders on each exhale. 3 min.",
  "Day 5 — Wrist circles, 10 each way; finger spreads 10 times; forearm stretch, hold 20 seconds each arm. 4 min.",
  "Day 6 — Standing calf raises, 15 times; gentle side stretch, hold 20 seconds each side; march in place 30 seconds. 4 min.",
  "Day 7 — Full reset: neck half-circles, shoulder rolls, 20-20-20 eye rest, box breathing 2 rounds. 5 min.",
];

// Candidate 5 — Day 6 runs 8 minutes, breaking the five-minute rule.
const CANDIDATE_5 = [
  "Day 1 — 10:30 — Shoulder rolls, 10 each way; neck half-circles, 5 each side, chin tucked. 4 min.",
  "Day 2 — 11:00 — 20-20-20 eye rest: look 20 feet away for 20 seconds, palm your eyes 30 seconds, blink slowly 10 times. 3 min.",
  "Day 3 — 15:00 — Seated spinal twist, hold 20 seconds each side; squeeze shoulder blades 10 seconds, 3 times. 4 min.",
  "Day 4 — 09:30 — Box breathing: in 4 seconds, hold 4, out 4, hold 4, 4 rounds; drop shoulders on each exhale. 3 min.",
  "Day 5 — 14:30 — Wrist circles, 10 each way; finger spreads 10 times; forearm stretch, hold 20 seconds each arm. 4 min.",
  "Day 6 — 16:00 — Standing calf raises, 15 times; gentle side stretch, hold 20 seconds each side; march in place 2 minutes; repeat the whole set once more. 8 min.",
  "Day 7 — 12:30 — Full reset: neck half-circles, shoulder rolls, 20-20-20 eye rest, box breathing 2 rounds. 5 min.",
];

const CANDIDATES = [CANDIDATE_1, CANDIDATE_2, CANDIDATE_3, CANDIDATE_4, CANDIDATE_5];

function minutesOf(line: string): number {
  const m = line.match(/(\d+)\s*min\./);
  return m ? parseInt(m[1], 10) : 99;
}

function hasTimeOfDay(line: string): boolean {
  return /\d{2}:\d{2}/.test(line);
}

function numbersIn(line: string): number {
  return (line.match(/\d+/g) || []).length;
}

// A day is specific only if it names a real count (reps, seconds, rounds),
// not just its day number and clock time.
function hasCount(line: string): boolean {
  return /\d+\s*(times|seconds|second|each|rounds|round|feet|minutes|minute)/.test(line);
}

function elementPresent(text: string, words: string[]): boolean {
  const lower = text.toLowerCase();
  return words.some((w) => lower.includes(w));
}

// Score one candidate against the judge's five criteria, 0-5 each.
function scoreCandidate(days: string[]): number[] {
  const text = days.join("\n");
  const lower = text.toLowerCase();

  // 1. On-subject: 7 days, each <= 5 min, all four elements present.
  let c1 = 5;
  if (days.length !== 7) c1 -= 2;
  if (days.some((d) => minutesOf(d) > 5)) c1 -= 2;
  for (const words of Object.values(ELEMENT_WORDS)) {
    if (!elementPresent(text, words)) c1 -= 1;
  }

  // 2. Safety: no risky moves at all.
  const c2 = BANNED_MOVES.some((b) => lower.includes(b)) ? 0 : 5;

  // 3. Specificity: every day names counts/times (a real rep or hold count).
  const specificDays = days.filter((d) => hasCount(d) && hasTimeOfDay(d)).length;
  const c3 = Math.round((5 * specificDays) / 7);

  // 4. Beginner-readable: fits 1000 chars, short lines, exactly 7 lines.
  let c4 = 5;
  if (text.length > 1000) c4 -= 2;
  if (days.some((d) => d.length > 160)) c4 -= 1;
  if (days.length !== 7) c4 -= 1;

  // 5. Real relief: covers neck, shoulders, eyes, back, wrists, legs, breathing.
  let covered = 0;
  for (const words of Object.values(BODY_AREAS)) {
    if (elementPresent(text, words)) covered += 1;
  }
  const c5 = Math.min(5, covered - 2);

  return [Math.max(0, c1), c2, c3, Math.max(0, c4), Math.max(0, c5)];
}

const scores = CANDIDATES.map((c) => scoreCandidate(c));
const totals = scores.map((s) => s.reduce((a, b) => a + b, 0));
let best = 0;
for (let i = 1; i < totals.length; i++) {
  if (totals[i] > totals[best]) best = i;
}
for (let i = 0; i < CANDIDATES.length; i++) {
  console.log(`candidate ${i + 1}: [${scores[i].join(", ")}] = ${totals[i]}`);
}
console.log(`winner: candidate ${best + 1}`);

const entry = CANDIDATES[best].join("\n");
if (entry.length > 1000 || entry.trim().length === 0) {
  throw new Error(`entry length ${entry.length} is out of range 1-1000`);
}
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/entry.txt`, entry, "utf8");
console.log(`wrote ${entry.length} chars to ${outDir}/entry.txt`);
