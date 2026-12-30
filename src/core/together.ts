// More questions in one reading (spec 212 P2, read.together): before a book is read, the other tasks waiting for the
// same book and years are shown, their questions asked in the same reading, and each task gets a search of its own.
// Off by default; only the person turns it on. What an agent gives (a task, the wording of its question) is checked
// against what strom itself offers here, never taken as it is.

import { runs, runsArg, truncate } from "../cli/format.ts";
import type { Settings } from "./config.ts";
import { now, type Tree } from "./tree.ts";
import { aliasNow } from "../agents/models.ts";
import { booksOfTask } from "./books.ts";
import { anchorsOf, pageRanges, yearsAt } from "./coverage.ts";
import { UsageError } from "./errors.ts";
import { isHanded } from "./handover.ts";
import { heldTasks } from "./holdsview.ts";
import { yearsWritten } from "./housereread.ts";
import type { RecordSet, Search, Task } from "./model.ts";
import { loadAliases, modelId } from "./modelkey.ts";
import { phrase } from "./phrases.ts";
import { effectiveState, runOrder } from "./queue.ts";
import { ALSO_LETTERS, type AlsoAnswer, type AlsoAsked, type Finding } from "./reader.ts";
import { create, normId } from "./records.ts";
import { firstReader } from "./secondreader.ts";
import { actsAsArchive } from "./state.ts";
import { parseYears } from "./years.ts";

/** The most questions of other tasks one reading takes (the Strom app says it in words: at most four). */
export const TOGETHER_MAX = 4;

/** Where the documentation says all of it. */
export const TOGETHER_DOC = "R8.3.8";

/** The reader it was tried with (spec 212, trial 3): nothing is known of another one. */
export const TOGETHER_TRIED = { agent: "claude", model: "claude-opus-5-6", effort: "medium" } as const;

/** Whether this research's reader (its agent, the model it runs on now, its effort) is the one it was tried with. */
export function togetherTried(tree: Tree, settings: Settings): boolean {
  const r = firstReader(tree, settings);
  if (r.agent !== TOGETHER_TRIED.agent || r.effort !== TOGETHER_TRIED.effort) return false;
  return modelId(r.agent, aliasNow(r.agent, r.model || undefined, loadAliases(tree.root)) ?? r.model) === TOGETHER_TRIED.model;
}

/** What /status says of it: on here, the most questions, tried with this reader. None where nobody researches. */
export function togetherStatus(tree: Tree, settings: Settings): { on: boolean; max: number; tried: boolean } | undefined {
  if (actsAsArchive(tree)) return undefined;
  return { on: settings.readTogether(tree.config), max: TOGETHER_MAX, tried: togetherTried(tree, settings) };
}

/** The longest question of another task: a reader has several of them in mind over every entry. */
export const ALSO_QUESTION_MAX = 600;

/**
 * The work that reads a book for finds. Not a verification: it reads its entry again on its own, expecting nothing —
 * a question among others would be no second, independent reading.
 */
const READS = new Set<Task["level"]>(["locate", "link", "enrich"]);

/** The years the images of a book hold, as the searches made there tell — else the years of the book. */
function yearsOfImages(tree: Tree, book: RecordSet, images: readonly number[]): { from: number; to: number } | undefined {
  const anchors = anchorsOf(tree.list<Search>("search"), book.id);
  const spans = anchors?.length ? images.map((n) => yearsAt(anchors, n)) : [];
  if (spans.length && spans.every((s) => s !== undefined)) return { from: Math.min(...spans.map((s) => s!.from)), to: Math.max(...spans.map((s) => s!.to)) };
  return parseYears(book.years);
}

/** Whether a task's own searches cover all these images of the book already. */
function readFor(tree: Tree, task: string, book: string, images: readonly number[]): boolean {
  const left = new Set(images);
  for (const s of tree.list<Search>("search")) {
    if (s.retracted || s.task !== task || !s.recordsets.includes(book)) continue;
    const pages = pageRanges(s.scope.pages);
    if (!pages) {
      if (!s.scope.pages && s.result !== "partial") return true;
      continue;
    }
    for (const n of left) if (pages.some((r) => n >= r.from && n <= r.to)) left.delete(n);
  }
  return left.size === 0;
}

/**
 * The other tasks whose questions may go into a reading of these images (spec 212 K2.1), in the order of the queue: open
 * ones of the same book whose years meet those of the images — none handed over, waiting for the person, put aside or
 * at work in another session, nor one these images were searched for already.
 */
