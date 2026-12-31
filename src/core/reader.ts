// Readers: an agent with a clean context that looks at a batch of images and
// writes down what is on them — and nothing else. The main researcher gets
// back a short report instead of a context full of images.
//
// From measurements in earlier research: an image stays in the context of whoever
// opened it and is paid for on every later turn, so the cost of a reader grows
// with the square of its batch; ten images per reader cost a third per image
// of fifty. Readers never write to the research; the researcher records what
// they found (and what they did not: a search "by reader").

import { foldText } from "./text.ts";
import type { Env } from "./paths.ts";

export const BATCH = 10;
export const BATCH_MAX = 12;

/**
 * A reader's time limit by what it is given (found live: one crop, a reader stuck for the 15 minutes every reader had,
 * the agent waiting on it): a few minutes to start and write its report, a minute more for each view it opens — never
 * less than the floor, never more than the ceiling (the limit of a full batch). --minutes sets it by hand.
 */
export const READER_MINUTES_BASE = 5;
export const READER_MINUTES_PER_VIEW = 1;
export const READER_MINUTES_FLOOR = 6;
export const READER_MINUTES_CEILING = 15;

/** The time limit of a reader of so many views, in minutes. */
export function readerMinutes(views: number, also = 0): number {
  const one = Math.min(READER_MINUTES_CEILING, Math.max(READER_MINUTES_FLOOR, READER_MINUTES_BASE + READER_MINUTES_PER_VIEW * Math.max(1, views)));
  return withAlso(one, also);
}

/** Minutes of a reader asked questions of other tasks too: longer by their share, also the most a full batch gets. */
const withAlso = (minutes: number, also: number): number => (also > 0 ? Math.ceil(minutes * (1 + READER_ALSO_SHARE * also)) : minutes);

/**
 * How much longer a reader takes for each question of another task asked beside its own (spec 212, trial 3: 127 s a
 * batch with four of them, 90 s without).
 */
export const READER_ALSO_SHARE = 0.1;

/**
 * A reader's time limit learned from the readers of the same agent and model before it (found live: a reader of one
 * crop stopped at its 6 minutes with no result, the same reading with 12 done in 4): the last READER_LEARN_RECENT of
 * them that ran to an end — done, or stopped at their limit. Each says what share of its own limit by the formula it
 * needed (its time against readerMinutes of its views, so a long batch says little of one crop): one done needed that
 * share, one stopped more than it had. The next reader gets its formula's limit times the largest share, with room
 * (×READER_LEARN_DONE after one done, ×READER_LEARN_STOPPED after one stopped) — never less than the formula, never more
 * than the ceiling. Only how long strom waits for a reader; never what it reads or asks an archive for.
 */
export const READER_LEARN_RECENT = 10;
export const READER_LEARN_DONE = 1.5;
export const READER_LEARN_STOPPED = 2;

/** What a reader before said of its time (its record in readers.jsonl). */
export interface ReaderTime {
  outcome?: string;
  views?: number;
  /** The questions of other tasks it was asked beside its own. */
  also?: number;
  /** How long it ran: strom's own measure, else the agent's. */
  ms?: number;
  /** The limit it had. */
  minutes?: number;
}

/** The time limit of a reader of so many views after these readers of the same agent and model (oldest first). */
export function learnedReaderMinutes(views: number, earlier: ReaderTime[], also = 0): { minutes: number; learned: boolean } {
  const base = readerMinutes(views, also);
  let need = 0;
  for (const r of earlier.filter((x) => x.outcome === "ok" || x.outcome === "timeout").slice(-READER_LEARN_RECENT)) {
    const ran = (r.ms ?? 0) / 60_000;
    // stopped at its limit: it needed more than it had
    const took = r.outcome === "timeout" ? Math.max(r.minutes ?? 0, ran) : ran;
    if (!(took > 0)) continue;
    const share = took / readerMinutes(r.views ?? 1, r.also);
    need = Math.max(need, share * (r.outcome === "timeout" ? READER_LEARN_STOPPED : READER_LEARN_DONE) * base);
  }
  const minutes = Math.min(withAlso(READER_MINUTES_CEILING, also), Math.max(base, Math.ceil(need)));
  return { minutes, learned: minutes > base };
}

