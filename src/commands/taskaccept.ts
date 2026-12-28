// strom task accept: the result of a task that was handed over (spec 201 U5), in the research it was handed over from.
// What taking it in would do, by the person: the file is somebody else's and what of it holds here is theirs to say.
// Without --yes it reads only; how the file is read and checked: core/taskresultin.ts, what would come of it:
// core/taskplan.ts, how it is written: core/taskaccept.ts.

import fs from "node:fs";
import type { Context } from "../cli/context.ts";
import { register } from "../cli/registry.ts";
import { autoCommit } from "../cli/commit.ts";
import { main } from "../cli/main.ts";
import { lines } from "../cli/format.ts";
import { ui, type UIKey } from "../cli/ui.ts";
import { EXIT, StromError, UsageError } from "../core/errors.ts";
import { heldError, openSessions } from "../core/session.ts";
import { acceptResult, busyWith, type Accepted, type AcceptOptions } from "../core/taskaccept.ts";
import { wentOut } from "../core/taskbase.ts";
import type { Choice } from "../core/taskdecide.ts";
import { sha256 } from "../core/seal.ts";
import { emptyPlan, planResult, type TaskPlan } from "../core/taskplan.ts";
import { handedOver, openResult } from "../core/taskresultin.ts";
import { knownTreesIn, Tree } from "../core/tree.ts";
import { keySaid } from "./acceptapp.ts";
import { wordsFor } from "./people.ts";
import { refuseDecided, stopReview, type ReviewSaid } from "../core/resultreview.ts";
import { HELD_WHYS, type HeldWhy } from "../core/taskhold.ts";
import { NOTHING } from "./resultapp.ts";
import { decideByAgent, refusesAuto } from "./resultauto.ts";
import { newOnes, proposalsOf, runReview, withProposals, type ReviewAsk } from "./resultreview.ts";
import { reviewLines } from "./reviewsaid.ts";
import { askedOf } from "./taskacceptasks.ts";
import { howSaid, itemSaid, newSaid, planSaid } from "./taskplansaid.ts";

const HELD = "the result can wait: the same command again once the session has ended";

/** --plan with no hash is a look, whatever else is asked. */
const writes = (opts: Record<string, unknown>): boolean => !!opts.yes && opts.plan !== "";

/** The numbers of a plan as they are typed: "1,3" or "1 3". */
function numbers(name: "take" | "same" | "other", said: string): number[] {
  const parts = said.split(/[\s,;]+/u).filter(Boolean);
  const bad = parts.find((x) => !/^\d{1,6}$/u.test(x)) ?? (parts.length ? undefined : said);
  if (bad !== undefined)
    throw new UsageError(`--${name} takes the numbers in brackets of the plan${name === "take" ? ", all or none" : ""}, not "${bad}"`, { hint: "the numbers: the same command without --yes", code: "task.accept-number", params: { n: bad } });
  return parts.map(Number);
}

/** The items to be looked at again, by their numbers in the plan or their keys. */
function reviewed(plan: TaskPlan, said: string): string[] {
  return said.split(/[\s,;]+/u).filter(Boolean).map((k) => {
    const x = /^\d{1,6}$/u.test(k) ? plan.items.find((i) => i.n === Number(k)) : undefined;
    return x ? keySaid(x.key) : k;
  });
}

/** The new details left out, by their keys in brackets. */
const leftOut = (opts: Record<string, unknown>): string[] => String(opts.skip ?? "").split(/[\s,;]+/u).filter(Boolean);

/** What the person says (--take, --same, --other, --skip); without --yes it would be lost. */
function choice(opts: Record<string, unknown>): Choice {
  const [take, same, other] = [opts.take, opts.same, opts.other].map((x) => (x === undefined ? undefined : String(x).trim().toLowerCase()));
  if ([take, same, other, opts.skip].some((x) => x !== undefined) && !writes(opts))
    throw new UsageError("--take, --same, --other and --skip say what is to be written: they go with --yes", { hint: "the numbers: the same command without them; then --yes --take <numbers> --plan <hash>" });
  return { ...(take === undefined ? {} : { take: take === "all" || take === "none" ? take : numbers("take", take) }), ...(same === undefined ? {} : { same: numbers("same", same) }), ...(other === undefined ? {} : { other: numbers("other", other) }) };
}

