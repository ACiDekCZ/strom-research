// strom handover look|do|make: what the person does with a task handed over in the Strom app (spec 201 U1), as its
// bridge runs it. The terminal's way is strom task hand; these three are hidden and the app's alone.
//
//   look  what would go: the preview, its texts — reads, changes nothing
//   do    a task handed over: taken back, that undone, its reminder put off
//   make  the file and the hand-over, in a strom of its own (detached: the bridge may end) — a job core/handjobs.ts keeps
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
import { appTexts, assertHands, lockedScans, overSaid, packAsked, preview, previewSaid, texts, type HandAsk } from "../core/handapp.ts";
import { fileSaid } from "../core/handin.ts";
import { fromNameOf, handFile, handFolder, handReadme } from "../core/handfile.ts";
import { CalledOff, calledOff, clearPart, jobRuns, listJobs, newJobId, openJob, saveJob, settleJobs, startSaving, type HandJob } from "../core/handjobs.ts";
import { keepFile, takeTicket } from "../core/handkept.ts";
import { canHandAgain, handBackAgain, handName, isHanded, snoozeHanded, takeBack, taskOfHandover } from "../core/handover.ts";
import { sleepSync } from "../core/lock.ts";
import type { Task } from "../core/model.ts";
import { freeBytes, ORIGINAL_RESERVE } from "../core/originals.ts";
import type { Env } from "../core/paths.ts";
import { listOpt, normId } from "../core/records.ts";
import { damagedImage, halfOf, handPack, manifestOf, settleHalf, writeHalf, type TaskPack } from "../core/taskpack.ts";
import { knownTreesIn, type Tree } from "../core/tree.ts";

const PERSON = "Handing a task over and taking it back is the user's own decision, never an agent's";

function appOnly(ctx: Context): void {
  if (ctx.env.STROM_FOR_APP !== "1" || isAgent(ctx.env)) throw new UsageError("this is the Strom app's own; in the terminal: strom task hand", { code: "handover.app" });
}

const ids = (v: unknown): string[] => listOpt(v as string[] | undefined).flatMap((x) => x.split(",")).map((x) => x.trim()).filter(Boolean);
const sharedOf = (ctx: Context): string => ctx.settings.shared()!.value;

register({
  path: ["handover", "look"],
  summary: "What a task handed over would take along, as the Strom app shows it (its bridge)",
  group: "tasks",
  tree: true,
  hidden: true,
  description: "The preview of a hand-over and the texts that go, for the Strom app; it writes nothing. In the terminal: strom task hand.",
  args: [
    { name: "what", description: "preview | texts | unread | file", required: true },
    { name: "task", description: "task ID; file: the SHA-256 of one put aside", required: true },
  ],
  options: [
    { name: "to", type: "string", value: "<person|computer>", description: "for another person, or a computer of one's own" },
    { name: "with", type: "string", multiple: true, value: "<M…|I…>", description: "images and files added" },
    { name: "without", type: "string", multiple: true, value: "<M…|I…>", description: "images and files left here" },
    { name: "drop", type: "string", multiple: true, value: "<key>", description: "texts left here, by their keys" },
    { name: "again", type: "string", value: "<hand-over>", description: "the hand-over a new file is made instead of" },
  ],
  examples: ["strom handover look preview T0002 --to person"],
  run(ctx, { args, opts }) {
    appOnly(ctx);
    const tree = ctx.tree();
    if (args[0] === "file") return { text: "", data: fileSaid(tree, knownTreesIn(ctx.treesDir(), ctx.settings.config.extraTrees ?? []), sharedOf(ctx), args[1]!) };
    const a: HandAsk = {
      task: normId(args[1]!, "task"), to: opts.to === "computer" ? "computer" : "person",
      with: ids(opts.with), without: ids(opts.without), drop: ids(opts.drop), ...(opts.again === undefined ? {} : { again: String(opts.again) }),
    };
    if (args[0] === "texts") return { text: "", data: { texts: texts(tree, ctx.env, a, sharedOf(ctx)) } };
    if (args[0] === "unread") return { text: "", data: { unread: texts(tree, ctx.env, a, sharedOf(ctx)).filter((t) => !t.read).length } };
    if (args[0] !== "preview") throw new UsageError("strom handover look preview|texts|unread|file <task>", { code: "handover.body" });
    return { text: "", data: preview(tree, ctx.env, a, sharedOf(ctx)) };
  },
});

// ---------------------------------------------------------------------------------------------------- handed already

const stateError = (t: Task): UsageError => new UsageError(`${t.id} is ${t.state}: not so any more`, { hint: `strom task show ${t.id}`, code: "task.hand-state", params: { task: t.id, state: t.state } });

