// strom handover look|do|make: what the person does with a task handed over in the Strom app (spec 201 U1), as its
// bridge runs it. The terminal's way is strom task hand, strom task return and strom unpack; these three are hidden and the app's alone.
//
//   look  what would go: the preview, its texts — reads, changes nothing
//   do    a task handed over: taken back, that undone, its reminder put off; a result's taking in undone;
//         what a strom ended by force left, settled
//   make  the file and the hand-over, the file of a result, a task somebody sent opened as a research, a result taken in — in a strom of
//         its own (detached: the bridge may end), a job core/handjobs.ts keeps; the agent's look at a result (review)
//         goes on the same way, how it stands kept by core/resultreview.ts
//
// What writes needs a ticket of the bridge (core/handkept.ts): one request the paired app sealed with the key only the
// person's confirmation gave it. The variables that say "for the app" are anybody's to set; the ticket is not. Never
// an agent's, ticket or not.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { isAgent } from "../core/which.ts";
import { autoCommit } from "../cli/commit.ts";
import type { Context } from "../cli/context.ts";
import { register, type CommandDef } from "../cli/registry.ts";
import { ui } from "../cli/ui.ts";
import { DISK_FULL, EXIT, isDiskFull, StromError, UsageError } from "../core/errors.ts";
import { appTexts, eachAsked, lockedScans, overSaid, packAsked, preview, previewSaid, texts, type AskedPack, type HandAsk } from "../core/handapp.ts";
import { fileGone, fileRefusal, fileSaid, wholeAside } from "../core/handin.ts";
import { fromNameOf, handFile, handFolder, handReadme, returnFile, returnReadme } from "../core/handfile.ts";
import { CalledOff, calledOff, clearPart, jobRuns, listJobs, newJobId, openJob, resultPrint, saveJob, settleJobs, startSaving, type HandJob } from "../core/handjobs.ts";
import { keepFile, takeTicket } from "../core/handkept.ts";
import { HandNone, lineTasks } from "../core/handmany.ts";
import { canHandAgain, handName, handTasksAgain, isHanded, snoozeHanded, takeTasksBack, taskOfHandover, wholeHandover, type Handed } from "../core/handover.ts";
import { sleepSync } from "../core/lock.ts";
import type { Task } from "../core/model.ts";
import { freeBytes, ORIGINAL_RESERVE } from "../core/originals.ts";
import type { Env } from "../core/paths.ts";
import { listOpt, normId } from "../core/records.ts";
import { returnedTask, returnPreview } from "../core/returnapp.ts";
import type { CutFile } from "../core/taskcut.ts";
import { foundTask, openedBefore, settleFound } from "../core/taskfound.ts";
import { readTaskPack } from "../core/taskopen.ts";
import { damagedImage, halfOf, handPack, manifestOf, settleHalf, writeHalf, type TaskPack } from "../core/taskpack.ts";
import { assertReturnable, damagedResult, packResult, rememberResult, resultId, resultManifest } from "../core/taskresult.ts";
import { knownTreesIn, Tree } from "../core/tree.ts";
import { syncAgentFiles } from "../agents/files.ts";
import { refuseDecided } from "../core/resultreview.ts";
import { finishAccept } from "../core/taskaccept.ts";
import { lookPlan, lookScan, planMore, planPage } from "./acceptapp.ts";
import { acceptAside, resultSaid, undoResult, type AcceptAsk, type AcceptWith } from "./resultapp.ts";
import { autoAside, type AutoWritten, type Choose } from "./resultauto.ts";
import { lookJudged, reviewAside } from "./resultreview.ts";
import { ensureShared } from "./setup.ts";

const PERSON = "Handing a task over and taking it back is the user's own decision, never an agent's";

function appOnly(ctx: Context): void {
  if (ctx.env.STROM_FOR_APP !== "1" || isAgent(ctx.env)) throw new UsageError("this is the Strom app's own; in the terminal: strom task hand, strom task return, strom unpack", { code: "handover.app" });
}

const ids = (v: unknown): string[] => listOpt(v as string[] | undefined).flatMap((x) => x.split(",")).map((x) => x.trim()).filter(Boolean);
const sharedOf = (ctx: Context): string => ctx.settings.shared()!.value;

