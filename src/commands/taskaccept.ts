// strom task accept: the result of a task that was handed over (spec 201 U5), in the research it was handed over from.
// What taking it in would do, by the person: the file is somebody else's and what of it holds here is theirs to say.
// Reads only; how the file is read and checked: core/taskresultin.ts, what would come of it: core/taskplan.ts.

import { register } from "../cli/registry.ts";
import { lines } from "../cli/format.ts";
import { ui } from "../cli/ui.ts";
import { heldError, openSessions } from "../core/session.ts";
import { wentOut } from "../core/taskbase.ts";
import { planResult } from "../core/taskplan.ts";
import { handedOver, openResult } from "../core/taskresultin.ts";
import { knownTreesIn } from "../core/tree.ts";
import { wordsFor } from "./people.ts";
import { planSaid } from "./taskplansaid.ts";

register({
  path: ["task", "accept"],
  summary: "Show what the result of a task that was handed over would bring into this research",
  group: "tasks",
  tree: true,
  hidden: true,
  person: "What of somebody else's result holds in this research is the user's own decision: the user looks at it in their terminal",
  description:
    "Reads the ZIP file strom task return made and lays it beside what went with the task and what stands here now:\n" +
    "what is new and comes together, what is filled in where nothing stood, and, each with a number in brackets, what\n" +
    "waits for a decision — a value changed there, one changed on both sides or given by the user here (never rewritten:\n" +
    "a conflict), what is proposed to be taken back, new people who may be here already. Nothing is written.",
  args: [{ name: "file.zip", description: "the result, as it was sent back", required: true }],
  options: [
    { name: "plan", type: "string", value: "[<hash>]", bare: "", description: "the plan alone, nothing written; with the hash of one looked at before: says whether it is still the same" },
    { name: "all", type: "boolean", description: "every line of the long lists" },
  ],
  examples: ['strom task accept "result.zip"', 'strom task accept "result.zip" --all', 'strom task accept "result.zip" --plan 8f3a5c01'],
  run(ctx, { args, opts }) {
    const tree = ctx.tree();
    const file = openResult(ctx.resolvePath(args[0]!));
    const m = file.manifest;
    const h = handedOver(tree, m, knownTreesIn(ctx.settings.trees()?.value, ctx.settings.config.extraTrees ?? []));
    // whoever works on it, the person's own session too: what it writes meanwhile would be no part of the plan
    const busy = openSessions(tree).find((s) => s.task === h.task.id);
    if (busy) throw heldError(tree, busy, h.task.id, "the result can wait: the same command again once the session has ended", "task.accept-held");
    const base = wentOut(tree, h, m);
    const plan = planResult(tree, h, m, file.take(h.audience, base.records), base);
    const lang = wordsFor(ctx, tree).lang ?? "en";
    const looked = String(opts.plan ?? "").trim().toLowerCase();
    return {
      text: lines(looked && looked !== plan.hash ? ui(lang, "ui.task.accept.other", { was: looked.slice(0, 20), hash: plan.hash }) : undefined, ...planSaid(tree, plan, lang, !!opts.all)),
      data: plan,
    };
  },
});
