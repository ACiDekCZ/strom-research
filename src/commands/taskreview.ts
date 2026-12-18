// strom task review (spec 194): the tasks to look at again after a change of the tree — the agent's run that proposes
// (no flag), the agent's proposal for one (--propose), the person's decision (--keep, --drop, --apply) and its undo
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
import type { Task } from "../core/model.ts";
import type { Tree } from "../core/tree.ts";
import {
  decideReview,
  markedTasks,
  proposeReview,
  reviewCounts,
  reviewEstimate,
  reviewItem,
  reviewRev,
  reviewRunInfo,
  startReviewRun,
  stopReviewRun,
  undoReview,
  unproposed,
  LIST_MAX,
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

/** strom task list --review: the marked tasks, their changes and proposals. */
export function reviewListing(ctx: Context, tree: Tree): { text: string; data: Record<string, unknown> } {
  const tasks = markedTasks(tree);
  const lang = langOf(ctx, tree);
  const items = tasks.slice(0, LIST_MAX).map((t) => reviewItem(tree, t, taskKind(t)));
  const data = { rev: reviewRev(tree, tasks), ...reviewCounts(tasks), items, ...(tasks.length > LIST_MAX ? { truncated: true } : {}), ...(reviewRunInfo(tree) ? { run: reviewRunInfo(tree) } : {}) };
  if (!tasks.length) return { text: lang ? ui(lang, "ui.taskreview.none") : "no task to look at again", data };
  const say = (t: Task) => {
    const p = t.review!.proposal;
    const proposal = p
      ? `${lang ? ui(lang, `ui.taskreview.proposal.${p.do}`, { into: p.into ?? "" }) : `proposed: ${p.do}${p.into ? ` ${p.into}` : ""}`} — ${p.why}${p.text ? `\n      → ${p.text.split("\n")[0]}` : ""}`
      : lang
        ? ui(lang, "ui.taskreview.noproposal")
        : "no proposal yet (strom task review)";
    return [`${t.id}${t.state !== "open" ? ` [${t.state}]` : ""} ${t.what}`, `    ${t.review!.changes.map((c) => changeLine(c, lang)).join("; ")}`, `    ${proposal}`];
  };
  const unp = unproposed(tasks).length;
  return {
    text: lines(
      lang ? ui(lang, "ui.taskreview.head", { n: tasks.length }) : `${tasks.length} task(s) to look at again (they wait outside the queue; the person's own keep their place):`,
      ...tasks.slice(0, 100).flatMap(say),
      tasks.length > 100 ? `… ${tasks.length - 100} more (--json)` : undefined,
      lang ? ui(lang, "ui.taskreview.how") : "strom task review --keep T… | --drop T… | --apply [T…] (as proposed) — each undone with strom task review --undo <id>",
      unp ? (lang ? ui(lang, "ui.taskreview.run", { n: unp }) : `proposals for ${unp} by an agent's run: strom task review`) : undefined,
    ),
    data,
  };
}

register({
  path: ["task", "review"],
  summary: "Tasks to look at again after a change of the tree: the agent proposes, the person keeps, drops or takes the proposals",
  description:
    "A hypothesis decided, a conflict resolved, people merged or taken off, the same work done or a book searched in vain\n" +
    "mark the open tasks they touch (strom task list --review); a marked task waits outside the queue (the person's own\n" +
    "tasks — an instruction, an intake, a request sent — keep their place). Without flags: one run of the agent over the\n" +
    "marked tasks with no proposal (the tree alone: no archive, images or web) that only proposes — queued first, strom run\n" +
    "takes it (--dry: how many and how long). --propose: the agent's proposal for one\n" +
    "task (keep, reword, drop, merge; --why one sentence). The decision is the person's: --keep T…, --drop T…, --apply\n" +
    "[T…] (as proposed; the person's own task dropped only named alone), --undo <id> (the whole decision back).",
  group: "tasks",
  tree: true,
  writes: true,
  args: [{ name: "tasks", description: "the tasks (T…): to propose for (one), keep, drop or apply", variadic: true }],
  options: [
    { name: "propose", type: "string", value: "keep|reword|drop|merge", description: "the agent's proposal for one task" },
    { name: "why", type: "string", value: "<text>", description: "with --propose: one sentence why, in the research's language (≤ 300 characters)", max: 300 },
    { name: "text", type: "string", value: "<text>", description: "with --propose reword: the task's new wording (≤ 2000 characters; the first line is the task)", max: 2000 },
    { name: "into", type: "string", value: "<T…>", description: "with --propose merge: the open task it is the same work as" },
    { name: "keep", type: "boolean", description: "the person keeps the tasks named: the mark goes, the same change never marks them again" },
    { name: "drop", type: "boolean", description: "the person drops the tasks named, with the reason their change says" },
    { name: "apply", type: "boolean", description: "the person takes the proposals (of the tasks named, else of all)" },
    { name: "expect", type: "string", value: "<rev>", description: "with --keep|--drop|--apply: refused when the marks changed since this rev (strom task list --review --json)" },
    { name: "undo", type: "string", value: "<id>", description: "the person's decision undone as a whole (its id: the output of --keep|--drop|--apply)" },
    { name: "stop", type: "boolean", description: "the run of the agent stopped: queued — put aside; at work — its session finishes, the proposals made stay" },
    { name: "dry", type: "boolean", description: "the run: how many tasks and how long, nothing written" },
  ],
  examples: ["strom task list --review", "strom task review", "strom task review --dry", 'strom task review T0012 --propose drop --why "…"', "strom task review --apply", "strom task review --keep T0012 T0013", "strom task review --undo rv-…"],
  async run(ctx, { args, opts }) {
    const tree = ctx.tree();
    const lang = langOf(ctx, tree);
    const ids = args.map((a) => a.trim().toUpperCase().replace(/^T?(\d+)$/u, (_m, n: string) => `T${n.padStart(4, "0")}`));
    const decide = (["keep", "drop", "apply"] as const).filter((k) => opts[k]);
    const modes = [opts.propose !== undefined && "propose", ...decide, opts.undo !== undefined && "undo", opts.stop && "stop"].filter(Boolean);
    if (modes.length > 1) throw new UsageError(`one at a time: ${modes.map((m) => `--${m}`).join(", ")}`, { code: "review.body" });
    // the agent's proposal
    if (opts.propose !== undefined) {
      if (ids.length !== 1) throw new UsageError("--propose: one task (T…)", { code: "review.body", hint: 'strom task review T0012 --propose keep --why "…"' });
      const run = ctx.env.STROM_SESSION ? tree.list<Task>("task").find((t) => t.state === "doing" && t.origin.startsWith("reconsider:"))?.origin.slice("reconsider:".length) : undefined;
      const t = tree.withTreeLock(() =>
        proposeReview(tree, ids[0]!, { do: String(opts.propose), why: String(opts.why ?? ""), ...(typeof opts.text === "string" ? { text: opts.text } : {}), ...(typeof opts.into === "string" ? { into: opts.into } : {}), ...(run ? { run } : {}) }),
      );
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
