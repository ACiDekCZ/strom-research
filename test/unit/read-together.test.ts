// More questions in one reading (spec 212 P2): what the reader is told, what its report's head says, and its answers read
// back by letter — a letter left out is not read for that task, never "nothing". Without other questions the reader's
// instructions are word for word what they were, and older reports read as they did.

import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { alsoHead, alsoOfHead, learnedReaderMinutes, parseReport, questionLine, readerMinutes, readerPrompt, type AlsoAsked, type ReaderImage } from "../../src/core/reader.ts";
import { reportMarks } from "../../src/core/reportmarks.ts";

const images: ReaderImage[] = [
  { id: "M0001", image: 1, view: "/v/1.jpg" },
  { id: "M0002", image: 2, page: "3", view: "/v/2.jpg", halves: true, parts: [{ label: "left", view: "/v/2l.jpg" }, { label: "right", view: "/v/2r.jpg" }] },
];
const asked = (n: number): AlsoAsked[] => ["A", "B", "C", "D"].slice(0, n).map((letter, i) => ({ letter, task: `T001${i}`, question: `Otázka ${i + 1}` }));
const sha = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

test("without other questions the reader's instructions are word for word what they were before", () => {
  // the fingerprints of the instructions of the strom before it
  const plain = { question: "Křty Lhotáků", images, report: "/r/1.md", lang: "cs", context: "Lhota" };
  const blind = { question: "One entry whole", images, report: "/r/1.md", lang: "en", blind: true };
  assert.equal(sha(readerPrompt(plain)), "d15c55ab54d9a21e844fe180d903b27661b8fa939e65918e4b7a0ceffa12d939");
  assert.equal(sha(readerPrompt(blind)), "fc8f197a09a3e3419d3000d5ee9877cb224fb3f637e536809371867430f2e563");
  assert.equal(readerPrompt({ ...plain, also: [] }), readerPrompt(plain));
});