const WHY: Record<HeldWhy, UIKey> = {
  later: "ui.task.accept.auto.why.later", unreviewed: "ui.task.accept.auto.why.unreviewed", mismatch: "ui.task.accept.auto.why.mismatch", moved: "ui.task.accept.auto.why.moved", person: "ui.task.accept.auto.why.person",
};

/** Why what the agent left waits, each reason with how many. */
const heldSaid = (lang: string, held: NonNullable<Accepted["held"]>): string =>
  HELD_WHYS.flatMap((w) => ((n) => (n ? [`${ui(lang, WHY[w])}: ${n}`] : []))(held.filter((x) => x.why === w).length)).join(", ");

/** The agent decides a result at the terminal, where the user chose so; nobody to look at it: said, and the user decides. */
async function decided(ctx: Context, tree: Tree, lang: string, of: Pick<ReviewAsk, "sha" | "plan" | "h" | "r" | "shared">, takeIn: (choose: AcceptOptions["choose"]) => Accepted): Promise<{ said: ReviewSaid; done?: Accepted }> {
  // (a plain look writes nothing: what a writing command asks for first is asked here)
  if (ctx.backupFailed) throw ctx.backupFailed;
  const out = ctx.json ? ctx.io.stderr : ctx.io.stdout;
  let done: Accepted | undefined;
  try {
    const { said } = await decideByAgent(ctx, tree, {
      ...of,
      begin: (x) => out(`${ui(lang, x.total ? "ui.task.accept.auto.begins" : "ui.task.accept.review.nothing", { n: x.total, agent: x.agent })}\n`),
      write: (choose) => {
        const got = takeIn(choose);
        done = got;
        return { written: got.said ?? NOTHING, held: got.held ?? [] };
      },
    });
    return { said, ...(done && said.state === "written" ? { done } : {}) };
  } catch (e) {
    // nobody here can look at it
    const said = proposalsOf(tree, of.sha, of);
    if (said.code !== "review.no-agent") throw e;
    return { said };
  }
}

