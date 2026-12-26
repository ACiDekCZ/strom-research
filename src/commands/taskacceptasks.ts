// strom task accept at a terminal (spec 201 U5): after the plan the person is asked, one thing after another, and what
// they said is written by the same command with --yes, --take and --same (one way of writing, one lock). Nothing is
// held while they think; Enter at the first question, Ctrl-C or the end of the input anywhere write nothing.

import type { Context } from "../cli/context.ts";
import { ui, type UIKey } from "../cli/ui.ts";
import { InputEnded } from "../core/errors.ts";
import type { Choice } from "../core/taskdecide.ts";
import type { PlanItem, TaskPlan } from "../core/taskplan.ts";

/** The ways through the numbered ones, as they are offered; the third writes none. */
const [EACH, ALL] = [0, 1];

/** What the person says to the numbered items of a plan; undefined: nothing is to be written. */
export async function askedOf(ctx: Context, lang: string, plan: TaskPlan, own: boolean, line: (x: PlanItem) => string): Promise<Choice | undefined> {
  try {
    return await questions(ctx, lang, plan, own, line);
  } catch (e) {
    if (e instanceof InputEnded) return undefined;
    throw e;
  }
}

async function questions(ctx: Context, lang: string, plan: TaskPlan, own: boolean, line: (x: PlanItem) => string): Promise<Choice | undefined> {
  const t = (key: string): string => ui(lang, `ui.task.accept.${key}` as UIKey);
  // a conflict is made whatever is said: nothing to ask of it
  const people = plan.items.filter((x) => x.sort === "possible");
  const values = plan.items.filter((x) => x.sort === "change" || x.sort === "gone" || x.sort === "back" || x.sort === "task");
  if (!(await ctx.confirm(t(people.length || values.length ? "ask.start" : "ask.write"), false))) return undefined;
  if (!people.length && !values.length) return {};
  let way: number | undefined = EACH;
  if (values.length > 1) {
    way = await ctx.choose(t("ask.way"), [{ label: t("ask.way.each") }, { label: t("ask.way.all") }, { label: t("ask.way.none") }], EACH, { back: t("ask.way.back") });
    if (way === undefined) return undefined;
  }
  const take: number[] = way === ALL ? values.map((x) => x.n) : [];
  const same: number[] = [];
  // who is who first: the values after it are of them
  for (const x of people) if (await ctx.confirm(`\n${line(x)}\n${t("ask.same")}`, false)) same.push(x.n);
  if (way === EACH)
    for (const x of values)
      if (await ctx.confirm(`\n${line(x)}\n${t(x.sort === "back" ? "ask.back" : "ask.take")}`, own && (x.sort === "change" || x.sort === "task"))) take.push(x.n);
  if (!(await ctx.confirm(`\n${t("ask.last")}`, true))) return undefined;
  return { take: take.length ? take : "none", ...(same.length ? { same } : {}) };
}