/**
 * A reader silent after a retry of its agent's service (Claude Code's api_retry, then not one line — found live: 14.5
 * minutes to its time limit, two readers taken for readers without a result and the batches made smaller for it): it is
 * stopped after this long (and the delay the retry said) and resumed once where it stopped, with the time it had left
 * (runners/claude.ts); silent again, it ends at once — halted, its service failed, nothing of the reading
 * (core/readstats.ts). STROM_READER_STALL_MS sets it (tests).
 */
export const READER_STALL_MS = 150_000;

/** What a reader resumed after its service went silent is told. */
export const READER_STALL_PROMPT =
  "The connection to the model's service broke off and you are started again. Go on where you stopped: the images not yet in your report, each block added as before — never a block that is in it already. Then the done line.";

/** The watch of a reader's silence after a retry of its service (RunOptions.stalled). */
export function readerStall(env: Env): { ms: number; prompt: string } {
  const set = Number(env.STROM_READER_STALL_MS);
  return { ms: Number.isFinite(set) && set > 0 ? set : READER_STALL_MS, prompt: READER_STALL_PROMPT };
}

/** "time limit of one reader" of the options --minutes. */
export const READER_MINUTES_HELP = `time limit of one reader (default: ${READER_MINUTES_BASE} min and ${READER_MINUTES_PER_VIEW} for each view it opens, at least ${READER_MINUTES_FLOOR}, more where earlier readers of the same agent and model needed it, at most ${READER_MINUTES_CEILING})`;

export interface ReaderImage {
  /** M0012 */
  id: string;
  image?: number | undefined;
  page?: string | undefined;
  /** Absolute path of the view to open. */
  view: string;
  /** A region too big for one look: its overlapping parts at full resolution. */
  parts?: { label: string; view: string }[];
  /** The parts are the left and right half of a double page (each page sharper than the whole image in one view). */
  halves?: boolean;
}

/** How many views a reader opens for an image. */
export function viewCount(i: Pick<ReaderImage, "parts">): number {
  return i.parts?.length || 1;
}

/** A question of another task asked in the same reading, under its letter. */
export interface AlsoAsked {
  letter: string;
  task: string;
  question: string;
}

/** What a reader answered to one of them in an image's block. */
export interface AlsoAnswer {
  letter: string;
  result: "found" | "nothing" | "unclear";
  entries?: string[];
}

/** The letters of the questions of other tasks, in their order. */
export const ALSO_LETTERS = ["A", "B", "C", "D"] as const;

/**
 * A question or a context as one line: every end of a line a reader or a program knows (CR, U+2028, U+2029, NEL, …) and
 * every control character a space — a line of its own would be one more line of the report's head ("Also C: …"). One
 * without any of them stays word for word what it was, its spaces and tabs too.
 */
export function questionLine(text: string): string {
  return text.replace(/[\p{Cc}\p{Zl}\p{Zp}\s]+/gu, (run) => (/[^\t\p{Zs}\uFEFF]/u.test(run) ? " " : run));
}

/** The lines of a report's head for the questions of other tasks ("Also A: T0012 · <question>"), each with its end of line. */
export function alsoHead(also: readonly AlsoAsked[]): string {
  return also.map((a) => `Also ${a.letter}: ${a.task} · ${questionLine(a.question).trim()}\n`).join("");
}

/** The questions of other tasks a report's head says it was asked. */
export function alsoOfHead(head: string): AlsoAsked[] {
  return [...head.matchAll(/^Also ([A-D]): (T\d+) · (.+)$/gmu)].map((m) => ({ letter: m[1]!, task: m[2]!, question: m[3]!.trim() }));
}

export interface Finding {
  /** The M… id of the block's head, else its image number (as before). */
  image: string;
  result: "found" | "nothing" | "unclear";
  /** The image number of the head ("## Image 57 · M0012"). */
  number?: number | undefined;
  media?: string | undefined;
  /** Each entry the reader wrote, one per line, as written. */
  entries?: string[];
  /** What the reader could not read — also in a "nothing" block, where a possible match may hide. */
  illegible?: string[];
  certainty?: string[];
  hand?: string[];
  /** The page numbers written on the image. */
  pages?: string | undefined;
  /** A jump in the page numbering, pages missing before this image. */
  gaps?: string[];
  /** Another part of the book begins here (place, year, kind of record). */
  section?: string[];
  /**
   * What the reader answered to the questions of other tasks asked beside its own (spec 212), by their letter — only
   * those the head of the report asks. A letter the reader left out is not here: not read for that task, never "nothing".
   */
  also?: AlsoAnswer[];
  /** The block as the reader wrote it (without its "## " head). */
  text: string;
}