/** The tasks asked about as several: those named, or all of a line's that are ahead. */
function severalOf(tree: Tree, given: string): string[] {
  if (!/^g\d+$/iu.test(given)) return ids([given]).map((x) => normId(x, "task"));
  const line = tree.get(given);
  if (line?.type !== "research" || line.retracted) throw new UsageError(`no line of the research ${given}`, { code: "record.unknown", params: { field: "line", id: given } });
  return lineTasks(tree, line.id);
}

register({
  path: ["handover", "look"],
  summary: "What a task handed over would take along, as the Strom app shows it (its bridge)",
  group: "tasks",
  tree: true,
  hidden: true,
  description: "The preview of a hand-over, the texts that go, a file somebody sent and the preview of a result, for the Strom app;\n" +
    "it writes nothing. In the terminal: strom task hand, strom task return --dry-run.",
  args: [
    { name: "what", description: "preview | texts | unread | file | plan | plan-new | scan | review | result | return", required: true },
    { name: "task", description: "task ID; file, plan, plan-new, scan, review: the SHA-256 of a file put aside; result: its number; return: task IDs with commas, none for the one there is", required: false },
  ],
  options: [
    { name: "several", type: "boolean", description: "task IDs with commas, or a line's (G…): said task by task" },
    { name: "to", type: "string", value: "<person|computer>", description: "for another person, or a computer of one's own" },
    { name: "with", type: "string", multiple: true, value: "<M…|I…>", description: "images and files added" },
    { name: "without", type: "string", multiple: true, value: "<M…|I…>", description: "images and files left here" },
    { name: "drop", type: "string", multiple: true, value: "<key>", description: "texts left here, by their keys" },
    { name: "again", type: "string", value: "<hand-over>", description: "the hand-over a new file is made instead of" },
    { name: "base", type: "string", value: "<hash>", description: "plan-new: the plan it goes on from" },
    { name: "from", type: "string", value: "<n>", description: "plan-new: how many of the new ones the app has" },
    { name: "scan", type: "string", value: "<M…>", description: "scan: which one of the file" },
  ],
  examples: ["strom handover look preview T0002 --to person"],
  run(ctx, { args, opts }) {
    appOnly(ctx);
    const tree = ctx.tree();
    if (args[0] === "file") return { text: "", data: fileSaid(tree, knownTreesIn(ctx.treesDir(), ctx.settings.config.extraTrees ?? []), sharedOf(ctx), args[1] ?? "") };
    if (args[0] === "plan" || args[0] === "plan-new" || args[0] === "scan") {
      const known = knownTreesIn(ctx.treesDir(), ctx.settings.config.extraTrees ?? []);
      const file = args[1] ?? "";
      if (args[0] === "scan") {
        const { data, name } = lookScan(tree, known, sharedOf(ctx), file, String(opts.scan ?? ""));
        return { text: "", data: { name, data: data.toString("base64") } };
      }
      const plan = lookPlan(tree, known, sharedOf(ctx), file);
      return { text: "", data: args[0] === "plan" ? planPage(plan) : planMore(plan, String(opts.base ?? ""), Number(opts.from ?? 0)) };
    }
    if (args[0] === "review") return { text: "", data: lookJudged(tree, knownOf(ctx), sharedOf(ctx), args[1] ?? "") };
    if (args[0] === "return") return { text: "", data: returnPreview(tree, ids(args[1] === undefined ? [] : [args[1]]), sharedOf(ctx)) };
    if (args[0] === "result") return { text: "", data: resultSaid(tree, args[1] ?? "") };
    if (args[1] === undefined) throw new UsageError("strom handover look preview|texts|unread|file|plan|plan-new|scan|review|result <task>", { code: "handover.body" });
    const a: HandAsk = {
      ...(opts.several ? { tasks: severalOf(tree, args[1]), several: true as const } : { tasks: [normId(args[1], "task")] }), to: opts.to === "computer" ? "computer" : "person",
      with: ids(opts.with), without: ids(opts.without), drop: ids(opts.drop), ...(opts.again === undefined ? {} : { again: String(opts.again) }),
    };
    if (args[0] === "texts") return { text: "", data: { texts: texts(tree, ctx.env, a, sharedOf(ctx)) } };
    if (args[0] === "unread") return { text: "", data: { unread: texts(tree, ctx.env, a, sharedOf(ctx)).filter((t) => !t.read).length } };
    if (args[0] !== "preview") throw new UsageError("strom handover look preview|texts|unread|file|plan|plan-new|scan|review|result <task>", { code: "handover.body" });
    return { text: "", data: preview(tree, ctx.env, a, sharedOf(ctx)) };
  },
});

