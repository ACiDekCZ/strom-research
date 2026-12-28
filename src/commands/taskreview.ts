// strom task review (spec 194): the tasks to look at again after a change of the tree — the agent's run that proposes
// or, where the person lets it, decides (no flag), the agent's word on one (--propose, --unsure), the person's decision (--keep, --drop, --apply) and its undo
// (--undo), the run stopped (--stop). strom task list --review lists them (commands/tasks.ts).

import { register } from "../cli/registry.ts";
import type { Context } from "../cli/context.ts";
import { lines } from "../cli/format.ts";
import { ui, type UIKey } from "../cli/ui.ts";
import { isAgent } from "../core/which.ts";
import { UsageError } from "../core/errors.ts";
import { actsAsArchive } from "../core/state.ts";
import { isArchive } from "../core/mode.ts";
import { askFinish } from "../core/clock.ts";
import { taskKind } from "../core/taskkind.ts";
import { currentSession } from "../core/session.ts";
import type { Session, Task } from "../core/model.ts";
import type { Tree } from "../core/tree.ts";
import {
  agentDecides,
  agentReview,
  allDecidedByAgent,
  DECIDED_MAX,
  decidedItem,
  decidedStatus,
  decideReview,
  forPerson,
  isReviewRunTask,
  markedTasks,
  proposeReview,
  reviewCounts,
  reviewEstimate,
  reviewItem,
  reviewRev,
  reviewRunInfo,
  reviewRunOf,
  startReviewRun,
  stopReviewRun,
  undoReview,
  unproposed,
  LIST_MAX,
  type LeftToPerson,
  type ReviewAsk,
  type ReviewChange,
  type ReviewDo,
} from "../core/taskreview.ts";

/** An agent, or a strom a session runs (its shell): the decision is the person's (Q1, ZAKLAD §6). */
const notThePerson = (ctx: Context) => isAgent(ctx.env) || (!!ctx.env.STROM_SESSION && ctx.env.STROM_FOR_APP !== "1");

const refuseAgent = (ctx: Context, what: string) => {
  if (notThePerson(ctx))
    throw new UsageError(`${what} is the person's (strom task list --review in their terminal, the Strom app) — never an agent's: propose instead`, {
      code: "review.session",
      hint: 'strom task review T… --propose keep|reword|drop|merge --why "…"',
    });
};

/** The run of strom task review the agent asking works in: the task of its own open session, at work (none: undefined). */
export function ownRun(ctx: Context, tree: Tree): { run: Task; session: Session } | undefined {
  if (!notThePerson(ctx)) return undefined;
  const session = currentSession(tree, ctx.env);
  const run = session?.task ? tree.get<Task>(session.task) : undefined;
  return session && run && isReviewRunTask(run) && run.state === "doing" ? { run, session } : undefined;
}

/** Why a task was only proposed although the agent decides the others (English: the agent's). */
const LEFT: Record<LeftToPerson, string> = {
  own: "the person's own task",
  unsure: "you are not sure",
  undone: "the person undid an earlier decision of the agent's on it",
  into: "it would go into the person's own task",
  changed: "it changed after your session began",
};

/** A change said in one line (English: the agent's; the person's in their language through the ui catalog). */
export function changeLine(c: ReviewChange, lang?: string): string {
  const day = c.at.slice(0, 10);
  if (lang) {
    const key: UIKey = c.kind === "hypothesis" ? (c.outcome === "abandoned" ? "ui.taskreview.change.hypothesis.abandoned" : c.outcome === "reopened" ? "ui.taskreview.change.hypothesis.reopened" : "ui.taskreview.change.hypothesis") : `ui.taskreview.change.${c.kind}`;
    return ui(lang, key, { ref: c.ref, outcome: c.outcome ?? "", day });
  }
  const what =
    c.kind === "hypothesis"
      ? c.outcome === "abandoned"
        ? `hypothesis ${c.ref} abandoned`
        : c.outcome === "reopened"
          ? `hypothesis ${c.ref} opened again`
          : `hypothesis ${c.ref} decided: ${c.outcome}`
      : c.kind === "conflict"
        ? `conflict ${c.ref} resolved`
        : c.kind === "merge"
          ? `${c.ref} merged into ${c.outcome}`
          : c.kind === "detach"
            ? `${c.ref} taken off the tree`
            : c.kind === "duplicate"
              ? `the same work as ${c.ref}${c.outcome === "done" ? ", done" : ""}`
              : c.kind === "proven"
                ? `${c.ref} proven`
                : c.kind === "searched"
                  ? `searched in vain (${c.ref})`
                  : `line ${c.ref} restored`;
  return `${what} (${day})`;
}