export function togetherTasks(tree: Tree, o: { book: RecordSet; images: readonly number[]; task?: string | undefined }): Task[] {
  const today = now().slice(0, 10);
  const held = heldTasks(tree);
  const span = yearsOfImages(tree, o.book, o.images);
  return runOrder(tree)
    .map((r) => r.task)
    .filter((t) => t.id !== o.task && t.state !== "doing" && effectiveState(t, today) === "open" && READS.has(t.level) && !t.proposal && !isHanded(t) && !held.has(t.id))
    .filter((t) => booksOfTask(tree, t).some((b) => b.id === o.book.id))
    .filter((t) => {
      const years = yearsWritten(`${t.what} ${t.doneWhen}`);
      return !span || !years || (years.from <= span.to && span.from <= years.to);
    })
    .filter((t) => !readFor(tree, t.id, o.book.id, o.images));
}

/** What a session is told before it reads a book other tasks wait for: nothing read yet, the ways to go on. */
export function togetherOffer(tasks: readonly Task[], command: string): UsageError {
  const shown = tasks.slice(0, TOGETHER_MAX);
  return new UsageError(
    `not read yet: ${shown.length === 1 ? "another task waits" : `${shown.length} other tasks wait`} for this book and these years — one reading can answer ${shown.length === 1 ? "its question" : "their questions"} too (read.together, turned on by the person):\n${shown
      .map((t) => `  ${t.id} ${truncate(t.what, 160)}${t.doneWhen ? ` — done when: ${truncate(t.doneWhen, 100)}` : ""}`)
      .join("\n")}`,
    {
      hint: `the same command with each question that fits these images, whole and in your words (names, years, what to write down): ${command} ${shown.map((t) => `--also "${t.id}: <question>"`).join(" ")} — none fits: ${command} --alone`,
      code: "read.together",
      details: { tasks: shown.map((t) => ({ id: t.id, what: t.what })) },
    },
  );
}

/**
 * The questions given with --also ("T0012: <question>"), under their letters. Only tasks strom offers for these images
 * (`offered`), each once, TOGETHER_MAX at most; a question is one line — it stands in the reader's instructions and in
 * the head of its report.
 */
export function readAlso(given: readonly string[], offered: readonly Task[]): AlsoAsked[] {
  const out: AlsoAsked[] = [];
  for (const g of given) {
    const m = /^\s*(T\d+)\s*[:·]\s*([\s\S]*)$/iu.exec(g);
    const question = (m?.[2] ?? "").normalize("NFC").replace(/[\p{Cc}\p{Zl}\p{Zp}\s]+/gu, " ").trim();
    if (!m || !question) throw new UsageError(`--also "${truncate(g, 60)}": a task and its question`, { hint: '--also "T0012: <the whole question: what to look for, names, years>"' });
    const id = normId(m[1]!);
    if (out.some((a) => a.task === id)) throw new UsageError(`--also names ${id} twice`, { hint: "one question for a task" });
    if (!offered.some((t) => t.id === id))
      throw new UsageError(`--also ${id}: not a task waiting for this book and these years`, {
        hint: offered.length ? `the tasks that are: ${offered.slice(0, TOGETHER_MAX).map((t) => t.id).join(" ")}` : "no other task is: the same command without --also",
      });
    if ([...question].length > ALSO_QUESTION_MAX) throw new UsageError(`--also ${id}: the question is longer than ${ALSO_QUESTION_MAX} characters`, { hint: "shorter: what to look for, names, years, what to write down" });
    const letter = ALSO_LETTERS[out.length];
    if (!letter || out.length >= TOGETHER_MAX) throw new UsageError(`at most ${TOGETHER_MAX} questions of other tasks go into one reading`, { hint: "the first of them now, the others with the next reading" });
    out.push({ letter, task: id, question });
  }
  return out;
}

/** What one question of another task came to over a reading, by image number. */
export interface AlsoOutcome extends AlsoAsked {
  found: number[];
  unclear: number[];
  nothing: number[];
  /** Read, but the reader said nothing of this question there: not read for its task. */
  unread: number[];
  /** The answers with what the reader wrote, for the session that reads now. */
  answers: (AlsoAnswer & { image: number })[];
  /** The search recorded for the task. */
  search?: string;
}

