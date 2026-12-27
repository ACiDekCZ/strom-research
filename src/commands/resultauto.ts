// The agent decides the result of a task handed over (spec 201 U19), where the person chose it in their own terminal
// (core/handoverdecide.ts). The agent itself never writes: it looks at the result and proposes, as when the person
// decides (commands/resultreview.ts), and once it is done strom takes the result in by those of its answers that are
// sure and still hold. What it could not tell, did not look at, saw otherwise on the scan or what fell since waits for
// the person with what stands on it (core/taskhold.ts); so does a person of somebody else's result who may be here
// already, whatever the agent says. Just before it is written the plan and the choice are read again: another research
// or the choice taken back, and nothing is.

import type { Context } from "../cli/context.ts";
import { Settings } from "../core/config.ts";
import { StromError } from "../core/errors.ts";
import * as git from "../core/git.ts";
import { decidesOf, type DecideSource } from "../core/handoverdecide.ts";
import { fileRefusal } from "../core/handin.ts";
import type { ResultWritten } from "../core/model.ts";
import { reviewOf, reviewSaid, stopAsked, type ProposalSaid, type ReviewKept, type ReviewSaid } from "../core/resultreview.ts";
import { actsAsArchive } from "../core/state.ts";
import type { Accepted } from "../core/taskaccept.ts";
import { TICKED, type Choice } from "../core/taskdecide.ts";
import type { HeldWhy } from "../core/taskhold.ts";
import type { TaskPlan } from "../core/taskplan.ts";
import type { HandedOver, TakenResult } from "../core/taskresultin.ts";
import type { KnownTree, Tree } from "../core/tree.ts";
import { appPlan, isOffered, keySaid, movedError, planOfAside, resultAside } from "./acceptapp.ts";
import { judgedOf, newOnes, runReview, waitsSaid, withProposals, type PlanRead, type ReviewAsk } from "./resultreview.ts";

export type Choose = (plan: TaskPlan, h: HandedOver, r: TakenResult) => Choice;

/** Who decides the results of `source` in this research, as it is said on the disk now: the choice may be taken back while the agent looks. */
export const agentDecides = (ctx: Pick<Context, "env">, tree: Tree, source: DecideSource): boolean =>
  !actsAsArchive(tree) && decidesOf(new Settings(ctx.env, {}).config, source, tree.root).value === "agent";

/** Everything of a plan held: nothing of it is written, all is offered again. */
export function holdAll(plan: TaskPlan): Map<string, HeldWhy> {
  return new Map([...plan.fresh.map((r) => r.id), ...plan.facts.map((f) => f.key), ...plan.added.map((x) => x.key), ...plan.items.map((x) => x.key)].map((k) => [k, "unreviewed"]));
}

/** Why an answer decides nothing; undefined: it does. */
const unsure = (p: ProposalSaid | undefined): HeldWhy | undefined => (!p ? "unreviewed" : !p.valid ? "moved" : p.choice === "later" ? "later" : p.match === false ? "mismatch" : undefined);

/** What the agent's answers decide of a plan, and why the rest waits. `judged`: the items it is asked of. */
export function agentChoice(plan: TaskPlan, said: ReviewSaid, judged: ReadonlySet<string>): Choice {
  const own = plan.audience === "own";
  const of = new Map(said.proposals.map((p) => [p.key, p]));
  const hold = own ? new Map<string, HeldWhy>() : holdAll(plan);
  const take: number[] = [];
  const same: number[] = [];
  const other: number[] = [];
  const skip: string[] = [];
  const pairs = plan.items.filter(isOffered);
  const sure = (x: (typeof pairs)[number]): boolean => ((p) => !unsure(p) && p!.choice === "same")(of.get(keySaid(x.key)));
  for (const x of plan.items) {
    // both sides changed it, or it is the person's word: a conflict of the research, with what the agent said of it
    if (x.sort === "both" || x.sort === "user") {
      hold.delete(x.key);
      continue;
    }
    const p = of.get(keySaid(x.key));
    const why = unsure(p);
    if (x.sort === "possible") {
      // two new people, or two of here: of one's own computer a question of the research, as without the agent
      if (!isOffered(x)) {
        if (!own) hold.set(x.key, "person");
        continue;
      }
      // one new person who would be two of here, or two who would be one: it cannot be sure of both
      const twice = !why && p!.choice === "same" && pairs.some((y) => y !== x && (y.id === x.id || y.like === x.like) && sure(y));
      if (why || twice) hold.set(x.key, why ?? "later");
      else if (!own) hold.set(x.key, "person");
      else (p!.choice === "same" ? same : other).push(x.n);
      continue;
    }
    if (why) hold.set(x.key, why);
    else {
      hold.delete(x.key);
      if (p!.choice === "take") take.push(x.n);
    }
  }
  for (const [k, x] of newOnes(plan)) {
    const p = of.get(k);
    // a detail without a scan is not looked at: of one's own computer it comes as ever, of somebody else it waits
    if (!p && !judged.has(k)) continue;
    const why = unsure(p) ?? (p!.choice === "take" && p!.match !== true ? "unreviewed" : undefined);
    if (why) hold.set(x.key, why);
    else {
      hold.delete(x.key);
      if (p!.choice === "skip") skip.push(k);
    }
  }
  return { by: "agent", take, same, other, hold, ...withProposals(plan, said, skip) };
}

