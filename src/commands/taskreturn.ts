// strom task return: the result of a task handed over, one file for whoever handed it over (spec 201 U4). In the small
// research alone (core/smalltree.ts), by the person: what leaves this computer is theirs to send. What it holds and
// how it is written: core/taskresult.ts. With --dry-run it says what would go and writes nothing.

import fs from "node:fs";
import path from "node:path";
import { register } from "../cli/registry.ts";
import type { Context } from "../cli/context.ts";
import { autoCommit } from "../cli/commit.ts";
import { lines, truncate } from "../cli/format.ts";
import { ui } from "../cli/ui.ts";
import { StromError, UsageError } from "../core/errors.ts";
import { returnFile, returnReadme } from "../core/handfile.ts";
import { normId } from "../core/records.ts";
import { handedName } from "../core/smalltree.ts";
import { assertReturnable, LEFT_MAX, packResult, readerIsOlder, writeTaskResult, type ReturnSaid, type ReturnTask, type TaskResult } from "../core/taskresult.ts";
import { fileThere } from "../core/taskpack.ts";
import { mb } from "../core/tidy.ts";
import { wordsFor } from "./people.ts";

type Words = ReturnType<typeof wordsFor>;

/** IDs a line names, lines of what stays, the length of the words of a session in one line. */
const NAMED = 6;
const WIDE = 400;

const some = (ids: readonly string[]): string => `${ids.slice(0, NAMED).join(", ")}${ids.length > NAMED ? ` +${ids.length - NAMED}` : ""}`;

/** What came of the work, in one line. */
function whatCame(r: TaskResult, w: Words): string {
  const c = r.counts;
  const parts = [
    c.sources ? w.say("ui.task.return.sources", `new sources: ${c.sources}`, { n: c.sources }) : "",
    c.scans ? w.say("ui.task.return.scans", `images and files: ${c.scans}`, { n: c.scans }) : "",
    c.people ? w.say("ui.task.return.people", `new people: ${c.people}`, { n: c.people }) : "",
    c.factsAdded ? w.say("ui.task.return.facts", `facts added: ${c.factsAdded}`, { n: c.factsAdded }) : "",
    c.factsChanged ? w.say("ui.task.return.changed", `facts changed: ${c.factsChanged}`, { n: c.factsChanged }) : "",
    c.found ? w.say("ui.task.return.searches", `searches with a find: ${c.found}`, { n: c.found }) : "",
    c.notFound ? w.say("ui.task.return.vain", `searches without a find: ${c.notFound}`, { n: c.notFound }) : "",
    c.otherNew ? w.say("ui.task.return.other.new", `other new records: ${c.otherNew}`, { n: c.otherNew }) : "",
    c.otherChanged ? w.say("ui.task.return.other.changed", `other changed records: ${c.otherChanged}`, { n: c.otherChanged }) : "",
    c.removed ? w.say("ui.task.return.removed", `taken back: ${c.removed}`, { n: c.removed }) : "",
    r.notes.length ? w.say("ui.task.return.notes", `notes: ${r.notes.length}`, { n: r.notes.length }) : "",
  ].filter(Boolean);
  return parts.join(", ") || w.say("ui.task.return.words", "only the words of the session");
}

const oneLine = (s: string): string => truncate(s.replace(/\s+/gu, " ").trim(), WIDE);

/** Each of several tasks that go with its own words, and those that stay handed over. */
function each(r: TaskResult, w: Words): string[] {
  const waits = r.waits ?? [];
  const names = waits.slice(0, 20).map((t) => t.id).join(", ") + (waits.length > 20 ? ` +${waits.length - 20}` : "");
  return [
    ...(r.tasks ?? []).flatMap((t) => [
      `  ${t.finished ? w.say("ui.task.return.one.done", `${t.id} is done`, { task: t.id }) : w.say("ui.task.return.one.not", `${t.id} is not finished`, { task: t.id })}${t.n < r.seq ? ` · ${w.say("ui.task.return.one.before", `in result ${t.n} already`, { n: t.n })}` : ""}`,
      ...(t.summary ? [`    ${oneLine(t.summary)}`] : []),
      ...(t.left ? [`    ${w.say("ui.task.return.left", `left to do: ${oneLine(t.left)}`, { text: oneLine(t.left) })}`] : []),
    ]),
    ...(waits.length ? [`  ${w.say("ui.task.return.waits", `stay handed over, not in this result (${waits.length}): ${names}`, { n: waits.length, tasks: names })}`] : []),
  ];
}

