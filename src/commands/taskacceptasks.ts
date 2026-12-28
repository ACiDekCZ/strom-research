// strom task accept at a terminal (spec 201 U5): after the plan the person is asked, one thing after another, and what
// they said is written by the same command with --yes, --take and --same (one way of writing, one lock). Nothing is
// held while they think; Enter at the first question, Ctrl-C or the end of the input anywhere write nothing.

import type { Context } from "../cli/context.ts";
import { ui, type UIKey } from "../cli/ui.ts";
import { InputEnded } from "../core/errors.ts";
import type { Choice } from "../core/taskdecide.ts";
import type { ProposalSaid, ReviewSaid } from "../core/resultreview.ts";
import type { PlanItem, TaskPlan } from "../core/taskplan.ts";
import { keySaid } from "./acceptapp.ts";
import { newOnes } from "./resultreview.ts";
import { proposalLine } from "./reviewsaid.ts";

/** The ways through the numbered ones, as they are offered; the third writes none, the last goes by the agent's proposals. */
const [EACH, ALL, PROPOSED] = [0, 1, 3];

/** What an agent proposed before (strom task accept --review), and how a new detail is said by its key. */
export interface Proposed {
  review: ReviewSaid;
  fresh(key: string): string;
}

/** What the person says to the numbered items of a plan; undefined: nothing is to be written. `skip`: the keys as they are shown. */
export async function askedOf(ctx: Context, lang: string, plan: TaskPlan, own: boolean, line: (x: PlanItem) => string, proposed?: Proposed): Promise<Choice | undefined> {
  try {
    return await questions(ctx, lang, plan, own, line, proposed);
  } catch (e) {
    if (e instanceof InputEnded) return undefined;
    throw e;
  }
}

async function questions(ctx: Context, lang: string, plan: TaskPlan, own: boolean, line: (x: PlanItem) => string, proposed?: Proposed): Promise<Choice | undefined> {
  const t = (key: string): string => ui(lang, `ui.task.accept.${key}` as UIKey);
  const said = new Map((proposed?.review.proposals ?? []).map((p) => [p.key, p]));
  const of = (x: PlanItem): ProposalSaid | undefined => said.get(keySaid(x.key));
  // one that fell, or that cannot tell, answers nothing: it is only said
  const firm = (p: ProposalSaid | undefined): string | undefined => (p?.valid && p.choice !== "later" ? p.choice : undefined);
  const why = (p: ProposalSaid | undefined): string => (p ? `\n${proposalLine(lang, p)}` : "");
  // a conflict is made whatever is said: nothing to ask of it
  const people = plan.items.filter((x) => x.sort === "possible");
  const values = plan.items.filter((x) => x.sort === "change" || x.sort === "gone" || x.sort === "back" || x.sort === "task");
  // new details come by themselves: asked only of those the agent would leave out or whose scan says something else
  const known = proposed ? newOnes(plan) : new Map<string, unknown>();
  const doubted = [...said.values()].filter((p) => known.has(p.key) && p.valid && (p.choice === "skip" || p.match === false));
  const asked = people.length + values.length + doubted.length > 0;
  if (!(await ctx.confirm(t(asked ? "ask.start" : "ask.write"), false))) return undefined;
  if (!asked) return {};
  const offers = [...people, ...values].some((x) => firm(of(x))) || doubted.length > 0;
  let way: number | undefined = EACH;
  if (values.length > 1 || offers) {
    way = await ctx.choose(t("ask.way"), [t("ask.way.each"), t("ask.way.all"), t("ask.way.none"), ...(offers ? [t("ask.way.proposed")] : [])].map((label) => ({ label })), EACH, { back: t("ask.way.back") });
    if (way === undefined) return undefined;
  }
  // as proposed: only what the agent said nothing firm of is asked
  const answer = async (p: ProposalSaid | undefined, yes: string, question: string, otherwise: boolean): Promise<boolean> =>
    way === PROPOSED && firm(p) ? firm(p) === yes : ctx.confirm(`\n${question}`, firm(p) ? firm(p) === yes : otherwise);
  const take: number[] = way === ALL ? values.map((x) => x.n) : [];
  const [same, other]: [number[], number[]] = [[], []];
  // who is who first: the values after it are of them
  for (const x of people) {
    const p = of(x);
    if (await answer(p, "same", `${line(x)}${why(p)}\n${t("ask.same")}`, false)) same.push(x.n);
    // the agent sees two people and the person does not say otherwise
    else if (firm(p) === "other") other.push(x.n);
  }
  if (way === EACH || way === PROPOSED)
    for (const x of values)
      if (await answer(of(x), "take", `${line(x)}${why(of(x))}\n${t(x.sort === "back" ? "ask.back" : "ask.take")}`, own && (x.sort === "change" || x.sort === "task"))) take.push(x.n);
  const skip: string[] = [];
  for (const p of doubted) if (!(await answer(p, "take", `[${p.key}] ${proposed!.fresh(p.key)}${why(p)}\n${t("ask.take")}`, true))) skip.push(p.key);
  if (!(await ctx.confirm(`\n${t("ask.last")}`, true))) return undefined;
  return { take: take.length ? take : "none", ...(same.length ? { same } : {}), ...(other.length ? { other } : {}), ...(skip.length ? { skip } : {}) };
}