// ---------------------------------------------------------------------------------------------------- handed already

const stateError = (t: Task): UsageError => new UsageError(`${t.id} is ${t.state}: not so any more`, { hint: `strom task show ${t.id}`, code: "task.hand-state", params: { task: t.id, state: t.state } });

/** Those taken back last, at one time. */
function lastBack(of: Handed["tasks"]): Handed["tasks"] {
  const last = of.map((x) => x.handover.back?.at ?? "").sort().at(-1);
  return of.filter((x) => x.handover.back?.at === last);
}

register({
  path: ["handover", "do"],
  summary: "A task handed over taken back, handed over still, or not said again for a while, as the Strom app asks (its bridge)",
  group: "tasks",
  tree: true,
  writes: true,
  hidden: true,
  person: PERSON,
  description: "Only the Strom app paired on this computer, through its bridge, once for each request. In the terminal: strom task hand <task> --back.",
  args: [{ name: "act", description: "take-back | hand-again | snooze | undo | settle", required: true }],
  examples: ["strom handover do take-back"],
  run(ctx, { args }) {
    appOnly(ctx);
    const tree = ctx.tree();
    const act = args[0]!;
    if (!["take-back", "hand-again", "snooze", "undo", "settle"].includes(act)) throw new UsageError("strom handover do take-back|hand-again|snooze|undo|settle", { code: "handover.body" });
    if (act === "settle") {
      const { task } = takeTicket(tree, ctx.env, act) as { task?: string };
      if (task) finishAccept(tree, task, () => commitAccept(ctx, task));
      settle(ctx, tree);
      return { text: "", data: { settled: true } };
    }
    if (act === "undo") {
      const { result } = takeTicket(tree, ctx.env, act) as { result: string };
      const data = tree.withTreeLock(() => undoResult(tree, result, (task) => finishAccept(tree, task, () => commitAccept(ctx, task), true)));
      standAt(ctx.env, "undone");
      return { text: "", data };
    }
    const { handover, tasks } = takeTicket(tree, ctx.env, act) as { handover: string; tasks?: string[] };
    const found = taskOfHandover(tree, handover);
    const whole = found && wholeHandover(tree, found.task, found.handover);
    if (!whole) throw new UsageError("no such hand-over here", { hint: "strom task list --handed", code: "handover.none" });
    const stray = tasks?.find((id) => !whole.tasks.some((x) => x.task.id === id));
    if (stray) throw new UsageError(`${stray} did not go with this hand-over`, { hint: "strom task list --handed", code: "handover.none", params: { task: stray } });
    const several = whole.tasks.length > 1;
    const waits = (t: Task) => isHanded(t) && t.handed!.id === handover;
    /** Of one file with one task that task, of several each it is about. */
    const said = (of: Task[], more: Record<string, unknown> = {}) => {
      const states = of.map((x) => ({ id: x.id, state: x.state }));
      return { text: states.map((x) => `${x.id} ${x.state}`).join(", "), data: { ...(several ? { tasks: states } : { task: states[0]! }), ...more } };
    };
    if (act === "snooze") {
      const of = whole.tasks.map((x) => x.task).filter(waits);
      if (!of.length) throw stateError(whole.lead);
      const done = snoozeHanded(tree, of[0]!.id, handover);
      return said(of, { until: done.until });
    }
    const asked = whole.tasks.filter((x) => !tasks || tasks.includes(x.task.id));
    const there = asked.filter((x) => waits(x.task)).map((x) => x.task.id);
    if (act === "take-back") {
      // asked again by another request: it is back already, which is what is asked
      const back = asked.filter((x) => !waits(x.task) && !isHanded(x.task) && x.handover.back);
      const gone = asked.find((x) => !waits(x.task) && !back.includes(x));
      // (of the whole file those whose result came are simply not among those that go back)
      if (tasks ? gone : !there.length && !back.length) throw stateError((gone ?? whole.tasks[0]!).task);
      const now = there.length ? takeTasksBack(tree, there) : lastBack(back).map((x) => x.task);
      return said(now, now.every((t) => canHandAgain(t, handover)) ? { undo: true } : {});
    }
    // hand-again: the last taking back undone, or that of the tasks named
    const back = tasks ? asked.filter((x) => !waits(x.task)) : lastBack(asked.filter((x) => x.handover.back && canHandAgain(x.task, handover)));
    if (!back.length) {
      if (there.length) return said(whole.tasks.map((x) => x.task).filter((t) => there.includes(t.id)));
      throw stateError(whole.lead);
    }
    const no = back.find((x) => !canHandAgain(x.task, handover));
    if (no) throw stateError(no.task);
    return said(handTasksAgain(tree, back.map((x) => x.task.id), handover));
  },
});

