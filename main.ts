// I Snoozed Myself and Believed the Dream — reviser pass, 26 Dec 2026.
// The excuse is a timeline of the alarm's morning: snooze, dream, applause,
// belief. Reviser adds the tiny round of applause the alarm gave itself in
// the dream — the guilty detail that makes the confession sting — and the
// clock times are data, so the story can never drift out of order.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LIMIT = 160;

type Beat = { at: string | null; did: string };

const MORNING: Beat[] = [
  { at: "7:00", did: "I snoozed myself" },
  { at: null, did: "dreamed I'd woken you" },
  { at: null, did: "gave myself a tiny round of applause" },
  { at: "8:12", did: "believed it" },
];

function confess(beats: Beat[]): string {
  if (beats.length < 2)
    throw new Error("an excuse needs at least a snooze and a consequence");
  for (const beat of beats) {
    if (beat.did.trim() !== beat.did || beat.did.length === 0)
      throw new Error("every beat must be a clean, non-empty clause");
    if (beat.at !== null && !/^\d{1,2}:\d{2}$/.test(beat.at))
      throw new Error(`beat time is not a clock time: ${beat.at}`);
  }
  const clauses = beats.map((b) => (b.at ? `${b.did} at ${b.at}` : b.did));
  // Last clause reads "believed it until 8:12", not "at 8:12".
  clauses[clauses.length - 1] = clauses[clauses.length - 1].replace(" at ", " until ");
  const body = `${clauses.slice(0, -1).join(", ")}, and ${clauses[clauses.length - 1]}`;
  return `Sorry \u2014 ${body}.`;
}

function verify(text: string): void {
  // The confession lands because the clock tells on the alarm: snooze at
  // 7:00, belief until 8:12. Pin the times AND their chronological order,
  // so a swapped beat can never make the excuse nonsensical.
  const times = [...text.matchAll(/\d{1,2}:\d{2}/g)].map((m) => m[0]);
  if (times.join(",") !== "7:00,8:12")
    throw new Error(`alarm timeline broken: ${times.join(",")}`);
  const toMinutes = (clock: string): number => {
    const [hours, minutes] = clock.split(":").map(Number);
    return hours * 60 + minutes;
  };
  if (toMinutes(times[0]) >= toMinutes(times[1]))
    throw new Error("the snooze must come before the waking-up");
  // Story beats must appear in the order the morning actually happened.
  const beatsInOrder = [
    "I snoozed myself",
    "dreamed I'd woken you",
    "tiny round of applause",
    "believed it until 8:12",
  ] as const;
  let cursor = -1;
  for (const beat of beatsInOrder) {
    const at = text.indexOf(beat);
    if (at <= cursor) throw new Error(`beat missing or out of order: ${beat}`);
    cursor = at;
  }
  if (!text.startsWith("Sorry \u2014 "))
    throw new Error("the alarm must apologise first");
  if (text.length === 0 || text.length > LIMIT)
    throw new Error(`excuse is ${text.length} chars, gate is ${LIMIT}`);
  if (/[\t\r\n]/.test(text) || text !== text.trim() || text.includes("  "))
    throw new Error("excuse must be one unpadded line");
  // One sentence, one full stop, right at the end.
  if (!text.endsWith(".") || text.indexOf(".") !== text.length - 1)
    throw new Error("excuse must be a single sentence ending in a period");
}

const excuse = confess(MORNING);
verify(excuse);

const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, "entry.txt"), excuse, "utf8");