/** The person's language at their terminal, else English (an agent, a program). */
const langOf = (ctx: Context, tree: Tree): string | undefined => (ctx.io.tty && !isAgent(ctx.env) ? tree.lang : undefined);

/** As many of the agent's decisions as the text of strom task list --review names (all: --json). */
const DECIDED_SAID = 20;

const decidedData = (tree: Tree) => {
  const all = allDecidedByAgent(tree);
  const tasks = all.slice(0, DECIDED_MAX);
  return { decided: { ...decidedStatus(tree, all), ...(all.length > tasks.length ? { truncated: true } : {}), items: tasks.map((t) => decidedItem(tree, t, taskKind(t))) } };
};

/** What the agent decided, each with its reason and its undo (spec 194 K6.6) — none waits for the person. */
function decidedLines(tree: Tree, lang: string | undefined): string[] {
  const all = allDecidedByAgent(tree);
  if (!all.length) return [];
  return [
    "",
    lang ? ui(lang, "ui.taskreview.decided.head", { n: all.length }) : `decided by the agent (${all.length}) — nothing waits for the person here:`,
    ...all.slice(0, DECIDED_SAID).flatMap((t) => {
      const d = decidedItem(tree, t);
      return [
        `${d.task} ${d.text}`,
        `    ${lang ? ui(lang, `ui.taskreview.did.${d.did}`, { into: d.into ?? "" }) : `${d.did}${d.into ? ` ${d.into}` : ""}`} (${d.at.slice(0, 10)}) — ${d.why}`,
        ...(d.was ? [`      ← ${d.was}`] : []),
        ...(d.undo ? [`    ${lang ? ui(lang, "ui.taskreview.undo", { id: d.undo }) : `undo: strom task review --undo ${d.undo}`}`] : []),
      ];
    }),
    ...(all.length > DECIDED_SAID ? [lang ? ui(lang, "ui.taskreview.decided.more", { n: all.length - DECIDED_SAID }) : `… ${all.length - DECIDED_SAID} more (--json${all.length > DECIDED_MAX ? `: the latest ${DECIDED_MAX}` : ""})`] : []),
  ];
}