// ---------------------------------------------------------------------------------------------------- the file

/** What the app asks for, as the bridge checked it (core/live-handover.ts handBody). */
interface HandRequest {
  job: string;
  ask: string;
  what: string;
  tasks: string[];
  to: { kind: "person" | "computer"; name: string };
  fromName?: string;
  with: string[];
  without: string[];
  drop: string[];
  /** The tasks about somebody living the person agreed to. */
  aboutLiving: string[];
  expect: { bytes: number; texts: number };
  handover?: string;
}

/** For tests alone: a job stands at a phase while a file is there ("scans:/x/y"). */
function standAt(env: Env, phase: string): void {
  const said = env.STROM_TEST_HANDOVER_HOLD;
  if (!said?.startsWith(`${phase}:`)) return;
  const file = said.slice(phase.length + 1);
  // (a strom the bridge waits for: ended by force there, once)
  if (env.STROM_TEST_HANDOVER_DIE && fs.existsSync(file)) fs.rmSync(file), process.kill(process.pid, "SIGKILL");
  while (fs.existsSync(file)) sleepSync(20);
}

/** Everything that would be written, whatever it is made of: the same again, nothing changed meanwhile. */
const printOf = (p: TaskPack): string => crypto.createHash("sha256").update(JSON.stringify([p.records, p.notes, p.cut.files.map((f) => [f.id, f.sha])])).digest("hex");

const MAKES = ["hand", "again", "return", "open", "accept", "review"];

const make: CommandDef = {
  path: ["handover", "make"],
  summary: "The file of a task handed over or of its result, or a task somebody sent opened, for the Strom app (its bridge)",
  group: "tasks",
  tree: true,
  writes: true,
  lock: "sections",
  hidden: true,
  person: PERSON,
  description:
    "Only the Strom app paired on this computer, through its bridge, once for each request. In the terminal:\n" +
    "strom task hand <task> --to <name> --yes, strom task return, strom unpack <file.zip>, strom task accept <file.zip>.",
  args: [{ name: "act", description: "hand | again | return | open | accept | review", required: true }],
  examples: ["strom handover make hand"],
  async run(ctx, { args }) {
    appOnly(ctx);
    const act = args[0]!;
    if (!MAKES.includes(act)) throw new UsageError("strom handover make hand|again|return|open|accept|review", { code: "handover.body" });
    const tree = ctx.tree();
    const asked = takeTicket(tree, ctx.env, act);
    // (no job: how it stands is in what it keeps, core/resultreview.ts — it writes nothing into the research)
    if (act === "review" && asked.auto === true) return { text: "", data: await autoAside(ctx, tree, knownOf(ctx), sharedOf(ctx), asked as { file: string; base: string }, (choose) => decided(ctx, tree, String(asked.file), choose)) };
    if (act === "review") return { text: "", data: await reviewAside(ctx, tree, knownOf(ctx), sharedOf(ctx), asked as { file: string; base: string; items?: string[] }) };
    if (act === "accept") return accepting(ctx, tree, asked as unknown as AcceptRequest);
    const work = act === "open" ? opening(ctx, tree, asked as unknown as OpenRequest) : act === "return" ? returning(ctx, tree, asked as unknown as ReturnRequest) : handing(ctx, tree, asked as unknown as HandRequest);
    const job = work.job;
    try {
      const text = await work.run();
      return { text, data: { job: job.id, task: job.tasks[0]!, handover: job.handover } };
    } catch (e) {
      clearPart(job);
      endedBy(tree, job, e);
      throw e;
    }
  },
};
register(make);

/** A job that came to no end: called off, or why not. */
function endedBy(tree: Tree, job: HandJob, e: unknown): void {
  const off = e instanceof CalledOff;
  const said = e instanceof StromError ? e : undefined;
  const code = off ? undefined : isDiskFull(e) ? DISK_FULL : said?.exitCode === EXIT.locked ? "research.busy" : (said?.code ?? "handover.failed");
  saveJob(tree, { ...job, state: off ? "cancelled" : "failed", ended: Date.now(), ...(code ? { code, ...(said?.params ? { params: said.params } : {}) } : {}) });
}

