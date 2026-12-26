// strom task accept: the result of a task that was handed over (spec 201 U5), in the research it was handed over from.
// What taking it in would do, by the person: the file is somebody else's and what of it holds here is theirs to say.
// Without --yes it reads only; how the file is read and checked: core/taskresultin.ts, what would come of it:
// core/taskplan.ts, how it is written: core/taskaccept.ts.

import { register } from "../cli/registry.ts";
import { autoCommit } from "../cli/commit.ts";
import { lines } from "../cli/format.ts";
import { ui } from "../cli/ui.ts";
import { EXIT, StromError } from "../core/errors.ts";
import { heldError, openSessions } from "../core/session.ts";
import { acceptResult } from "../core/taskaccept.ts";
import { wentOut } from "../core/taskbase.ts";
import { planResult } from "../core/taskplan.ts";
import { handedOver, openResult } from "../core/taskresultin.ts";
import { knownTreesIn } from "../core/tree.ts";
import { wordsFor } from "./people.ts";
import { planSaid } from "./taskplansaid.ts";

const HELD = "the result can wait: the same command again once the session has ended";

/** --plan with no hash is a look, whatever else is asked. */
const writes = (opts: Record<string, unknown>): boolean => !!opts.yes && opts.plan !== "";

register({
  path: ["task", "accept"],
  summary: "Take in the result of a task that was handed over, or see what it would bring into this research",
  group: "tasks",
  tree: true,
  writes: true,
  writesWith: ({ opts }) => writes(opts),
  hidden: true,
  person: "What of somebody else's result holds in this research is the user's own decision: the user looks at it in their terminal",
  description:
    "Reads the ZIP file strom task return made and lays it beside what went with the task and what stands here now:\n" +
    "what is new and comes together, what is filled in where nothing stood, and, each with a number in brackets, what\n" +
    "waits for a decision — a value changed there, one changed on both sides or given by the user here (never rewritten:\n" +
    "a conflict), what is proposed to be taken back, new people who may be here already. Nothing is written without\n" +
    "--yes; with it what comes together is, in one go, and what waits for a decision stays in the file to be shown again.",
  args: [{ name: "file.zip", description: "the result, as it was sent back", required: true }],
  options: [
    { name: "plan", type: "string", value: "[<hash>]", bare: "", description: "the plan alone, nothing written; with the hash of one looked at before: says whether it is still the same; with --yes: written only if it is" },
    { name: "yes", type: "boolean", description: "write what needs no decision (without it: the plan alone)" },
    { name: "all", type: "boolean", description: "every line of the long lists" },
  ],
  examples: ['strom task accept "result.zip"', 'strom task accept "result.zip" --all', 'strom task accept "result.zip" --yes --plan 8f3a5c01'],
  run(ctx, { args, opts }) {
    const tree = ctx.tree();
    const file = openResult(ctx.resolvePath(args[0]!));
    const m = file.manifest;
    const lang = wordsFor(ctx, tree).lang ?? "en";
    const looked = String(opts.plan ?? "").trim().toLowerCase();
    const known = knownTreesIn(ctx.settings.trees()?.value, ctx.settings.config.extraTrees ?? []);
    const other = (hash: string): string => ui(lang, "ui.task.accept.other", { was: looked.slice(0, 20), hash });
    if (!writes(opts)) {
      const h = handedOver(tree, m, known);
      // whoever works on it, the person's own session too: what it writes meanwhile would be no part of the plan
      const busy = openSessions(tree).find((s) => s.task === h.task.id);
      if (busy) throw heldError(tree, busy, h.task.id, HELD, "task.accept-held");
      const base = wentOut(tree, h, m);
      const plan = planResult(tree, h, m, file.take(h.audience, base.records), base);
      return { text: lines(looked && looked !== plan.hash ? other(plan.hash) : undefined, ...planSaid(tree, plan, lang, !!opts.all)), data: plan };
    }
    const done = acceptResult(tree, {
      manifest: m,
      read: (now) => {
        const h = handedOver(now, m, known);
        const base = wentOut(now, h, m);
        return { h, base, r: file.take(h.audience, base.records) };
      },
      ...(looked ? { plan: looked } : {}),
      shared: ctx.settings.shared()!.value,
      commit: () => {
        const blocked = autoCommit(ctx, { path: ["task", "accept"] } as Parameters<typeof autoCommit>[1]);
        if (blocked) throw new StromError(blocked.message, { code: "task.accept-commit", params: { task: m.task }, hint: "strom check", details: { problems: blocked.problems } });
      },
    });
    const { plan, ...rest } = done;
    // another plan than the one looked at: what it is now, to be looked at first
    if (done.changed)
      return { text: lines(other(plan.hash), ui(lang, "ui.task.accept.refused"), "", ...planSaid(tree, plan, lang, !!opts.all)), data: { ...rest, plan }, exitCode: EXIT.error };
    const of = { seq: plan.result.seq, task: plan.task, from: plan.from };
    return {
      text: lines(
        done.session ? ui(lang, "ui.task.accept.done", of) : ui(lang, "ui.task.accept.none", of),
        done.session ? ui(lang, "ui.task.accept.wrote", { created: done.created.length, facts: done.facts, filled: done.filled, images: done.images, texts: done.texts.length }) : undefined,
        done.state ? ui(lang, `ui.task.accept.state.${done.state}`, of) : undefined,
        done.left ? ui(lang, "ui.task.accept.waits", { n: done.left }) : undefined,
      ),
      data: { ...rest, task: plan.task, result: plan.result.seq, hash: plan.hash },
    };
  },
});