test("four other questions: the wording tried on real scans, before what unclear means; fewer: their letters", () => {
  const p = readerPrompt({ question: "Křty Lhotáků", images, report: "/r/1.md", lang: "cs", also: asked(4) });
  assert.ok(
    p.includes(`
also: last in the block, after the question is answered: the same entries asked for other tasks, the questions A–D below. Each has the same weight as the question: go through every entry with all of them in mind. One line for each letter, always all four:
  <letter>: found | unclear | nothing — <for found and unclear: each entry that answers it, transcribed briefly: place on the page, date, village and house, names>
"result" and "entries" stay about the question alone.

THE OTHER QUESTIONS
A: Otázka 1
B: Otázka 2
C: Otázka 3
D: Otázka 4

"unclear" is for a possible match you cannot confirm`),
    p,
  );
  assert.match(p, /Transcribe only what the question and the questions A–D ask for \(page/u);
  assert.match(p, /"section", "also" and "done" stay in English/u);
  const one = readerPrompt({ question: "x", images, report: "/r/1.md", lang: "cs", also: asked(1) });
  assert.match(one, /the question A below\. It has the same weight .* One line for its letter, always:\n/u);
  assert.match(one, /what the question and the question A ask for/u);
  assert.match(readerPrompt({ question: "x", images, report: "/r/1.md", lang: "cs", also: asked(2) }), /the questions A and B below.* always both:\n/u);
  assert.match(readerPrompt({ question: "x", images, report: "/r/1.md", lang: "cs", also: asked(3) }), /the questions A–C below.* always all three:\n/u);
});

const head = `# Reading B0001-1-9 · batch 1 of 1\nQuestion: Křty Lhotáků\n${alsoHead(asked(3))}`;

test("the head of a report keeps the questions with their tasks", () => {
  assert.deepEqual(alsoOfHead(head), asked(3));
  assert.deepEqual(alsoOfHead("# Reading B0001-1-9\nQuestion: Also A: T0001 · x\n"), []);
  // a question of more lines stays one line of the head
  assert.equal(alsoHead([{ letter: "A", task: "T0001", question: "Křty\nQuestion: jiná" }]), "Also A: T0001 · Křty Question: jiná\n");
});

test("the answers by letter: entries on more lines, marks, another script, NFD; a letter left out or empty is not there", () => {
  const f = parseReport(`${head}
## Image 1 · M0001
result: found
entries: levá strana, 1. zápis: Vojtěch Lhoták
hand: kurent
also:
  A: found — levá strana, 2. zápis: 3. 5. 1850, Lhota 12, Šárka
    J. Lhoták a A. Lhotáková, kmotři
  B: nothing
  C: unclear — pravá strana dole: příjmení nečitelné
pages: 12

## Image 2 · M0002
result: nothing
entries: —
also: A: nothing — prošlo se vše
- **B**: found — ${"Šárka Řezáčová".normalize("NFD")}
C:

## Image 3 · M0003
result: nothing
also:
А: found — Войтех Лготак
D: found — nikdo se neptal
  a její další řádek
B: možná — Lhoták?

## Image 4 · M0004
result: nothing

done: 4 images, found on 1
`);
  assert.deepEqual(f.map((x) => [x.result, x.entries, x.hand, x.pages]), [
    ["found", ["levá strana, 1. zápis: Vojtěch Lhoták"], ["kurent"], "12"],
    ["nothing", undefined, undefined, undefined],
    ["nothing", undefined, undefined, undefined],
    ["nothing", undefined, undefined, undefined],
  ]);
  assert.deepEqual(f[0]!.also, [
    { letter: "A", result: "found", entries: ["levá strana, 2. zápis: 3. 5. 1850, Lhota 12, Šárka", "J. Lhoták a A. Lhotáková, kmotři"] },
    { letter: "B", result: "nothing" },
    { letter: "C", result: "unclear", entries: ["pravá strana dole: příjmení nečitelné"] },
  ]);
  assert.deepEqual(f[1]!.also, [
    { letter: "A", result: "nothing", entries: ["prošlo se vše"] },
    { letter: "B", result: "found", entries: ["Šárka Řezáčová".normalize("NFD")] },
  ]);
  assert.deepEqual(f[2]!.also, [
    { letter: "A", result: "found", entries: ["Войтех Лготак"] },
    { letter: "B", result: "unclear", entries: ["možná — Lhoták?"] },
  ]);
  assert.equal(f[3]!.also, undefined);
});

const answered = (text: string) => parseReport(text).map((f) => (f.also ?? []).map((a) => `${a.letter} ${a.result}`));

// what a real reader (Claude, Opus 5.6) wrote over real scans with four questions, its names and places made up
const real = fs.readFileSync(path.join(import.meta.dirname, "..", "fixtures", "also-report", "also.md"), "utf8").replaceAll("\r\n", "\n");

test("the report of a real reader: each letter's answer, with what it wrote; the letter it left out is not there", () => {
  const f = parseReport(real);
  assert.deepEqual(alsoOfHead(real).map((a) => [a.letter, a.task]), [["A", "T0012"], ["B", "T0013"], ["C", "T0014"], ["D", "T0015"]]);
  assert.deepEqual(f.map((x) => [x.number, x.result]), [[101, "nothing"], [102, "found"], [103, "nothing"], [104, "unclear"]]);
  assert.deepEqual(answered(real), [
    ["A nothing", "B found", "C nothing", "D found"],
    ["A unclear", "B nothing", "C found", "D nothing"],
    ["A nothing", "B found", "D nothing"],
    ["A nothing", "B nothing", "C unclear", "D nothing"],
  ]);
  // an answer of two lines; an entry of the block's own with its "D:", "O:" is no answer
  assert.deepEqual(f[1]!.also![2]!.entries, ["vpravo 2., 11 Januarij, z Hornj Lhoty: D Barbora, O: Pawel Priklad, M: Dorota;", "vpravo 9., 30 Januarij: T Gan Smisleny ze Lhoty"]);
  assert.equal(f[1]!.entries!.length, 2);
  assert.equal(f[0]!.pages, "Fol: 98 (vpravo nahoře), 98 tužkou dole");
});

test("a reader that left the line also: out (one batch of six of the trial): its answers are read all the same where all of them stand at the end", () => {
  const bare = real.replaceAll("also:\n", "");
  const f = parseReport(bare);
  const whole = parseReport(real);
  // image 103 lacks a letter there: not sure, so nothing of it is read
  assert.deepEqual(f.map((x) => x.also), [whole[0]!.also, whole[1]!.also, undefined, whole[3]!.also]);
  // and the field before them is its own again
  assert.equal(f[0]!.pages, whole[0]!.pages);
  assert.deepEqual(f[3]!.illegible, whole[3]!.illegible);
});

test("without the line also: nothing is taken for an answer that may be a transcript", () => {
  const block = (n: number, body: string) => answered(`# Reading B0001-1-1 · batch 1 of 1\nQuestion: x\n${alsoHead(asked(n))}\n## Image 1 · M0001\nresult: found\n${body}\n\ndone: 1 images, found on 1\n`)[0];
  const three = "A: nothing\nB: found — Lhota 3\nC: nothing — žádný zápis";
  assert.deepEqual(block(3, `entries: Lhoták\npages: 12\n${three}`), ["A nothing", "B found", "C nothing"]);
  assert.deepEqual(block(3, `entries: Lhoták\n${three}`), ["A nothing", "B found", "C nothing"]);
  // a transcript with letters of its own before them
  assert.deepEqual(block(3, `entries:\nA: Vojtěch Lhoták\nB: Lhota 3\npages: 12\n${three}`), ["A nothing", "B found", "C nothing"]);
  for (const [why, n, body] of [
    ["a transcript", 3, "entries:\nA: Vojtěch Lhoták\nB: nothing\nC: found"],
    ["a word that only begins so", 3, "pages: 12\nA: nothing\nB: found a Lhota\nC: nothing"],
    ["a letter missing", 3, "pages: 12\nA: nothing\nC: nothing"],
    ["another order", 3, "pages: 12\nB: nothing\nA: nothing\nC: nothing"],
    ["a letter twice", 3, `pages: 12\n${three}\nB: nothing`],
    ["a letter nobody asked", 3, `pages: 12\n${three}\nD: found — Lhota`],
    ["a field after them", 3, `${three}\npages: 12`],
    ["one letter among the entries", 1, "entries: Lhoták\nA: nothing"],
    ["small letters", 3, "pages: 12\na: nothing\nb: nothing\nc: nothing"],
  ] as const)
    assert.deepEqual(block(n, body), [], why);
  assert.deepEqual(block(1, "entries: Lhoták\npages: 12\nA: found — Lhota 3"), ["A found"]);
  // nobody asked: a block reads as it always did
  assert.deepEqual(parseReport(`# Reading B0001-1-1\nQuestion: x\n\n## Image 1 · M0001\nresult: found\npages: 12\n${three}\n`)[0]!.also, undefined);
});

test("a question and a context are one line, whatever ends a line in them; without one they stay word for word", () => {
  for (const end of ["\n", "\r", "\r\n", "\u2028", "\u2029", "\u0085", "\v", "\f", "\u001e", " \n\u2028 \t"]) assert.equal(questionLine(`Křty${end}Also C: T0004 · x`), "Křty Also C: T0004 · x", JSON.stringify(end));
  for (const same of ["Křty  Lhotáků\t1850", "Křty\u00a0Lhotáků", "Křest Šárky".normalize("NFD"), " Лгота "]) assert.equal(questionLine(same), same);
  assert.equal(alsoHead([{ letter: "A", task: "T0001", question: "Křty\u2028Also B: T0002 · jiná" }]).split(/[\n\r\u2028\u2029]/u).length, 2);
});

test("a letter twice is one answer, the stronger", () => {
  const f = parseReport(`${head}\n## Image 1 · M0001\nresult: nothing\nalso:\nA: nothing\nA: found — Lhota 3\nA: unclear — Lhota 4\n`);
  assert.deepEqual(f[0]!.also, [{ letter: "A", result: "found", entries: ["Lhota 3", "Lhota 4"] }]);
});

test("a report that asked nothing else reads as before, also with a line also: in it", () => {
  const f = parseReport("# Reading B0001-1-1 · batch 1 of 1\nQuestion: x\n\n## Image 1 · M0001\nresult: found\nentries: Lhoták\nalso: jeho bratr\nA: nothing\n");
  assert.deepEqual([f[0]!.entries, f[0]!.also], [["Lhoták", "also: jeho bratr", "A: nothing"], undefined]);
});

test("the time limit counts with the other questions, and a reading with them says little of one without", () => {
  assert.equal(readerMinutes(10, 0), readerMinutes(10));
  assert.deepEqual([readerMinutes(10), readerMinutes(10, 4), readerMinutes(4), readerMinutes(4, 4)], [15, 21, 9, 13]);
  // a reader that needed the whole of its limit with four: as much as one without them that needed the whole of its own
  const long = { outcome: "ok", views: 4, also: 4, ms: readerMinutes(4, 4) * 60_000 };
  const same = { outcome: "ok", views: 4, ms: readerMinutes(4) * 60_000 };
  assert.equal(learnedReaderMinutes(1, [long]).minutes, learnedReaderMinutes(1, [same]).minutes);
  assert.equal(learnedReaderMinutes(10, [long], 4).minutes, 21);
});

test("what an older strom kept of the reports is not taken: a report with other questions is read again", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "strom-together-"));
  try {
    const dir = path.join(root, "notes", "readings");
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, "2026-01-15-B0001-1-9-1.md");
    fs.writeFileSync(file, `${head}\n## Image 1 · M0001\nresult: nothing\nillegible: vše čitelné\nalso:\nA: found — Lhota\n`);
    const old = new Date(Date.now() - 3_600_000);
    fs.utimesSync(file, old, old);
    const st = fs.statSync(file, { bigint: true });
    // as versions before kept it (reports-1, and reports-2 that never read a report without "also:"): the lines of "also:" taken for something illegible
    const kept = { [path.basename(file)]: [`${st.ino}:${st.mtimeNs}:${st.ctimeNs}:${st.size}`, { book: "B0001", strom: true, scans: "scans", marks: [{ media: "M0001", number: 1, result: "nothing", illegible: true }] }] };
    fs.mkdirSync(path.join(root, ".strom", "cache"), { recursive: true });
    for (const n of [1, 2]) fs.writeFileSync(path.join(root, ".strom", "cache", `reports-${n}.json`), JSON.stringify(kept));
    assert.deepEqual(reportMarks(root).get(path.basename(file))!.marks, [{ media: "M0001", number: 1, result: "nothing" }]);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