/** A job that began, and what is left to do of it. */
interface Work {
  job: HandJob;
  run: () => string | Promise<string>;
}

const knownOf = (ctx: Context) => knownTreesIn(ctx.treesDir(), ctx.settings.config.extraTrees ?? []);

const settle = (ctx: Context, tree: Tree): void =>
  settleJobs(tree, { opened: (id) => settleFound(ctx.env, () => knownOf(ctx), id), finish: (of, task) => finishAccept(of, task, () => commitAccept(ctx, task)) });

/** A result taken in saved in the history, as strom task accept does. */
function commitAccept(ctx: Context, task: string): void {
  const blocked = autoCommit(ctx, { path: ["task", "accept"] } as Parameters<typeof autoCommit>[1]);
  if (blocked) throw new StromError(blocked.message, { code: "task.accept-commit", params: { task }, hint: "strom check" });
}

/** What a strom ended by force left is settled, then one job at a time (under the tree's lock). */
function oneAtATime(ctx: Context, tree: Tree): void {
  settle(ctx, tree);
  const other = listJobs(tree).find((j) => jobRuns(j));
  if (other) throw new StromError("another file is being made", { code: "handover.busy", params: { job: other.id } });
}

function roomFor(dir: string, bytes: number): void {
  const free = freeBytes(dir);
  const need = bytes + ORIGINAL_RESERVE;
  if (free !== undefined && free < need) throw new StromError(`no room on the disk: ${need} bytes needed, ${free} free`, { code: "disk.full", details: { need, free } });
}

const begun = (r: { job: string; ask: string; what: string }, more: Pick<HandJob, "kind" | "tasks" | "handover"> & Partial<HandJob>): HandJob => {
  const at = Date.now();
  return { id: r.job || newJobId(), state: "running", phase: "reading", started: at, beat: at, pid: process.pid, ask: r.ask, what: r.what, ...more };
};

/** Where the file of a job goes, as the app says it. */
function goesTo(ctx: Context, tree: Tree, bytes: number, file: () => string): { out: string; folder: string; place: "desktop" | "home" } {
  const { dir, place } = handFolder(ctx.env);
  roomFor(dir, bytes);
  return { out: file(), folder: ui(tree.lang, place === "desktop" ? "ui.handover.desktop" : "ui.handover.home"), place };
}

const stopWhenCalledOff = (tree: Tree, job: HandJob): void => {
  if (calledOff(tree.root, job.id)) throw new CalledOff();
};

/** What is written into the file, and with it into the research. */
interface FilePlan {
  manifest: object;
  records: string;
  notes: { name: string; text: string }[];
  files: CutFile[];
  readme: (out: string) => string;
  damaged: (f: CutFile) => Error;
  /** A name nobody took meanwhile. */
  file: () => string;
  /** Thrown when anything else would go by now (under the lock, the research read again). */
  same: () => void;
  remember: () => void;
  commitCode: string;
  /** The number the file is found by later. */
  id: string;
}

/** The file written aside, then its name and what the research remembers of it together, under the tree's lock. */
function writeFile(ctx: Context, tree: Tree, job: HandJob & { out: string }, plan: () => FilePlan): string {
  standAt(ctx.env, "reading");
  stopWhenCalledOff(tree, job);
  const p = plan();
  job.part = halfOf(job.out);
  Object.assign(job, { phase: "scans", done: 0, total: 0 });
  saveJob(tree, job);
  writeHalf(job.part, { readme: p.readme(job.out), manifest: p.manifest, records: p.records, notes: p.notes, files: p.files }, p.damaged, (done, total) => {
    Object.assign(job, { done, total });
    saveJob(tree, job);
    if (done > 0 || total === 0) standAt(ctx.env, "scans");
    stopWhenCalledOff(tree, job);
  });
  toSaving(ctx, tree, job);
  tree.reread();
  const bytes = tree.withTreeLock(() => {
    // what goes is what the research says now: anything else since it was read, and nothing goes
    p.same();
    if (fs.existsSync(job.out)) job.out = p.file();
    saveJob(tree, job);
    settleHalf(job.part!, job.out);
    try {
      p.remember();
      const blocked = autoCommit(ctx, make);
      // (thrown: the research is put back, below)
      if (blocked) throw new StromError(blocked.message, { code: p.commitCode, params: { task: job.tasks[0]! }, hint: "strom check" });
    } catch (e) {
      // the research and the file together, before anybody else writes
      tree.rollback();
      fs.rmSync(job.out, { force: true });
      throw e;
    }
    keepFile(tree, p.id, job.out);
    return fs.statSync(job.out).size;
  });
  // done only once the research is free: who reads it asks for the next preview at once (found in CI: refused as busy);
  // ended by force before it is said, core/handjobs.ts settleJobs says it
  standAt(ctx.env, "written");
  saveJob(tree, { ...job, state: "done", phase: "written", ended: Date.now(), bytes });
  return job.out;
}