/** strom task list --review: the marked tasks, their changes and proposals. */
export function reviewListing(ctx: Context, tree: Tree): { text: string; data: Record<string, unknown> } {
  const tasks = markedTasks(tree);
  const lang = langOf(ctx, tree);
  const items = tasks.slice(0, LIST_MAX).map((t) => reviewItem(tree, t, taskKind(t)));
  const data = { rev: reviewRev(tree, tasks), ...reviewCounts(tasks), items, ...(tasks.length > LIST_MAX ? { truncated: true } : {}), ...(reviewRunInfo(tree) ? { run: reviewRunInfo(tree) } : {}), ...decidedData(tree), decides: agentDecides(tree) ? "agent" : "person", person: forPerson(tree, tasks).length };
  const decided = decidedLines(tree, lang);
  if (!tasks.length) return { text: lines(lang ? ui(lang, "ui.taskreview.none") : "no task to look at again", ...decided), data };
  const say = (t: Task) => {
    const p = t.review!.proposal;
    const proposal = p
      ? `${lang ? ui(lang, `ui.taskreview.proposal.${p.do}`, { into: p.into ?? "" }) : `proposed: ${p.do}${p.into ? ` ${p.into}` : ""}`} ${p.unsure ? ` (${lang ? ui(lang, "ui.taskreview.unsure") : "the agent is not sure"})` : ""} — ${p.why}${p.text ? `\n      → ${p.text.split("\n")[0]}` : ""}`
      : lang
        ? ui(lang, "ui.taskreview.noproposal")
        : "no proposal yet (strom task review)";
    return [`${t.id}${t.state !== "open" ? ` [${t.state}]` : ""} ${t.what}`, `    ${t.review!.changes.map((c) => changeLine(c, lang)).join("; ")}`, `    ${proposal}`];
  };
  const unp = unproposed(tasks).length;
  const auto = agentDecides(tree);
  return {
    text: lines(
      lang ? ui(lang, "ui.taskreview.head", { n: tasks.length }) : `${tasks.length} task(s) to look at again (they wait outside the queue; the person's own keep their place):`,
      ...tasks.slice(0, 100).flatMap(say),
      tasks.length > 100 ? `… ${tasks.length - 100} more (--json)` : undefined,
      lang ? ui(lang, "ui.taskreview.how") : "strom task review --keep T… | --drop T… | --apply [T…] (as proposed) — each undone with strom task review --undo <id>",
      unp ? (lang ? ui(lang, auto ? "ui.taskreview.run.agent" : "ui.taskreview.run", { n: unp }) : `${auto ? `${unp} decided` : `proposals for ${unp}`} by an agent's run: strom task review`) : undefined,
      ...decided,
    ),
    data,
  };
}