/**
 * Split into batches of at most `size` views (never more than BATCH_MAX): what a reader opens stays in its context,
 * so a double page read as its two halves counts twice. An image of more views than that is a batch of its own.
 * As few batches as that takes, and as even as they can be (11 images by ten: 6 and 5, never 10 and a reader for one
 * image); `even: false` fills each to the full size in order (a batch taken while more images are still coming).
 */
export function batches<T>(items: T[], size = BATCH, views: (item: T) => number = () => 1, o: { even?: boolean } = {}): T[][] {
  const n = Math.max(1, Math.min(BATCH_MAX, size));
  const fill = (cap: number): T[][] => {
    const out: T[][] = [];
    let open: T[] = [];
    let count = 0;
    for (const item of items) {
      const v = Math.max(1, views(item));
      if (open.length && count + v > cap) {
        out.push(open);
        open = [];
        count = 0;
      }
      open.push(item);
      count += v;
    }
    if (open.length) out.push(open);
    return out;
  };
  const full = fill(n);
  if (o.even === false || full.length < 2) return full;
  // the smallest cap that needs no more batches than the full size does: the views spread evenly over them
  const total = items.reduce((s, item) => s + Math.max(1, views(item)), 0);
  for (let cap = Math.ceil(total / full.length); cap < n; cap++) {
    const even = fill(cap);
    if (even.length <= full.length) return even;
  }
  return full;
}

/**
 * The last line of a report's head while its reader writes: each block goes in its place with the line after it again,
 * so a reader never has to retype the question (a long line written from memory: an edit that fails, N0292). Taken out
 * of the report when the reader ends; never a block's.
 */
export const NEXT_BLOCK = "<!-- next image block -->";

/** A report without the line its reader added each block at. */
export function withoutNextBlock(text: string): string {
  return text
    .split("\n")
    .filter((l) => l.trim() !== NEXT_BLOCK)
    .join("\n");
}

/**
 * What a reader is told of the questions of other tasks (spec 212): the wording tried on real scans with four of them
 * (trial 3) — changed only after another trial. `field`: the field of the block and the questions; `which`: their name.
 */
function alsoPrompt(also: readonly AlsoAsked[]): { field: string; which: string } {
  const one = also.length === 1;
  const letters = also.map((a) => a.letter);
  const which = one ? `question ${letters[0]}` : `questions ${letters.length === 2 ? letters.join(" and ") : `${letters[0]}–${letters.at(-1)}`}`;
  const all = one ? "always" : `always ${letters.length === 2 ? "both" : `all ${letters.length === 3 ? "three" : "four"}`}`;
  return {
    which,
    field: `also: last in the block, after the question is answered: the same entries asked for other tasks, the ${which} below. ${one ? "It" : "Each"} has the same weight as the question: go through every entry with all of them in mind. One line for ${one ? "its" : "each"} letter, ${all}:
  <letter>: found | unclear | nothing — <for found and unclear: each entry that answers it, transcribed briefly: place on the page, date, village and house, names>
"result" and "entries" stay about the question alone.

THE OTHER QUESTIONS
${also.map((a) => `${a.letter}: ${questionLine(a.question).trim()}`).join("\n")}

`,
  };
}