/** What was written, of how much the app and the terminal are told. */
export interface AutoWritten {
  written: ResultWritten;
  held: NonNullable<Accepted["held"]>;
}

export interface AutoAsk extends Omit<ReviewAsk, "items" | "decide"> {
  /** Takes the result in by what `choose` says of the plan under the lock (it throws where nothing is to be written). */
  write(choose: Choose): AutoWritten;
  /** Of one's own computer: where the agent did not come to the end, what comes without it is written all the same (the app; a terminal asks). */
  anyway?: boolean;
}

/** Refused before anything began: the person decides this one. */
const persons = (why: string): StromError => new StromError(why, { code: "handover.decide-human", hint: "strom task accept <file.zip>" });

/** Whether the agent may decide this result; why not: the person took it in, or undid it, or the agent had its turn. */
export function refusesAuto(ctx: Pick<Context, "env">, tree: Tree, sha: string, { plan, h }: Pick<PlanRead, "plan" | "h">): StromError | undefined {
  if (!agentDecides(ctx, tree, plan.audience)) return persons("the person decides the results of this research");
  if (h.handover.results?.some((r) => r.id === plan.result.id)) return persons("this result was taken in before: what is left of it the person decides");
  if (reviewOf(tree, sha)?.automatic) return persons("the agent had its turn at this result: the person decides it");
  return undefined;
}

/** The agent looks at a result and strom takes in what it decided: once for a file, never again by itself. */
export async function decideByAgent(ctx: Context, tree: Tree, o: AutoAsk): Promise<{ said: ReviewSaid; done?: AutoWritten }> {
  const no = refusesAuto(ctx, tree, o.sha, o);
  if (no) throw no;
  const was = reviewOf(tree, o.sha);
  if (was?.state === "running") throw new StromError("the agent is looking at this result already", { code: "review.running", hint: "it ends by itself; to stop it: strom task accept <file.zip> --review-stop", params: { file: o.sha } });
  const judged = judgedOf(tree, o);
  // what it said before and still holds is not asked again
  const held = new Set(was ? reviewSaid(was, judged).proposals.flatMap((p) => (p.valid ? [p.key] : [])) : []);
  let done: AutoWritten | undefined;
  let skipped = 0;
  const decide = (kept: ReviewKept, ended: ReviewKept["state"]): Partial<ReviewKept> => {
    let state = ended === "done" && stopAsked(tree.root, o.sha) ? "stopped" : ended;
    let not: Partial<ReviewKept> | undefined;
    const refuse = (n: Partial<ReviewKept>, why: string): never => {
      not = n;
      throw new StromError(why, { code: n.code ?? "review.failed" });
    };
    const choose: Choose = (plan, h, r) => {
      if (plan.hash !== kept.base) refuse({ state: "failed", code: "result.moved" }, "the research changed while the agent looked at the result: the person decides it");
      if (!agentDecides(ctx, tree, plan.audience)) refuse({ state: "stopped", code: "handover.decide-human" }, "the person decides the results of this research again");
      if (state !== "done") return { ask: true, unseen: true };
      const items = judgedOf(tree, { plan, h, r });
      const choice = agentChoice(plan, reviewSaid(kept, items), new Set(items.map((x) => x.key)));
      const taken = new Set(choice.take as readonly number[]);
      skipped = (choice.skip?.length ?? 0) + plan.items.filter((x) => TICKED.has(x.sort) && !choice.hold!.has(x.key) && !taken.has(x.n)).length;
      return choice;
    };
    try {
      if (state === "done") {
        done = o.write(choose);
        const head = git.head(tree.root);
        return { state: "written", written: { ...done.written, skipped, ...(head ? { head } : {}) }, left: done.held.map((x) => ({ key: waitsSaid(x.key), why: x.why })) };
      }
      if (!o.anyway || o.plan.audience !== "own") return { state };
      const { written } = o.write(choose);
      const head = git.head(tree.root);
      return { state, written: { ...written, ...(head ? { head } : {}) } };
    } catch (e) {
      // nothing of a taking in that did not come to its end stays (what runs it goes on, and saves what it finds)
      tree.withTreeLock(() => tree.rollback());
      if (not) return not;
      return state === "done" ? { state: "failed", code: "review.failed", params: { reason: e instanceof StromError ? (e.code ?? "error") : "error" } } : { state };
    }
  };
  const said = await runReview(ctx, tree, { ...o, auto: true, items: judged.flatMap((x) => (held.has(x.key) ? [] : [x.key])), decide });
  return { said, ...(done ? { done } : {}) };
}

/** The person opened a result in the Strom app and the agent decides it: over the plan as it was opened. */
export async function autoAside(ctx: Context, tree: Tree, known: KnownTree[], shared: string, ask: { file: string; base?: string }, write: AutoAsk["write"]): Promise<ReviewSaid> {
  const read = planOfAside(tree, resultAside(known, shared, ask.file));
  if (ask.base !== undefined && read.plan.hash !== ask.base) throw movedError(appPlan(tree, read.plan, read.h.handover, read.r));
  try {
    return (await decideByAgent(ctx, tree, { ...read, sha: ask.file, shared, write, anyway: true })).said;
  } catch (e) {
    throw fileRefusal(e);
  }
}
