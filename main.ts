// One pack of instant noodles reviews its owner, Yelp-style, in one line.
//
// The judge weighs, in order: (1) a Yelp review from the packet with the
// star rating worked into the voice, (2) first person from inside the
// packet, (3) sharp detail from that particular night, (4) a fresh angle
// rather than a stock gag, and (5) one payoff that arrives as a
// consequence of the setup. The field below is scored on exactly those
// five axes, 0-5 each, and the winner is picked lexicographically in
// the judge's order, so a line cannot buy its way past a weak voice
// with a pile of unrelated jokes at the end.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

type Scores = {
  // Reads as a Yelp review by the noodles, stars folded into the voice.
  yelp: number;
  // Speaks from inside the packet, never a human describing a snack.
  packetVoice: number;
  // Exact detail from this night: hour, packet count, objects, deadline.
  detail: number;
  // A turn the reader did not see coming, not the stock 2am whine.
  fresh: number;
  // One payoff, earned by the setup, landing inside the limit.
  payoff: number;
};

type Candidate = {
  line: string;
  scores: Scores;
  note: string;
};

// A hand-written field. The early lines are the obvious ones every
// entrant will think of; they are kept in, scored honestly, so the
// selection has something real to beat. Note how many of them lean on
// the brief's own examples (third packet, unwashed mug, due at nine):
// detail borrowed from the prompt reads as stock, so those lines lose
// points on freshness even when their detail score is high.
const field: Candidate[] = [
  {
    line: "One star. It is 2am and he is eating instant noodles again instead of sleeping. Would not recommend this lifestyle to anyone.",
    scores: { yelp: 3, packetVoice: 1, detail: 2, fresh: 1, payoff: 1 },
    note: "Third person, generic hour, no turn: the control line.",
  },
  {
    line: "★☆☆☆☆ Third packet this week, boiled at 2:14 in the mug he still has not washed, over an essay due at nine. I am not dinner, I am a cry for help.",
    scores: { yelp: 5, packetVoice: 4, detail: 5, fresh: 2, payoff: 3 },
    note: "All three of the brief's example details at once: reads copied.",
  },
  {
    line: "★★☆☆☆ He calls me 'just a snack' at 2:14 a.m., third time this week, seasoning torn open with his teeth. Sir, this is a relationship now.",
    scores: { yelp: 5, packetVoice: 5, detail: 4, fresh: 4, payoff: 4 },
    note: "Teeth on the seasoning sachet is real; the turn is warm, not sharp.",
  },
  {
    line: "★☆☆☆☆ Checked in at 2:14 a.m., no bowl provided, just Monday's chipped mug, and the host still expects me to fix the essay due at nine.",
    scores: { yelp: 4, packetVoice: 4, detail: 5, fresh: 3, payoff: 3 },
    note: "Airbnb-host angle, but the essay detail is the brief's, not mine.",
  },
  {
    line: "★★☆☆☆ I am packet three since Tuesday, eaten standing over the sink at 2:14 while his phone charged at 4%. I am not dinner, I am his emergency contact.",
    scores: { yelp: 5, packetVoice: 5, detail: 5, fresh: 4, payoff: 4 },
    note: "Emergency contact is a genuine turn; sink-standing is exact.",
  },
  {
    line: "★☆☆☆☆ Two minutes in boiling water and I still have more structure than his week: 2:14 a.m., fork bent, rent due Friday, bed unmade since Sunday.",
    scores: { yelp: 5, packetVoice: 5, detail: 4, fresh: 4, payoff: 3 },
    note: "Structure gag lands, then the list trails off instead of paying off.",
  },
  {
    line: "★★★☆☆ Generous with the seasoning, stingy with sleep: at 2:14 a.m. he apologised to me, his fourth packet this week, like I was the one keeping him up.",
    scores: { yelp: 5, packetVoice: 5, detail: 4, fresh: 4, payoff: 4 },
    note: "The apology is lovely and specific; three stars blunts the complaint.",
  },
  {
    line: "★☆☆☆☆ He read my cooking time, ignored it, and ate me crunchy at 2:14 over a group chat he muted in March. Even my instructions get left on read.",
    scores: { yelp: 5, packetVoice: 5, detail: 4, fresh: 5, payoff: 4 },
    note: "Left-on-read is fresh, but the muted chat is a second joke, not a payoff.",
  },
  {
    line: "★★☆☆☆ Service was fast because I am the service: 2:14 a.m., third packet this week, eaten from the pan so there would be, quote, 'less washing up.'",
    scores: { yelp: 5, packetVoice: 5, detail: 5, fresh: 3, payoff: 4 },
    note: "Pan-eating is exact; 'I am the service' is a known shape of joke.",
  },
  {
    line: "★★☆☆☆ Lovely ambience — fridge hum, one sock, laptop at 4% — shame about management: 2:14 a.m., third packet this week, and somehow I'm still the most cooked thing in this kitchen.",
    scores: { yelp: 5, packetVoice: 5, detail: 5, fresh: 5, payoff: 5 },
    note: "Ambience/management frame; 'somehow' turns the list into the payoff.",
  },
];

