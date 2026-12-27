// What the agent proposed of a result, as a person reads it at the terminal (spec 201 U18; strom task accept): under the
// number of the item, what it would answer and why. Whose words they are is always said; nothing is decided by them.

import { ui, type UIKey } from "../cli/ui.ts";
import { humanWhen } from "../cli/human.ts";
import type { Conflict } from "../core/model.ts";
import type { ProposalSaid, ReviewSaid } from "../core/resultreview.ts";
import type { PlanItem, TaskPlan } from "../core/taskplan.ts";
import { quoteInline } from "../core/foreign.ts";
import type { Tree } from "../core/tree.ts";
import { keySaid } from "./acceptapp.ts";
import { newOnes } from "./resultreview.ts";
import { newSaid } from "./taskplansaid.ts";

const say = (lang: string, key: string, params: Record<string, string | number> = {}): string => ui(lang, `ui.task.accept.review.${key}` as UIKey, params);

/** What is proposed of one item, on a line; one that no longer holds says so and nothing else. */
export function proposalLine(lang: string, p: ProposalSaid): string {
  if (!p.valid) return say(lang, `fell.${p.why ?? "research"}`);
  const source = p.source ? `; ${say(lang, "source", { source: [p.source.title, p.source.page].filter(Boolean).join(", ") })}` : "";
  const scan = p.scanValue ? `; ${say(lang, p.match === false ? "scan.other" : "scan", { value: quoteInline(p.scanValue) })}` : "";
  return `${say(lang, "says", { choice: say(lang, `choice.${p.choice}`), reason: quoteInline(p.reason) })}${scan}${source}`;
}

/** What the agent thinks of a conflict the result made: it decides nothing (strom conflict show). */
export const weighedLine = (lang: string, w: NonNullable<Conflict["weighed"]>): string => proposalLine(lang, { key: "", choice: w.choice as ProposalSaid["choice"], reason: w.reason, ...(w.source ? { source: w.source } : {}), valid: true });

/** The proposals of a plan: the numbered ones by their numbers, new details whole; those that agree with their scan are counted alone. */
export function reviewLines(tree: Tree, plan: TaskPlan, lang: string, r: ReviewSaid, all = false): string[] {
  const items = new Map<string, PlanItem>(plan.items.map((x) => [keySaid(x.key), x]));
  const fresh = newOnes(plan);
  const at = (p: ProposalSaid): string => ((x) => (x ? `[${x.n}]` : `[${p.key}] ${newSaid(tree, plan, lang, fresh.get(p.key)!)} ·`))(items.get(p.key));
  const known = r.proposals.filter((p) => items.has(p.key) || fresh.has(p.key));
  const agrees = known.filter((p) => !all && fresh.has(p.key) && p.valid && p.choice === "take" && p.match !== false);
  const shown = known.filter((p) => !agrees.includes(p)).sort((a, b) => (items.get(a.key)?.n ?? 1e9) - (items.get(b.key)?.n ?? 1e9));
  return [
    ...stateLines(lang, r),
    ...(known.length ? [say(lang, "head", { n: known.length }), ...shown.map((p) => `  ${at(p)} ${proposalLine(lang, p)}`)] : []),
    ...(agrees.length ? [`  ${say(lang, "agrees", { n: agrees.length })}`] : []),
  ];
}

/** How the look ended; one done whole says nothing more than how much it was of. */
function stateLines(lang: string, r: ReviewSaid): string[] {
  const n = { done: r.done, total: r.total };
  if (r.state === "idle") return [];
  if (r.code === "result.moved") return [say(lang, "moved")];
  if (r.code === "handover.decide-human") return [say(lang, "off")];
  if (r.state === "written") return [];
  if (r.state === "failed") {
    const at = typeof r.params?.at === "string" && !Number.isNaN(Date.parse(r.params.at)) ? humanWhen(r.params.at, lang) : "";
    return [r.code === "review.limit" ? say(lang, at ? "limit.at" : "limit", { ...n, at }) : say(lang, r.code === "review.no-agent" ? "noagent" : "failed", n)];
  }
  return [say(lang, r.state, n), ...(r.skipped.length && r.state === "done" ? [say(lang, "skipped", { n: r.skipped.length })] : [])];
}