register({
  path: ["task", "accept"],
  summary: "Take in the result of a task that was handed over, or see what it would bring into this research",
  group: "tasks",
  tree: true,
  writes: true,
  writesWith: ({ opts }) => writes(opts),
  person: "What of somebody else's result holds in this research is the user's own decision: the user looks at it in their terminal",
  description:
    "Reads the ZIP file strom task return made and lays it beside what went with the task and what stands here now:\n" +
    "what is new and comes together, what is filled in where nothing stood, and, each with a number in brackets, what\n" +
    "waits for a decision — a value changed there, one changed on both sides or given by the user here (never rewritten:\n" +
    "a conflict), what is proposed to be taken back, new people who may be here already. Nothing is written without\n" +
    "--yes; with it what comes together is, in one go, and of the numbered what --take names: a changed value, a new task;\n" +
    "what is proposed to be taken back only as a note at its record, nothing is ever deleted. --same says a new person is\n" +
    "the one here: what they came with is added to that one. What --take leaves out only the same file shows again; without\n" +
    "--take it waits, and a later result offers it too. Of the user's own computer changes and tasks come by themselves.\n" +
    "--other says it is somebody else: nothing is asked of the two again. --skip leaves out one new detail — a fact, a\n" +
    "value — by the key in brackets a proposal shows it with; no result offers it again.\n" +
    "--review has an agent read the scans and compare them with the result before the user decides: it only proposes, and\n" +
    "what it proposed is filled in and explained when the same command then asks at a terminal.\n" +
    "Where the user chose that an agent decides these results (at their own terminal: strom config set handover.decide.own,\n" +
    "handover.decide.other; or in the Strom app on this computer), the agent looks at the result first and strom writes\n" +
    "what it was sure of; the rest waits for the user, and strom task undo takes it back as any other.\n" +
    "Of several tasks that went as one file one plan, said task by task, what they share once, and one yes; those that\n" +
    "did not come back stay handed over.",
  args: [{ name: "file.zip", description: "the result, as it was sent back", required: true }],
  options: [
    { name: "plan", type: "string", value: "[<hash>]", bare: "", description: "the plan alone, nothing written; with the hash of one looked at before: says whether it is still the same; with --yes: written only if it is" },
    { name: "yes", type: "boolean", description: "write what needs no decision, and what --take, --same, --other and --skip say (without it: the plan alone; at a terminal it is asked after it, one thing after another)" },
    { name: "take", type: "string", value: "<numbers|all|none>", description: "the numbered ones to be written, by their numbers in the plan: \"1,3\" (with --yes); the rest is refused" },
    { name: "same", type: "string", value: "<numbers>", description: "new people who are the ones here they are shown beside, by their numbers in the plan (with --yes)" },
    { name: "other", type: "string", value: "<numbers>", description: "new people who are somebody else than the ones they are shown beside, by their numbers in the plan (with --yes)" },
    { name: "skip", type: "string", value: "<keys>", description: "single new details not to be written, by their keys in brackets (with --yes)" },
    { name: "review", type: "string", value: "[<items>]", bare: "", description: "an agent looks at the result first and proposes an answer to each change, person, conflict and new detail with a scan (it uses the plan the agent runs on); only some of them again: by their numbers or keys" },
    { name: "review-stop", type: "boolean", description: "stop the look at work on this file (what it proposed by then stays)" },
    { name: "all", type: "boolean", description: "every line of the long lists" },
  ],
  examples: ['strom task accept "result.zip"', 'strom task accept "result.zip" --all', 'strom task accept "result.zip" --yes --take "1,3" --same "4" --plan 8f3a5c01', 'strom task accept "result.zip" --review'],
  async run(ctx, { args, opts }) {
    const tree = ctx.tree();
    const file = openResult(ctx.resolvePath(args[0]!));
    const m = file.manifest;
    const said = choice(opts);
    const lang = wordsFor(ctx, tree).lang ?? "en";
    const sha = sha256(fs.readFileSync(ctx.resolvePath(args[0]!)));
    if (opts["review-stop"]) {
      const r = await stopReview(tree, sha);
      return { text: ui(lang, "ui.task.accept.review.stopped", { done: r.done, total: r.total }), data: r };
    }
    const looks = opts.review !== undefined && !writes(opts);
    if (looks && opts.plan !== undefined) throw new UsageError("--review looks at the result as it is now: it goes without --plan", { hint: "strom task accept <file.zip> --review" });
    const looked = String(opts.plan ?? "").trim().toLowerCase();
    const known = knownTreesIn(ctx.settings.trees()?.value, ctx.settings.config.extraTrees ?? []);
    const other = (hash: string): string => ui(lang, "ui.task.accept.other", { was: looked.slice(0, 20), hash });
    const takeIn = (choose: AcceptOptions["choose"]): Accepted => acceptResult(tree, {
      manifest: m,
      choose,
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
    /** What was written, and of what the agent decided why the rest waits. */
    const wrote = (done: Accepted, by?: ReviewSaid): { text: string; data: unknown } => {
      const { plan, ...rest } = done;
      const of = { seq: plan.result.seq, task: plan.tasks?.map((t) => t.id).join(", ") ?? plan.task, from: plan.from };
      return {
        text: lines(
          by ? ui(lang, "ui.task.accept.auto.done", { skipped: by.written?.skipped ?? 0 }) : undefined,
          done.session ? ui(lang, plan.tasks ? "ui.task.accept.done.many" : "ui.task.accept.done", of) : ui(lang, plan.tasks ? "ui.task.accept.none.many" : "ui.task.accept.none", of),
          done.session ? ui(lang, "ui.task.accept.wrote", { created: done.created.length, facts: done.facts, filled: done.filled, images: done.images, texts: done.texts.length }) : undefined,
          done.changes || done.conflicts.length || done.noted || done.back || done.asked
            ? ui(lang, "ui.task.accept.decided", { changes: done.changes, conflicts: done.conflicts.length, noted: done.noted, back: done.back, asked: done.asked })
            : undefined,
          done.review && done.review.agent + done.review.human ? ui(lang, "ui.task.accept.review.went", done.review) : undefined,
          done.conflicts.length ? ui(lang, "ui.task.accept.conflicts", { list: done.conflicts.join(" ") }) : undefined,
          done.state ? ui(lang, `ui.task.accept.state.${done.state}`, of) : undefined,
          ...(done.tasks ?? []).map((t) => (t.state ? ui(lang, `ui.task.accept.state.${t.state}`, { ...of, task: t.id }) : undefined)),
          done.held?.length ? ui(lang, "ui.task.accept.auto.waits", { n: done.held.length, whys: heldSaid(lang, done.held) }) : done.left ? ui(lang, "ui.task.accept.waits", { n: done.left }) : undefined,
        ),
        data: { ...rest, task: plan.task, result: plan.result.seq, hash: plan.hash, ...(by ? { review: by } : {}) },
      };
    };
    if (!writes(opts)) {
      // whoever works on it, the person's own session too: what it writes meanwhile would be no part of the plan
      const busy = busyWith(tree, handedOver(tree, m, known));
      if (busy) throw heldError(tree, busy, busy.task!, HELD, "task.accept-held");
      const look = (now: Tree): Pick<ReviewAsk, "plan" | "h" | "r"> => {
        const h = handedOver(now, m, known);
        const base = wentOut(now, h, m);
        const r = file.take(h.audience, base.records);
        return { h, r, plan: planResult(now, h, m, r, base) };
      };
      let { h, r, plan } = look(tree);
      // the user chose that the agent decides: it looks, and what it decided is written; where it did not come to the end, the user decides
      const auto = !looks && opts.plan === undefined && !emptyPlan(plan) && !refusesAuto(ctx, tree, sha, { plan, h });
      const by = auto ? await decided(ctx, tree, lang, { sha, plan, h, r, shared: ctx.settings.shared()!.value }, takeIn) : undefined;
      if (by?.done) return wrote(by.done, by.said);
      // (the plan it began with is not what stands here now)
      if (by?.said.code === "result.moved") ({ h, r, plan } = look(Tree.open(tree.root, ctx.env)));
      const review = by?.said ?? (looks
        ? await runReview(ctx, tree, {
            sha, plan, h, r, shared: ctx.settings.shared()!.value, ...(opts.review === "" ? {} : { items: reviewed(plan, String(opts.review)) }),
            begin: (x) => (ctx.json ? ctx.io.stderr : ctx.io.stdout)(`${ui(lang, x.total ? "ui.task.accept.review.begins" : "ui.task.accept.review.nothing", { n: x.total, agent: x.agent })}\n`),
          })
        : proposalsOf(tree, sha, { plan, h, r }));
      const proposed = review.proposals.length || review.state !== "idle" ? ["", ...reviewLines(tree, plan, lang, review, !!opts.all)] : [];
      const data = proposed.length ? { ...plan, review } : plan;
      // at a terminal the same is asked, one after another; a plan asked for (--plan) is only looked at
      if (opts.plan === undefined && ctx.interactive && !emptyPlan(plan)) {
        ctx.io.stdout(`${lines(...planSaid(tree, plan, lang, !!opts.all, true), ...proposed)}\n\n`);
        const yes = await askedOf(ctx, lang, plan, h.audience === "own", (x) => itemSaid(tree, plan, lang, x), { review, fresh: (key) => newSaid(tree, plan, lang, newOnes(plan).get(key)!) });
        if (!yes) return { text: lines(...howSaid(tree, plan, lang)), data: plan };
        const said = (["take", "same", "other", "skip"] as const).flatMap((k) => (yes[k] === undefined ? [] : [`--${k}`, String(yes[k])]));
        return { text: "", data: plan, exitCode: await main(["task", "accept", ctx.resolvePath(args[0]!), "--yes", "--plan", plan.hash, ...said, "--tree", tree.root], ctx.io, ctx.env, ctx.cwd) };
      }
      return { text: lines(looked && looked !== plan.hash ? other(plan.hash) : undefined, ...planSaid(tree, plan, lang, !!opts.all), ...proposed), data };
    }
    refuseDecided(tree, sha);
    const done = takeIn((plan, h, r) => ({ ...said, ...withProposals(plan, proposalsOf(tree, sha, { plan, h, r }), leftOut(opts), (k) => new UsageError(`${k.slice(0, 20)} is no single new detail of this result that can be left out`, { hint: "the keys: the same command without --yes", code: "task.accept-skip", params: { key: k.slice(0, 20) } })) }));
    // another plan than the one looked at: what it is now, to be looked at first
    if (done.changed) {
      const { plan, ...rest } = done;
      return { text: lines(other(plan.hash), ui(lang, "ui.task.accept.refused"), "", ...planSaid(tree, plan, lang, !!opts.all)), data: { ...rest, plan }, exitCode: EXIT.error };
    }
    return wrote(done);
  },
});