register({
  path: ["handover", "do"],
  summary: "A task handed over taken back, handed over still, or not said again for a while, as the Strom app asks (its bridge)",
  group: "tasks",
  tree: true,
  writes: true,
  hidden: true,
  person: PERSON,
  description: "Only the Strom app paired on this computer, through its bridge, once for each request. In the terminal: strom task hand <task> --back.",
  args: [{ name: "act", description: "take-back | hand-again | snooze", required: true }],
  examples: ["strom handover do take-back"],
  run(ctx, { args }) {
    appOnly(ctx);
    const tree = ctx.tree();
    const act = args[0]!;
    if (!["take-back", "hand-again", "snooze"].includes(act)) throw new UsageError("strom handover do take-back|hand-again|snooze", { code: "handover.body" });
    const { handover } = takeTicket(tree, ctx.env, act) as { handover: string };
    const found = taskOfHandover(tree, handover);
    if (!found) throw new UsageError("no such hand-over here", { hint: "strom task list --handed", code: "handover.none" });
    const { task: t } = found;
    const here = isHanded(t) && t.handed!.id === handover;
    const said = (x: Task, more: Record<string, unknown> = {}) => ({ text: `${x.id} ${x.state}`, data: { task: { id: x.id, state: x.state }, ...more } });
    if (act === "snooze") {
      if (!here) throw stateError(t);
      const done = snoozeHanded(tree, t.id, handover);
      return said(done.task, { until: done.until });
    }
    if (act === "take-back") {
      // asked again by another request: it is back already, which is what is asked
      if (!here && (isHanded(t) || !found.handover.back)) throw stateError(t);
      const back = here ? takeBack(tree, t.id) : t;
      return said(back, canHandAgain(back, handover) ? { undo: true } : {});
    }
    if (here) return said(t);
    if (!canHandAgain(t, handover)) throw stateError(t);
    return said(handBackAgain(tree, t.id, handover));
  },
});

// ---------------------------------------------------------------------------------------------------- the file

/** What the app asks for, as the bridge checked it (core/live-handover.ts handBody). */
interface HandRequest {
  job: string;
  ask: string;
  what: string;
  task: string;
  to: { kind: "person" | "computer"; name: string };
  fromName?: string;
  with: string[];
  without: string[];
  drop: string[];
  aboutLiving: boolean;
  expect: { bytes: number; texts: number };
  handover?: string;
}

/** For tests alone: a job stands at a phase while a file is there ("scans:/x/y"). */
function standAt(env: Env, phase: string): void {
  const said = env.STROM_TEST_HANDOVER_HOLD;
  if (!said?.startsWith(`${phase}:`)) return;
  while (fs.existsSync(said.slice(phase.length + 1))) sleepSync(20);
}

/** Everything that would be written, whatever it is made of: the same again, nothing changed meanwhile. */
const printOf = (p: TaskPack): string => crypto.createHash("sha256").update(JSON.stringify([p.records, p.notes, p.cut.files.map((f) => [f.id, f.sha])])).digest("hex");

const make: CommandDef = {
  path: ["handover", "make"],
  summary: "The file of a task handed over, made for the Strom app (its bridge)",
  group: "tasks",
  tree: true,
  writes: true,
  lock: "sections",
  hidden: true,
  person: PERSON,
  description: "Only the Strom app paired on this computer, through its bridge, once for each request. In the terminal: strom task hand <task> --to <name> --yes.",
  args: [{ name: "act", description: "hand | again", required: true }],
  examples: ["strom handover make hand"],
  run(ctx, { args }) {
    appOnly(ctx);
    const act = args[0]!;
    if (act !== "hand" && act !== "again") throw new UsageError("strom handover make hand|again", { code: "handover.body" });
    const tree = ctx.tree();
    const r = takeTicket(tree, ctx.env, act) as unknown as HandRequest;
    const a: HandAsk = { task: r.task, to: r.to.kind, with: r.with, without: r.without, drop: r.drop, ...(r.handover === undefined ? {} : { again: r.handover }) };
    const { p, job } = tree.withTreeLock(() => begin(ctx, tree, r, a));
    try {
      const file = write(ctx, tree, r, a, p, job);
      return { text: file, data: { job: job.id, task: job.tasks[0]!, handover: job.handover } };
    } catch (e) {
      clearPart(job);
      const off = e instanceof CalledOff;
      const said = e instanceof StromError ? e : undefined;
      const code = off ? undefined : isDiskFull(e) ? DISK_FULL : said?.exitCode === EXIT.locked ? "research.busy" : (said?.code ?? "handover.failed");
      saveJob(tree, { ...job, state: off ? "cancelled" : "failed", ended: Date.now(), ...(code ? { code, ...(said?.params ? { params: said.params } : {}) } : {}) });
      throw e;
    }
  },
};
register(make);