/** From here it is done to its end: it is not called off any more. */
function toSaving(ctx: Context, tree: Tree, job: HandJob): void {
  if (!startSaving(tree.root, job.id)) throw new CalledOff();
  job.phase = "saving";
  saveJob(tree, job);
  standAt(ctx.env, "saving");
}

const movedMeanwhile = (task: string): StromError => new StromError("the research changed while the file was made", { code: "handover.moved", params: { task } });

// ------------------------------------------------------------------------------------------------- a task handed over

/** Everything that can refuse it, before the job is said to be: what is read here goes, or nothing does. */
function handing(ctx: Context, tree: Tree, r: HandRequest): Work {
  const several = r.tasks.length > 1;
  const lead = r.tasks[0]!;
  const a: HandAsk = { tasks: r.tasks, ...(several ? { several: true as const } : {}), to: r.to.kind, with: r.with, without: r.without, drop: r.drop, ...(r.handover === undefined ? {} : { again: r.handover }) };
  const shared = sharedOf(ctx);
  /** All of them as they go now; one of several that cannot any more: what the person saw is not what would go. */
  const packed = (): AskedPack => {
    const moved = () => new StromError("a task cannot be handed over any more", { code: "handover.moved", details: { preview: preview(tree, ctx.env, a, shared) } });
    try {
      const all = packAsked(tree, ctx.env, a, shared);
      if (all.refused.length) throw moved();
      return all;
    } catch (e) {
      throw e instanceof HandNone ? moved() : e;
    }
  };
  const { p, job } = tree.withTreeLock(() => {
    oneAtATime(ctx, tree);
    handName(r.to.name);
    const all = packed();
    const { p } = all;
    const locked = lockedScans(p).find((id) => r.with.includes(id));
    if (locked) throw new StromError(`${locked}: its archive does not let it be passed on`, { hint: `in the terminal, on the person's word: strom task hand ${r.tasks.join(" ")} --with ${locked}`, code: "handover.locked", params: { scan: locked } });
    const unsaid = [...p.cut.aboutOf.keys()].filter((id) => !r.aboutLiving.includes(id));
    if (unsaid.length) throw new StromError(`${unsaid.join(", ")}: about somebody living`, { code: "task.hand-living", details: { tasks: unsaid } });
    const over = overSaid(p, several && p.over ? eachAsked(tree, p, a, shared) : undefined);
    if (over) throw new StromError(`the package holds too much: ${over.what} ${over.is}, at most ${over.max}`, { code: "handover.too-big", details: { is: over.is, max: over.max, what: over.what, omit: over.omit } });
    const said = appTexts(tree, p, all.keys);
    if (r.expect.bytes !== p.bytes || r.expect.texts !== said.length)
      throw new StromError("the research changed meanwhile: something else would go", { code: "handover.moved", details: { preview: previewSaid(tree, ctx.env, a, all, shared, said) } });
    const job = begun(r, {
      kind: "hand", tasks: r.tasks, handover: crypto.randomUUID(), whatOut: p.cut.task.what,
      ...(several ? { whatOuts: p.cut.tasks.map((t) => ({ id: t.id, whatOut: t.what })) } : {}),
    });
    const at = goesTo(ctx, tree, p.bytes, () => handFile(ctx.env, p));
    openJob(tree, Object.assign(job, at));
    return { p, job: job as HandJob & { out: string } };
  });
  return {
    job,
    run: () => writeFile(ctx, tree, job, () => {
      const manifest = manifestOf(tree, p, fromNameOf(tree, r.to.kind === "computer" ? undefined : r.fromName), job.handover);
      return {
        manifest, records: p.records, notes: p.notes, files: p.cut.files, readme: (out) => handReadme(tree, p, out), damaged: damagedImage(lead),
        file: () => handFile(ctx.env, p), id: job.handover, commitCode: "task.hand-commit",
        same: () => {
          const now = packAsked(tree, ctx.env, a, shared);
          if (now.refused.length || printOf(now.p) !== printOf(p)) throw movedMeanwhile(lead);
        },
        remember: () => void handPack(tree, p, manifest, { to: r.to.name, ...(r.handover === undefined ? {} : { again: r.handover }) }),
      };
    }),
  };
}