register({
  path: ["task", "review"],
  summary: "Tasks to look at again after a change of the tree: the agent proposes (or decides, where the person lets it), the person keeps, drops or takes the proposals",
  description:
    "A hypothesis decided, a conflict resolved, people merged or taken off, the same work done or a book searched in vain\n" +
    "mark the open tasks they touch (strom task list --review); a marked task waits outside the queue (the person's own\n" +
    "tasks — an instruction, an intake, a request sent — keep their place). Without flags: one run of the agent over the\n" +
    "marked tasks with no proposal (the tree alone: no archive, images or web) that only proposes — or decides, where\n" +
    "hypotheses.decide is agent — queued first, strom run takes it (--dry: how many and how long). --propose: the agent's\n" +
    "proposal for one task (keep, reword, drop, merge; --why one sentence). The decision is the person's: --keep T…, --drop T…, --apply\n" +
    "[T…] (as proposed; the person's own task dropped only named alone), --undo <id> (the whole decision back).\n" +
    "Where the person lets the agent decide (hypotheses.decide agent, the default), --propose in the session of the run\n" +
    "decides at once, marked as the agent's: the task is back in the queue, or dropped with the reason; the person undoes\n" +
    "it (--undo). Still only proposed: the person's own task, one with --unsure, one whose decision the person undid. A\n" +
    "task that has a proposal waits for the person. strom task list --review lists what the agent decided.",
  group: "tasks",
  tree: true,
  writes: true,
  args: [{ name: "tasks", description: "the tasks (T…): to propose for (one), keep, drop or apply", variadic: true }],
  options: [
    { name: "propose", type: "string", value: "keep|reword|drop|merge", description: "the agent's word on one task: a proposal, or in its run the decision where the person lets the agent decide (hypotheses.decide)" },
    { name: "unsure", type: "boolean", description: "with --propose: the agent is not sure — only proposed, the person decides (--why says what is unsure)" },
    { name: "why", type: "string", value: "<text>", description: "with --propose: one sentence why, in the research's language (≤ 300 characters)", max: 300 },
    { name: "text", type: "string", value: "<text>", description: "with --propose reword: the task's new wording (≤ 2000 characters; the first line is the task)", max: 2000 },
    { name: "into", type: "string", value: "<T…>", description: "with --propose merge: the open task it is the same work as" },
    { name: "keep", type: "boolean", description: "the person keeps the tasks named: the mark goes, the same change never marks them again" },
    { name: "drop", type: "boolean", description: "the person drops the tasks named, with the reason their change says" },
    { name: "apply", type: "boolean", description: "the person takes the proposals (of the tasks named, else of all)" },
    { name: "expect", type: "string", value: "<rev>", description: "with --keep|--drop|--apply: refused when the marks changed since this rev (strom task list --review --json)" },
    { name: "undo", type: "string", value: "<id>", description: "a decision undone as a whole, the person's or the agent's (its id: the output of --keep|--drop|--apply, strom task list --review)" },
    { name: "stop", type: "boolean", description: "the run of the agent stopped: queued — put aside; at work — its session finishes, the proposals made stay" },
    { name: "dry", type: "boolean", description: "the run: how many tasks and how long, nothing written" },
  ],
  examples: ["strom task review", "strom task review --dry", 'strom task review T0012 --propose drop --why "…"', 'strom task review T0012 --propose keep --unsure --why "…"', "strom task review --apply", "strom task review --keep T0012 T0013", "strom task review --undo rv-…"],
  async run(ctx, { args, opts }) {
    const tree = ctx.tree();
    const lang = langOf(ctx, tree);
    const ids = args.map((a) => a.trim().toUpperCase().replace(/^T?(\d+)$/u, (_m, n: string) => `T${n.padStart(4, "0")}`));
    const decide = (["keep", "drop", "apply"] as const).filter((k) => opts[k]);
    const modes = [opts.propose !== undefined && "propose", ...decide, opts.undo !== undefined && "undo", opts.stop && "stop"].filter(Boolean);
    if (modes.length > 1) throw new UsageError(`one at a time: ${modes.map((m) => `--${m}`).join(", ")}`, { code: "review.body" });
    if (opts.unsure && opts.propose === undefined) throw new UsageError("--unsure goes with --propose", { code: "review.body" });
    // the agent's proposal — in its run, where the person lets it decide, its decision
    if (opts.propose !== undefined) {
      if (ids.length !== 1) throw new UsageError("--propose: one task (T…)", { code: "review.body", hint: 'strom task review T0012 --propose keep --why "…"' });
      const own = ownRun(ctx, tree);
      const said: ReviewAsk = { do: String(opts.propose), why: String(opts.why ?? ""), ...(typeof opts.text === "string" ? { text: opts.text } : {}), ...(typeof opts.into === "string" ? { into: opts.into } : {}), ...(opts.unsure ? { unsure: true } : {}) };
      if (own && agentDecides(tree)) {
        const r = tree.withTreeLock(() => agentReview(tree, ids[0]!, said, own.run, own.session.started));
        if ("left" in r) return { text: `${r.task.id}: proposed ${said.do} — the person decides it (${LEFT[r.left]})`, data: { task: r.task.id, proposal: r.task.review!.proposal, left: r.left } };
        const d = r.decided;
        return { text: `${r.task.id}: ${d.did}${r.into ? ` into ${r.into}` : ""} — decided by you, the person can undo it`, data: { task: r.task.id, decided: { did: d.did, why: d.why, at: d.at, ...(r.into ? { into: r.into } : {}), undo: d.undo } } };
      }
      const run = own && reviewRunOf(own.run);
      const t = tree.withTreeLock(() => proposeReview(tree, ids[0]!, { ...said, ...(run ? { run } : {}) }));
      return { text: `${t.id}: proposed ${t.review!.proposal!.do}${t.review!.proposal!.into ? ` into ${t.review!.proposal!.into}` : ""}`, data: { task: t.id, proposal: t.review!.proposal } };
    }
    if (decide.length) {
      refuseAgent(ctx, "keeping, dropping or taking the proposals");
      const how: ReviewDo = decide[0] === "apply" ? "proposal" : decide[0]!;
      if (how !== "proposal" && !ids.length) throw new UsageError(`--${decide[0]} names its tasks (all at once: --apply, as proposed)`, { code: "review.tasks" });
      const r = tree.withTreeLock(() =>
        decideReview(tree, { do: how, ...(ids.length ? { tasks: ids } : {}), ...(typeof opts.expect === "string" ? { expect: opts.expect } : {}), by: "user", ...(ctx.env.STROM_FOR_APP === "1" ? { givenIn: "app" as const } : {}) }),
      );
      const did = r.done.map((d) => `${d.task} ${lang ? ui(lang, `ui.taskreview.did.${d.did}`, { into: d.into ?? "" }) : `${d.did}${d.into ? ` ${d.into}` : ""}`}`);
      const skipped = r.skipped.map((s) => `${s.task}: ${s.code}`);
      return {
        text: lines(
          ...did,
          skipped.length ? `${lang ? ui(lang, "ui.taskreview.skipped") : "skipped"}: ${skipped.join(", ")}` : undefined,
          r.undo ? (lang ? ui(lang, "ui.taskreview.undo", { id: r.undo }) : `undo: strom task review --undo ${r.undo}`) : undefined,
        ),
        data: r,
      };
    }
    if (opts.undo !== undefined) {
      refuseAgent(ctx, "undoing a decision on tasks to look at again");
      const r = tree.withTreeLock(() => undoReview(tree, String(opts.undo), "user", ctx.env.STROM_FOR_APP === "1" ? "app" : undefined));
      return { text: lang ? ui(lang, "ui.taskreview.undone", { tasks: r.tasks.join(", ") }) : `undone: ${r.tasks.join(", ")} as before`, data: r };
    }
    if (opts.stop) {
      refuseAgent(ctx, "stopping the run of strom task review");
      const r = tree.withTreeLock(() => stopReviewRun(tree));
      if (r.session) askFinish(tree.root, r.session, "user", "the review of tasks stopped");
      const text = r.session
        ? lang
          ? ui(lang, "ui.taskreview.stopped.session", { task: r.info.task, session: r.session })
          : `${r.info.task}: its session ${r.session} asked to finish — the proposals made stay`
        : lang
          ? ui(lang, "ui.taskreview.stopped", { task: r.info.task })
          : `${r.info.task} put aside`;
      return { text, data: { ok: true, run: r.info } };
    }
    if (ids.length) throw new UsageError("tasks named: with --propose, --keep, --drop or --apply", { code: "review.body", hint: "strom task review --keep T0012" });
    // the run of the agent
    if (isArchive(tree) || actsAsArchive(tree)) throw new UsageError("no agent works in this research: nothing looks at the tasks again", { code: "review.agentless" });
    const todo = unproposed(markedTasks(tree));
    if (opts.dry) {
      const estimate = reviewEstimate(todo.length);
      const [from, to] = estimate.minutes;
      const text = !todo.length
        ? lang
          ? ui(lang, "ui.taskreview.dry.none")
          : "no marked task without a proposal"
        : lang
          ? ui(lang, "ui.taskreview.dry", { n: estimate.tasks, from, to })
          : `${estimate.tasks} task(s), about ${from}–${to} min of the agent`;
      return { text, data: { estimate } };
    }
    refuseAgent(ctx, "starting a run of the agent");
    const started = tree.withTreeLock(() => startReviewRun(tree));
    const info = reviewRunInfo(tree, started.task)!;
    const n = started.tasks.length;
    return {
      text: lang ? ui(lang, "ui.taskreview.queued", { task: started.task.id, n }) : `${started.task.id}: ${n} task(s) to look at again, first in the queue (run ${started.run}) → strom run takes it`,
      data: { run: started.run, task: started.task.id, tasks: started.tasks, info },
    };
  },
});