function saidOf(r: TaskResult, w: Words): (string | undefined)[] {
  const task = r.handover.task;
  const what = whatCame(r, w);
  const stay = (why: "archive" | "missing") => r.stays.filter((s) => s.why === why);
  const [archive, missing] = [stay("archive"), stay("missing")];
  const hosts = [...new Set(archive.map((s) => s.host!))].join(", ");
  const left = r.handover.leftOut ?? [];
  return [
    r.tasks ? w.say("ui.task.return.many", `result ${r.seq}, tasks ${r.tasks.length} of ${r.tasks.length + r.waits!.length}: ${what}`, { n: r.seq, tasks: r.tasks.length, all: r.tasks.length + r.waits!.length, what })
      : r.finished ? w.say("ui.task.return.finished", `${task} done: ${what}`, { task, what }) : w.say("ui.task.return.unfinished", `${task} not finished: ${what}`, { task, what }),
    ...each(r, w),
    r.summary ? `  ${oneLine(r.summary)}` : undefined,
    r.left ? `  ${w.say("ui.task.return.left", `left to do: ${oneLine(r.left)}`, { text: oneLine(r.left) })}` : undefined,
    r.unused.length ? `  ${w.say("ui.task.return.unused", `images no source uses stay here: ${r.unused.length}`, { n: r.unused.length })} (${some(r.unused)})` : undefined,
    archive.length ? `  ${w.say("ui.task.return.archive", `the terms of ${hosts} do not let these images be passed on unasked, they stay here: ${archive.length}`, { n: archive.length, hosts })} (${some(archive.map((s) => s.id))})` : undefined,
    missing.length ? `  ${w.say("ui.task.return.missing", `⚠ not on this computer, so not in the result: ${missing.length}`, { n: missing.length })} (${some(missing.map((s) => s.id))})` : undefined,
    left.length ? `  ${w.say("ui.task.return.leftout", `⚠ this strom did not know everything that came with the task (${left.length}): strom update`, { n: left.length })}` : undefined,
    readerIsOlder(r.handover) ? `  ${w.say("ui.task.return.older", "⚠ the task came from an older strom: the result is read there after strom update")}` : undefined,
  ];
}

const dataOf = (r: TaskResult) => ({
  task: r.handover.task, ...(r.tasks ? { tasks: r.tasks.map(({ work: _, ...t }) => t), waits: r.waits } : {}), seq: r.seq, finished: r.finished, summary: r.summary, left: r.left,
  counts: r.counts, new: r.new, changed: Object.keys(r.changed), removed: r.removed,
  files: r.files.map((f) => ({ id: f.id, bytes: f.bytes })), stays: r.stays, unused: r.unused, leftOut: r.handover.leftOut ?? [],
});

const LEFT_OF = /^(T\d{1,9})\s*:\s*(.*)$/su;

/**
 * Of several tasks handed over in one file: those named (none: those done here), with what the person says of each —
 * --left "T0042: …" of one, --done of all the others named.
 */
function saidEach(asked: readonly string[], opts: Record<string, unknown>): ReturnTask[] | undefined {
  const lefts = new Map<string, string>();
  for (const text of (opts.left as string[] | undefined) ?? []) {
    const [, id, left] = LEFT_OF.exec(text.trim()) ?? [];
    if (!id) throw new UsageError("several tasks came in one file: --left begins with the number of its task", { hint: 'strom task return T0042 --left "T0042: <what is left to do>"', code: "task.return-left-which" });
    lefts.set(normId(id, "task"), saidBy({ left: [left] })!.left!);
  }
  const ids = [...new Set([...asked, ...lefts.keys()])];
  if (!ids.length) {
    if (opts.done) throw new UsageError("several tasks came in one file: --done of which of them", { hint: "strom task return T0042 --done", code: "task.return-done-which" });
    return undefined;
  }
  return ids.map((id) => (lefts.has(id) ? { id, said: { done: false, left: lefts.get(id)! } } : { id, ...(opts.done ? { said: { done: true } } : {}) }));
}

/** What the person says of the task; nothing: as the last session ended it. */
function saidBy(opts: Record<string, unknown>): ReturnSaid | undefined {
  const wrong = (message: string, code: string, params: Record<string, string> = {}) => new UsageError(message, { hint: 'strom task return --done, or: strom task return --left "<what is left to do>"', code, params });
  if (opts.left === undefined) return opts.done ? { done: true } : undefined;
  if (opts.done) throw wrong("a task is done, or something of it is left: one of --done and --left", "task.return-both");
  const all = opts.left as string[];
  if (all.length > 1) throw wrong("one task came here: one --left says what is left of it", "task.return-left-one");
  const left = all[0]!.trim();
  if (!left) throw wrong("--left says what is left to do", "task.return-left");
  if (left.length > LEFT_MAX) throw wrong(`what is left to do is too long: at most ${LEFT_MAX} characters`, "task.return-left-long", { max: String(LEFT_MAX) });
  return { done: false, left };
}

