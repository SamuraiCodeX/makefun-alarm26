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
  const clauses = beats.map((b) => (b.at ? `${b.did} at ${b.at}` : b.did));
  // Last clause reads "believed it until 8:12", not "at 8:12".
  clauses[clauses.length - 1] = clauses[clauses.length - 1].replace(" at ", " until ");
  const body = `${clauses.slice(0, -1).join(", ")}, and ${clauses[clauses.length - 1]}`;
  return `Sorry \u2014 ${body}.`;
}

function verify(text: string): void {
  const times = [...text.matchAll(/\d{1,2}:\d{2}/g)].map((m) => m[0]);
  if (times.join(",") !== "7:00,8:12")
    throw new Error(`alarm timeline broken: ${times.join(",")}`);
  if (!text.startsWith("Sorry")) throw new Error("the alarm must apologise first");
  if (text.length === 0 || text.length > LIMIT)
    throw new Error(`excuse is ${text.length} chars, gate is ${LIMIT}`);
  if (/[\r\n]/.test(text) || text !== text.trim() || text.includes("  "))
    throw new Error("excuse must be one unpadded line");
}

const excuse = confess(MORNING);
verify(excuse);

const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, "entry.txt"), excuse, "utf8");