/** The answers of the reports to each question, over the images of the reading. */
export function alsoOutcomes(also: readonly AlsoAsked[], images: readonly number[], findings: readonly (Finding & { num: number })[]): AlsoOutcome[] {
  return also.map((a) => {
    const answers = findings.flatMap((f) => (f.also ?? []).filter((x) => x.letter === a.letter).map((x) => ({ ...x, image: f.num }))).filter((x) => images.includes(x.image));
    const on = (r: AlsoAnswer["result"]) => [...new Set(answers.filter((x) => x.result === r).map((x) => x.image))].sort((x, y) => x - y);
    const read = new Set(answers.map((x) => x.image));
    return { ...a, found: on("found"), unclear: on("unclear"), nothing: on("nothing"), unread: images.filter((n) => !read.has(n)), answers };
  });
}

/**
 * Each task's own search (spec 212 K2.2, K2.8), over the images its question was answered on alone. A find is no source
 * yet: "inconclusive", said where to look; "negative" only where the reader said nothing on every one of them. No
 * answer at all: no search — the task was not read for.
 */
export function recordAlso(tree: Tree, o: { book: string; reading: string; asker?: string | undefined; gaps: readonly string[] }, outcomes: readonly AlsoOutcome[]): AlsoOutcome[] {
  return outcomes.map((a) => {
    const read = [...a.found, ...a.unclear, ...a.nothing];
    if (!read.length) return a;
    const said = (key: Parameters<typeof phrase>[1], values: Record<string, string>) => phrase(tree.lang, key, values);
    const note = [
      o.asker ? said("together.note.asker", { reading: o.reading, letter: a.letter, task: o.asker }) : said("together.note.read", { reading: o.reading, letter: a.letter }),
      a.found.length ? said("together.note.found", { images: runs(a.found) }) : "",
      a.unclear.length ? said("together.note.unclear", { images: runs(a.unclear) }) : "",
      o.gaps.length ? said("together.note.gaps", { gaps: o.gaps.join("; ") }) : "",
    ].filter(Boolean);
    const result: Search["result"] = a.found.length || a.unclear.length ? "inconclusive" : "negative";
    const s = create<Search>(
      tree,
      "search",
      { question: a.question, recordsets: [o.book], scope: { pages: runsArg(read) }, method: "page-by-page", result, findings: [], task: a.task, by: "reader", together: { reading: o.reading, letter: a.letter }, note: note.join(" ") },
      (id) => `+${id} search [${result}] "${truncate(a.question, 50)}" for ${a.task}`,
      [o.book, a.task],
    );
    return { ...a, search: s.id };
  });
}

/** The searches of a task made in another task's reading (of these images alone, where given), the newest last. */
export function togetherSearches(tree: Tree, task: string, on?: { book: string; images: readonly number[] }): Search[] {
  return tree.list<Search>("search").filter((s) => {
    if (s.retracted || !s.together || s.task !== task) return false;
    if (!on) return true;
    const pages = pageRanges(s.scope.pages) ?? [];
    return s.recordsets.includes(on.book) && on.images.some((n) => pages.some((r) => n >= r.from && n <= r.to));
  });
}

/** The most searches of its own a task's instructions say one by one; the older ones by their images alone. */
const ALONG_SHOWN = 8;

/**
 * What was read for a task already in other tasks' readings: said with the task itself (its instructions, strom task
 * show), never in a list cut to its room — else the same images are read, and paid for, again. Each search in one line:
 * the book, the images, what came of it, where the report is. Nothing where the task has none.
 */
export function alongLines(tree: Tree, task: string, most = ALONG_SHOWN): string[] {
  const all = togetherSearches(tree, task);
  if (!all.length) return [];
  const shown = all.slice(-most);
  const older = new Map<string, number[]>();
  for (const s of all.slice(0, -most))
    for (const b of s.recordsets) older.set(b, [...(older.get(b) ?? []), ...(pageRanges(s.scope.pages) ?? []).flatMap((r) => Array.from({ length: r.to - r.from + 1 }, (_, i) => r.from + i))]);
  return [
    "read for this task already, with another task's question: these images are not read again for the same question; a find is checked on the scan before it becomes a source",
    ...shown.map((s) => {
      const note = s.notes?.[0]?.text;
      return `  ${s.id} ${s.recordsets.join(" ")} images ${s.scope.pages} [${s.result}] "${truncate(s.question, 80)}"${note ? ` · ${truncate(note, 240)}` : ""} → strom readings ${s.together!.reading}`;
    }),
    ...[...older].map(([b, images]) => `  earlier: ${b} images ${runs([...new Set(images)].sort((x, y) => x - y))} — strom task show ${task}`),
  ];
}