export function readerPrompt(o: { question: string; images: ReaderImage[]; report: string; lang: string; context?: string | undefined; blind?: boolean; also?: readonly AlsoAsked[] }): string {
  const also = o.also?.length ? alsoPrompt(o.also) : undefined;
  return `You are a READER for a genealogical research. You are not the researcher: you do not decide
anything and you do not write anywhere except your report file. Do not run any commands.

THE QUESTION
${o.question}
${o.context ? `\nWhat the researcher knows (to recognise the family — never to fill in what you cannot read):\n${o.context}\n` : ""}${o.blind ? "\nThis is a BLIND reading: transcribe what is written, exactly; do not interpret or complete names from expectations.\n" : ""}
THE IMAGES (open each file with your image reader, one at a time, in this order)
${o.images.some((i) => i.halves) ? "A double page comes as its two halves, each sharper than the whole image; they overlap at the gutter. An entry may\nrun across both pages: read the two halves of an image together, line by line, and write one block for the image.\n" : ""}${o.images
  .map((i) => {
    const head = `- ${i.id}${i.image !== undefined ? ` · image ${i.image}` : ""}${i.page ? ` · page ${i.page}` : ""}`;
    if (i.parts?.length && i.halves)
      return `${head} — a double page in two halves:\n${i.parts.map((p) => `    ${p.label}: ${p.view}`).join("\n")}`;
    return i.parts?.length
      ? `${head} — ${i.parts.length} overlapping parts at full resolution, read them together:\n${i.parts.map((p) => `    ${p.label}: ${p.view}`).join("\n")}`
      : `${head}: ${i.view}`;
  })
  .join("\n")}

THE REPORT
Write your report to ${o.report} AS YOU GO — after every image, not at the end. Its first lines are
strom's, the last of them this line:
${NEXT_BLOCK}
Add each image block with one edit of the file: replace that line with your block followed by the same
line, so that it stays the last one. Never type out the question or any other line of strom's (a long
line written from memory does not match), and never write the whole file again.
For every image, this block (in ${o.lang === "en" ? "English" : `the research language (${o.lang})`}; transcriptions in the language of the record;
the words "Image", "result", "found", "nothing", "unclear", "entries", "illegible", "hand", "certainty", "pages",
"gaps", "section"${also ? ', "also"' : ""} and "done" stay in English — strom reads them):

## Image <image number> · <M… id>
result: found | nothing | unclear
entries: every entry that answers the question — word for word as written (the original
  language and spelling), where it stands (left/right page, which entry from the top) and the
  column it stands in: date, house, names, parents, godparents/witnesses, remarks; one entry per line
illegible: what you could not read, and where (leave the line out when everything was legible)
hand: the writing (ink, script, language, abbreviations)
certainty: for each name in an entry, how sure you are (%)
pages: the page number(s) written on the image, as written (leave the line out when there is none)
gaps: only when pages are missing before this image — the numbering jumps, a page is cut out or
  left blank: what you see, e.g. "pages 87–94 missing: 86 is followed by 95"
section: only when another part of the book begins on this image (another place, year or kind
  of record): what it is

${also?.field ?? ""}"unclear" is for a possible match you cannot confirm: a name you cannot read while the other
details fit (age, house, date, parents), or a name you are not sure of. Write it as an entry, with
where it stands and why it might answer the question — never hide it inside a "nothing" block: the
researcher looks at that place closer before the range counts as searched in vain.
Transcribe only what the question${also ? ` and the ${also.which} ask` : " asks"} for (page numbers and headings only, the entries of one
surname, one entry whole): nothing else, however much is on the page.
"nothing" is a valid and valuable result: say what you checked. "Illegible" beats a guess.
When all images are done, finish with one line: "done: <n> images, found on <image numbers or none>".`;
}

const FIELDS = ["result", "entries", "illegible", "hand", "certainty", "pages", "gaps", "section"] as const;
type Field = (typeof FIELDS)[number] | "also";
const LIST_FIELDS = ["entries", "illegible", "certainty", "hand", "gaps", "section"] as const;
/** "result: found", "- **illegible:** …" — a field of a block; its key stays English in every language. */
const FIELD = /^\s*(?:[-*]\s+)?\**(\p{L}+)\**\s*:\**\s*(.*)$/u;

/** Words a reader writes for "nothing here" (any language strom speaks, and some more). */
const NONE = new Set(["none", "nothing", "no", "na", "n", "nil", "nic", "zadne", "zadny", "zadna", "neni", "nichts", "kein", "keine", "keiner", "keines", "brak", "nie", "nema", "nemam", "нет", "ничего", "немає", "нема", "ninguno", "nada", "aucun", "rien", "nessuno", "niente"]);
const LEGIBLE = /^(?:(?:all|everything|fully|vse|vsechno|alles|komplett|uplne|wszystko|все)\s+)?(?:(?:is|je|ist|jest)\s+)?(?:gut\s+)?(?:legible|readable|citelne|citelny|lesbar|czytelne|читаемо|разборчиво)$/u;