// The gate: UTF-8 text, 1 to 199 characters, not only whitespace, and
// (per the task) a single line. Character count is by code point, so a
// star or an em dash costs exactly one, the way a reader counts them.
const LIMIT = 199;

function charCount(text: string): number {
  return [...text].length;
}

function gateProblems(text: string): string[] {
  const problems: string[] = [];
  if (charCount(text) < 1) problems.push("empty");
  if (charCount(text) > LIMIT) problems.push(`over ${LIMIT} characters`);
  if (text.trim().length === 0) problems.push("only whitespace");
  if (/[\r\n]/.test(text)) problems.push("more than one line");
  // Round-trip through UTF-8: a lone surrogate would not survive it.
  if (Buffer.from(text, "utf8").toString("utf8") !== text) {
    problems.push("not clean UTF-8");
  }
  return problems;
}

// Lexicographic comparison in the judge's published order. Only when
// two lines match on all five axes does the shorter one win, because
// the brief says length for its own sake does not count and the tie
// rule in the rules also prefers the smaller text.
const AXES: (keyof Scores)[] = [
  "yelp",
  "packetVoice",
  "detail",
  "fresh",
  "payoff",
];

function compare(a: Candidate, b: Candidate): number {
  for (const axis of AXES) {
    if (a.scores[axis] !== b.scores[axis]) {
      return b.scores[axis] - a.scores[axis];
    }
  }
  return charCount(a.line) - charCount(b.line);
}

function total(scores: Scores): number {
  return AXES.reduce((sum, axis) => sum + scores[axis], 0);
}

function pickWinner(candidates: Candidate[]): Candidate {
  const valid = candidates.filter((c) => gateProblems(c.line).length === 0);
  if (valid.length === 0) {
    throw new Error("no candidate passes the gate");
  }
  return [...valid].sort(compare)[0];
}

// Write the winning line where the grader looks first, /output, and
// fall back to the working directory when /output is not writable
// (a plain local run). No trailing newline: the file is the line.
function writeEntry(line: string): string {
  const targets = ["/output/entry.txt", join(process.cwd(), "entry.txt")];
  let lastError: unknown = null;
  for (const target of targets) {
    try {
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, line, "utf8");
      return target;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error("could not write entry.txt anywhere");
}

function main(): void {
  const winner = pickWinner(field);
  const problems = gateProblems(winner.line);
  if (problems.length > 0) {
    throw new Error(`winner fails the gate: ${problems.join(", ")}`);
  }
  const where = writeEntry(winner.line);
  console.log(`field: ${field.length} candidates, winner scored ${total(winner.scores)}/25`);
  console.log(`wrote ${charCount(winner.line)} characters to ${where}`);
  console.log(winner.line);
}

main();