// ------------------------------------------------------------------------------------------------- its result returned

/** What the app asks for, as the bridge checked it (core/live-handover.ts returnBody). */
interface ReturnRequest {
  job: string;
  ask: string;
  what: string;
  /** The tasks that go, each with what the person said of it. */
  tasks: { id: string; done: boolean; left?: string }[];
  /** The preview's `state`: what the person read of. */
  state?: string;
}

function returning(ctx: Context, tree: Tree, r: ReturnRequest): Work {
  const ids = r.tasks.map((t) => t.id);
  const lead = ids[0]!;
  const said = r.tasks.map(({ id, done, left }) => ({ id, said: { done, ...(left === undefined ? {} : { left }) } }));
  // of several opened from one file those named go, of one alone its own words
  const pack = () => packResult(tree, { shared: sharedOf(ctx), ...(tree.config.handover?.tasks ? { tasks: said } : { said: said[0]!.said }) });
  const { p, job } = tree.withTreeLock(() => {
    oneAtATime(ctx, tree);
    returnedTask(tree, ids);
    const p = pack();
    if (r.state !== undefined && r.state !== p.work) throw new StromError("the research changed meanwhile: something else would go", { code: "handover.moved", details: { preview: returnPreview(tree, ids, sharedOf(ctx)) } });
    if (p.nothing || p.same) throw new StromError(`nothing of ${ids.join(", ")} to return${p.same ? ` since result ${p.seq}` : ""}`, { code: "handover.nothing", params: { task: ids.join(", "), ...(p.same ? { n: String(p.seq) } : {}) } });
    assertReturnable(tree, p);
    const job = begun(r, { kind: "return", tasks: ids, handover: p.handover.id, result: resultId(p) });
    const at = goesTo(ctx, tree, p.bytes, () => returnFile(ctx.env, tree, p));
    openJob(tree, Object.assign(job, at));
    return { p, job: job as HandJob & { out: string } };
  });
  return {
    job,
    run: () => writeFile(ctx, tree, job, () => {
      const manifest = resultManifest(tree, p, job.result!, new Date().toISOString());
      return {
        manifest, records: p.records, notes: p.notes, files: p.files, readme: (out) => returnReadme(tree, p, out), damaged: damagedResult(lead),
        file: () => returnFile(ctx.env, tree, p), id: job.result!, commitCode: "task.return-commit",
        same: () => {
          const now = pack();
          if (now.of !== p.of || now.seq !== p.seq) throw movedMeanwhile(lead);
        },
        remember: () => rememberResult(tree, p, manifest),
      };
    }),
  };
}

// ------------------------------------------------------------------------------------------------- a task somebody sent

interface OpenRequest {
  job: string;
  ask: string;
  what: string;
  /** The SHA-256 of the file put aside. */
  file: string;
}