register({
  path: ["task", "return"],
  summary: "Write the result of a task that was handed over as one file to send back",
  group: "tasks",
  tree: true,
  writes: true,
  person: "What leaves this computer is the user's own to send: the agent closes its session, the user returns the result",
  agentMay: { when: "--dry-run: what would go, nothing written", check: (_ctx, { opts }) => !!opts["dry-run"] },
  description:
    "In the small research strom unpack made of a task: one ZIP file with everything that came of the work here — new\n" +
    "sources with their images, facts added and changed, searches made in vain too, and the words of the last session.\n" +
    "The task may be unfinished; what is left to do goes along. Whether it is done is the person's to say (--done, --left);\n" +
    "unsaid, it is as the last session ended it. Work done later makes another result that holds this one\n" +
    "as well. Of several tasks that came in one file those named go back (none named: those done here), each with its own\n" +
    "words; the others stay handed over, and what went back before is in every later result.\n" +
    "Never in it: logins, settings, seal keys, sessions, paths of this computer. --dry-run says what would go.",
  args: [{ name: "task", description: "of several tasks that came in one file: which of them go back (default: those done here)", variadic: true }],
  options: [
    { name: "done", type: "boolean", description: "the task is done, whatever the last session said" },
    { name: "left", type: "string", multiple: true, value: "<text>", description: `the task is not done: what is left to do (at most ${LEFT_MAX} characters); of several: "T0042: <text>"` },
    { name: "out", type: "string", value: "<file.zip>", description: "where to write it (default: the desktop, named after the task, the result and the day)" },
  ],
  examples: ["strom task return --dry-run", "strom task return", 'strom task return --left "the marriage registers from 1861 on"', "strom task return --done", "strom task return T0042 T0045", 'strom task return T0042 T0045 --done --left "T0045: the marriage registers from 1861 on"', 'strom task return --out "result.zip"'],
  run(ctx, { args, opts }) {
    const tree = ctx.tree();
    const w = wordsFor(ctx, tree);
    const several = !!tree.config.handover?.tasks;
    const asked = args.map((a) => normId(a, "task"));
    const none = several || !tree.config.handover ? undefined : asked.find((id) => id !== tree.config.handover!.task);
    if (none) throw new UsageError(`${none} is none of the tasks handed over here`, { hint: `it is ${tree.config.handover!.task}`, code: "task.return-task", params: { task: none } });
    const said = several ? undefined : saidBy(opts);
    const tasks = several ? saidEach(asked, opts) : undefined;
    const r = packResult(tree, { shared: ctx.settings.shared()?.value, ...(said ? { said } : {}), ...(tasks ? { tasks } : {}) });
    const task = handedName(r.handover);
    if (r.tasks && !r.tasks.length)
      return { text: lines(w.say("ui.task.return.none", `none of the tasks handed over is done yet (${r.waits!.length}); one not finished goes back by its number: strom task return T…`, { n: r.waits!.length })), data: { nothing: true, ...dataOf(r) } };
    if (r.nothing) return { text: lines(w.say("ui.task.return.nothing", `nothing to return: ${task} is as it came`, { task }), ...saidOf(r, w).slice(3)), data: { nothing: true, ...dataOf(r) } };
    // what cannot be written is said by the preview too
    assertReturnable(tree, r);
    const command = several ? ["strom task return", ...asked, opts.done ? "--done" : "", ...((opts.left as string[] | undefined) ?? []).map((l) => `--left "${l.split(":")[0]!.trim()}: …"`)].filter(Boolean).join(" ") : `strom task return${said ? (said.done ? " --done" : ' --left "…"') : ""}`;
    if (ctx.dryRun)
      return { text: lines(...saidOf(r, w), w.say("ui.task.return.preview", `nothing is written yet (about ${mb(r.bytes)}); to write it: ${command}`, { size: mb(r.bytes, w.lang ?? "en"), command })), data: dataOf(r) };
    let out = opts.out === undefined ? returnFile(ctx.env, tree, r) : ctx.resolvePath(String(opts.out));
    if (!out.toLowerCase().endsWith(".zip")) out += ".zip";
    if (fs.existsSync(out)) throw fileThere(ctx.display(out));
    fs.mkdirSync(path.dirname(out), { recursive: true });
    const done = writeTaskResult(tree, r, out, {
      readme: returnReadme(tree, r, out),
      commit: () => {
        const blocked = autoCommit(ctx, { path: ["task", "return"] } as Parameters<typeof autoCommit>[1]);
        if (blocked) throw new StromError(blocked.message, { code: "task.return-commit", params: { task }, hint: "strom check", details: { problems: blocked.problems } });
      },
    });
    const file = ctx.display(done.file);
    return {
      text: lines(...saidOf(r, w), w.say("ui.task.return.done", `${file} (${mb(done.bytes)}) — send it back; more work later makes result ${r.seq + 1}`, { file, size: mb(done.bytes, w.lang ?? "en"), n: r.seq + 1 })),
      data: { file: done.file, bytes: done.bytes, result: done.manifest.result.id, ...dataOf(r) },
    };
  },
});