/**
 * Five words and more: neither of the two (NONE goes with at most four, LEGIBLE has at most four) — told without folding
 * the text, which costs seconds over all the reports of a long research.
 */
const FIVE_WORDS = /^[^\p{L}\p{N}\u0300-\u036f]*(?:[\p{L}\p{N}][\p{L}\p{N}\u0300-\u036f]*[^\p{L}\p{N}\u0300-\u036f]+){4}[\p{L}\p{N}]/u;

/** A value that says nothing: "—", "none", "nic", "all legible", "none — everything legible". */
export function saysNothing(v: string): boolean {
  return !FIVE_WORDS.test(v) && saysNothingFolded(v);
}

/** saysNothing told from the folded text alone. */
export function saysNothingFolded(v: string): boolean {
  const folded = foldText(v).replace(/[^\p{L}\p{N}\s]+/gu, " ").replace(/\s+/g, " ").trim();
  if (!folded) return true;
  const words = folded.split(" ");
  if (NONE.has(words[0]!) && words.length <= 4) return true;
  return LEGIBLE.test(folded);
}

/** "A: found — …", "- **B**: nothing": the line of a letter in the field "also" ("J. Lhoták" of an entry is none). */
const LETTER = /^(?:[-*•]\s+)?\**(\p{L})\**\s*:\**\s*(.*)$/u;
/** The same letters of another script, as a reader of that script may type them. */
const LIKE: Record<string, string> = { А: "A", В: "B", С: "C", Α: "A", Β: "B" };

/**
 * What a reader answered to the questions of other tasks: only the letters asked; a letter twice is one answer, the
 * stronger. A letter without a word after it is none, another word than the three is "unclear" (as the result of a block).
 */
function alsoAnswers(lines: string[], asked: readonly string[]): AlsoAnswer[] {
  const got = new Map<string, { result?: AlsoAnswer["result"]; entries: string[] }>();
  let at: { result?: AlsoAnswer["result"]; entries: string[] } | undefined;
  for (const line of lines) {
    const m = LETTER.exec(line);
    const typed = m?.[1]!.toUpperCase();
    const letter = typed && (LIKE[typed] ?? typed);
    const word = /^\**(\p{L}+)\**\s*(?:[—–:,.;-]+\s*)?(.*)$/u.exec(m?.[2]!.trim() ?? "");
    const w = word?.[1]!.toLowerCase();
    // a letter nobody asked, with an answer: its lines are of no question
    if (m && letter && (asked.includes(letter) || w === "found" || w === "nothing" || w === "unclear")) {
      at = undefined;
      if (!asked.includes(letter) || !word) continue;
      const result = w === "found" ? "found" : w === "nothing" ? "nothing" : "unclear";
      at = got.get(letter) ?? { entries: [] };
      got.set(letter, at);
      if (!at.result || result === "found" || (result === "unclear" && at.result === "nothing")) at.result = result;
      const said = (w === "found" || w === "nothing" || w === "unclear" ? word[2]! : m[2]!).trim();
      if (said && !saysNothing(said)) at.entries.push(said);
    } else if (at && line.trim() && !saysNothing(line)) at.entries.push(line.trim());
  }
  return [...got].sort(([a], [b]) => a.localeCompare(b)).map(([letter, a]) => ({ letter, result: a.result!, ...(a.entries.length ? { entries: a.entries } : {}) }));
}

/**
 * Where the answers to the questions of other tasks begin in a block whose reader left the line "also:" out and wrote
 * them right after its fields (one batch of six of a real trial): -1 where it is not sure — not read then, never guessed.
 * Sure: the last lines of the block, one for every letter asked, in their order, each once, each with one of the three
 * words and nothing or a mark after it, no field of the block after them. A transcript may begin "A:" too; under
 * "entries" one letter alone is taken for one.
 */