/** A task somebody sent opened as a research of its own, as strom unpack does; this research only keeps the job. */
function opening(ctx: Context, tree: Tree, r: OpenRequest): Work {
  const shared = sharedOf(ctx);
  const treesDir = ctx.settings.trees()!.value;
  const known = () => knownOf(ctx);
  const saidAs = <T>(fn: () => T): T => {
    try {
      return fn();
    } catch (e) {
      throw fileRefusal(e);
    }
  };
  // (read before the research is held: a file may be large, and is not of it)
  const file = wholeAside(shared, r.file);
  if (!file) throw fileGone();
  const pack = saidAs(() => readTaskPack(file));
  const job = tree.withTreeLock(() => {
    oneAtATime(ctx, tree);
    if (!saidAs(() => openedBefore(pack, known()))) {
      // (the images into the shared folder, the research beside the others: two disks perhaps)
      roomFor(shared, pack.files.reduce((n, f) => n + f.bytes, 0));
      roomFor(fs.existsSync(treesDir) ? treesDir : path.dirname(treesDir), 0);
    }
    const job = begun(r, { kind: "open", tasks: pack.manifest.tasks?.map((t) => t.id) ?? [pack.manifest.task], handover: pack.manifest.handover.id });
    openJob(tree, job);
    return job;
  });
  return {
    job,
    run: () => {
      standAt(ctx.env, "reading");
      stopWhenCalledOff(tree, job);
      ensureShared(shared);
      let [done, saving] = [0, false];
      const total = new Set(pack.files.map((f) => f.name)).size;
      Object.assign(job, { phase: "scans", done, total });
      saveJob(tree, job);
      const f = saidAs(() => foundTask(pack, {
        treesDir, shared, env: ctx.env, known,
        at: (step) => {
          if (step === "image") {
            job.done = ++done;
            saveJob(tree, job);
          }
          if (step === "image" || (step === "created" && !done)) standAt(ctx.env, "scans");
          // the research is made in a hidden folder: until it goes into its place, all of it is taken back
          if (step === "committed") {
            saving = true;
            toSaving(ctx, tree, job);
          } else if (!saving) stopWhenCalledOff(tree, job);
        },
      }));
      // (opened before: nothing was written, and called off meanwhile it is said so)
      if (!saving) toSaving(ctx, tree, job);
      const small = Tree.open(f.root, ctx.env);
      try {
        const files = syncAgentFiles(small);
        small.withTreeLock(() => small.commit(`Agent instructions: ${files.join(", ")}`, files));
      } catch {
        // the research is in its place all the same: its first session writes them
      }
      saveJob(tree, { ...job, state: "done", phase: "written", ended: Date.now(), research: { id: small.config.id!, name: small.config.name, already: f.already } });
      return f.root;
    },
  };
}

// ------------------------------------------------------------------------------------------------- its result taken in

interface AcceptRequest extends AcceptAsk {
  job: string;
  ask: string;
  what: string;
}

/** A result taken in as the person decided: a job from the moment nothing refuses it, never called off (it is written whole). */
function accepting(ctx: Context, tree: Tree, r: AcceptRequest, by: Pick<AcceptWith, "decide" | "held"> = {}): { text: string; data: Record<string, unknown> } {
  let job: HandJob | undefined;
  tree.withTreeLock(() => oneAtATime(ctx, tree));
  if (!by.decide) refuseDecided(tree, r.file);
  standAt(ctx.env, "reading");
  try {
    const said = acceptAside(tree, r, {
      ...by, known: knownOf(ctx), shared: sharedOf(ctx), commit: () => {
        standAt(ctx.env, "commit");
        commitAccept(ctx, job!.lead ?? job!.tasks[0]!);
      },
      begin: ({ task, tasks, handover, result, scans }) => {
        roomFor(sharedOf(ctx), 0);
        job = begun(r, { kind: "accept", tasks: tasks ?? [task], ...(tasks ? { lead: task } : {}), handover, result, was: resultPrint(tree, task, result), phase: "scans", done: 0, total: scans });
        openJob(tree, job);
        startSaving(tree.root, job.id);
      },
      at: (step, done, total) => {
        Object.assign(job!, { done, total, ...(step === "saving" ? { phase: "saving" } : {}) });
        saveJob(tree, job!);
        standAt(ctx.env, step === "saving" ? "saving" : "scans");
      },
    });
    standAt(ctx.env, "written");
    saveJob(tree, { ...job!, state: "done", phase: "written", ended: Date.now() });
    return { text: "", data: said };
  } catch (e) {
    if (job) endedBy(tree, job, e);
    // (one code for the app: "task.held" is a task that cannot be handed over)
    if (e instanceof StromError && e.code === "task.held") throw new StromError(e.message, { hint: e.hint, code: "task.accept-held", params: e.params });
    throw e;
  }
}

/** What the agent decided of a result, taken in as any other (its scans a job the app sees). */
function decided(ctx: Context, tree: Tree, file: string, decide: Choose): AutoWritten {
  let held: AutoWritten["held"] = [];
  const id = newJobId();
  const { data } = accepting(ctx, tree, { file, job: id, ask: id, what: "accept" }, { decide, held: (x) => (held = x) });
  return { written: data.written as AutoWritten["written"], held };
}