/** Everything that can refuse it, before the job is said to be: what is read here goes, or nothing does. */
function begin(ctx: Context, tree: Tree, r: HandRequest, a: HandAsk): { p: TaskPack; job: HandJob } {
  settleJobs(tree);
  const other = listJobs(tree).find((j) => jobRuns(j));
  if (other) throw new StromError("another file is being made", { code: "handover.busy", params: { job: other.id } });
  handName(r.to.name);
  assertHands(tree, ctx.env, r.task, r.handover);
  const p = packAsked(tree, a, sharedOf(ctx));
  const locked = lockedScans(p).find((id) => r.with.includes(id));
  if (locked) throw new StromError(`${locked}: its archive does not let it be passed on`, { hint: `in the terminal, on the person's word: strom task hand ${r.task} --with ${locked}`, code: "handover.locked", params: { scan: locked } });
  if (p.cut.about.length && !r.aboutLiving) throw new StromError(`${r.task} is about somebody living`, { code: "task.hand-living", details: { tasks: [r.task] } });
  const over = overSaid(p);
  if (over) throw new StromError(`the package holds too much: ${over.what} ${over.is}, at most ${over.max}`, { code: "handover.too-big", details: { is: over.is, max: over.max, what: over.what, omit: over.omit } });
  const said = appTexts(tree, p);
  if (r.expect.bytes !== p.bytes || r.expect.texts !== said.length)
    throw new StromError("the research changed meanwhile: something else would go", { code: "handover.moved", details: { preview: previewSaid(tree, ctx.env, a, p, said) } });
  const { dir, place } = handFolder(ctx.env);
  const free = freeBytes(dir);
  const need = p.bytes + ORIGINAL_RESERVE;
  if (free !== undefined && free < need) throw new StromError(`no room on the disk for the file: ${need} bytes needed, ${free} free`, { code: "disk.full", details: { need, free } });
  const at = Date.now();
  const job: HandJob = {
    id: r.job || newJobId(), kind: "hand", tasks: [r.task], state: "running", phase: "reading", started: at, beat: at, pid: process.pid,
    handover: crypto.randomUUID(), whatOut: p.cut.task.what, ask: r.ask, what: r.what,
    out: handFile(ctx.env, p), folder: ui(tree.lang, place === "desktop" ? "ui.handover.desktop" : "ui.handover.home"), place,
  };
  openJob(tree, job);
  return { p, job };
}

/** The file written aside, then its name and the task's state together, under the tree's lock. */
function write(ctx: Context, tree: Tree, r: HandRequest, a: HandAsk, p: TaskPack, job: HandJob): string {
  const off = (): void => {
    if (calledOff(tree.root, job.id)) throw new CalledOff();
  };
  standAt(ctx.env, "reading");
  off();
  const from = fromNameOf(tree, r.to.kind === "computer" ? undefined : r.fromName);
  const manifest = manifestOf(tree, p, from, job.handover);
  job.part = halfOf(job.out);
  Object.assign(job, { phase: "scans", done: 0, total: 0 });
  saveJob(tree, job);
  writeHalf(job.part, { readme: handReadme(tree, p, job.out), manifest, records: p.records, notes: p.notes, files: p.cut.files }, damagedImage(r.task), (done, total) => {
    Object.assign(job, { done, total });
    saveJob(tree, job);
    if (done > 0 || total === 0) standAt(ctx.env, "scans");
    off();
  });
  if (!startSaving(tree.root, job.id)) throw new CalledOff();
  job.phase = "saving";
  saveJob(tree, job);
  standAt(ctx.env, "saving");
  tree.reread();
  return tree.withTreeLock(() => {
    // what goes is what the research says now: anything else since it was read, and nothing goes
    assertHands(tree, ctx.env, r.task, r.handover);
    if (printOf(packAsked(tree, a, sharedOf(ctx))) !== printOf(p)) throw new StromError("the research changed while the file was made", { code: "handover.moved", params: { task: r.task } });
    if (fs.existsSync(job.out)) job.out = handFile(ctx.env, p);
    saveJob(tree, job);
    settleHalf(job.part!, job.out);
    try {
      handPack(tree, p, manifest, { to: r.to.name, ...(r.handover === undefined ? {} : { again: r.handover }) });
      const blocked = autoCommit(ctx, make);
      // (thrown: the research is put back, below)
      if (blocked) throw new StromError(blocked.message, { code: "task.hand-commit", params: { task: r.task }, hint: "strom check" });
    } catch (e) {
      // the research and the file together, before anybody else writes
      tree.rollback();
      fs.rmSync(job.out, { force: true });
      throw e;
    }
    keepFile(tree, job.handover, job.out);
    saveJob(tree, { ...job, state: "done", phase: "written", ended: Date.now(), bytes: fs.statSync(job.out).size });
    return job.out;
  });
}