function bareAnswers(body: string[], asked: readonly string[]): number {
  if (!asked.length || body.some((l) => FIELD.exec(l)?.[1]?.toLowerCase() === "also")) return -1;
  let from = -1;
  let next = 0;
  let field: string | undefined;
  for (const [i, line] of body.entries()) {
    const m = LETTER.exec(line.trim());
    const letter = m && (LIKE[m[1]!] ?? m[1]!);
    if (m && letter && ALSO_LETTERS.some((l) => l === letter)) {
      const sure = /^\**(?:found|nothing|unclear)\**\s*(?:$|[—–―:,.;(-])/iu.test(m[2]!.trim());
      if (sure && letter === asked[0]) [from, next] = [i, 1];
      else if (from >= 0 && sure && letter === asked[next]) next++;
      else [from, next] = [-1, 0];
      continue;
    }
    const key = FIELD.exec(line)?.[1]?.toLowerCase();
    if (key && (FIELDS as readonly string[]).includes(key)) [from, next, field] = [-1, 0, key];
  }
  return from >= 0 && next === asked.length && (asked.length > 1 || field !== "entries") ? from : -1;
}

/**
 * Each image's block of a report ("## Image 114 · M0012" … "result: found"): its result, and what the reader
 * wrote of it — entries, what was illegible, how sure, the pages and gaps of the book. Reports written before
 * the fields pages/gaps/section existed read the same; a field a report lacks is simply absent.
 */
export function parseReport(text: string): Finding[] {
  const out: Finding[] = [];
  const [top = "", ...blocks] = withoutNextBlock(text).split(/^##\s+/m);
  // "also:" is a field only where strom asked for it: every other report reads as it always did
  const asked = alsoOfHead(top).map((a) => a.letter);
  const known: readonly string[] = asked.length ? [...FIELDS, "also"] : FIELDS;
  for (const b of blocks) {
    const [head = "", ...body] = b.split("\n");
    const media = /\b(M\d{4,})\b/.exec(head)?.[1];
    const num = /Image\s+(\d+)/i.exec(head)?.[1];
    const id = media ?? num;
    if (!id) continue;
    const fields = new Map<Field, string[]>();
    let at: Field | undefined;
    const bare = bareAnswers(body, asked);
    for (const [i, line] of body.entries()) {
      if (i === bare) fields.set((at = "also"), []);
      const m = FIELD.exec(line);
      const key = m?.[1]?.toLowerCase() as Field | undefined;
      if (m && key && known.includes(key)) {
        at = key;
        const list = fields.get(key) ?? [];
        if (m[2]!.trim()) list.push(m[2]!.trim());
        fields.set(key, list);
      } else if (at && line.trim() && !/^done:/i.test(line.trim())) fields.get(at)!.push(line.trim().replace(/^[-*•]\s+/u, ""));
    }
    const r = /^\s*(?:[-*]\s+)?\**result\**\s*:\**\s*(\p{L}+)/imu.exec(b)?.[1]?.toLowerCase();
    const finding: Finding = { image: id, result: r === "found" ? "found" : r === "nothing" ? "nothing" : "unclear", text: b.replace(/\s+$/, "") };
    if (num !== undefined) finding.number = Number(num);
    if (media) finding.media = media;
    for (const k of LIST_FIELDS) {
      const v = (fields.get(k) ?? []).filter((x) => !saysNothing(x));
      if (v.length) finding[k] = v;
    }
    const pages = (fields.get("pages") ?? []).join(" ").trim();
    if (pages && !saysNothing(pages)) finding.pages = pages;
    const also = alsoAnswers(fields.get("also") ?? [], asked);
    if (also.length) finding.also = also;
    out.push(finding);
  }
  return out;
}

/**
 * Claude Code settings for a reader: it may read these views and read and write its report — nothing else. Its report
 * read too: Claude Code edits no file it has not read (found live 2026-10-21: every edit refused, the report kept only
 * from the answer, a reader that answered in prose lost).
 */
export function readerSettings(views: string[], report: string, toPermission: (p: string) => string): Record<string, unknown> {
  return {
    // no hook runs in a reader, whoever put one where (the user's own included: a reader needs none) — a reader starts
    // outside every sandbox, a hook in a folder an agent wrote would run there (1212, N3)
    disableAllHooks: true,
    permissions: {
      allow: [...views.map((v) => `Read(${toPermission(v)})`), `Read(${toPermission(report)})`, `Write(${toPermission(report)})`, `Edit(${toPermission(report)})`],
      deny: ["Bash", "WebFetch", "WebSearch"],
    },
  };
}
