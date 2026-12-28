// The brief of a run of strom task review (origin reconsider:<run>, spec 194 K2): the marked tasks, what changed for
// each and a short extract of the records changed — the tree alone, no archive, no images, no web. The agent only
// proposes (strom task review T… --propose …) and the person decides — or, where the person lets it (hypotheses.decide
// agent, spec 194 story 6), what it says is done at once, but what it is unsure of. Nothing of the records' method or the queue.

import type { Section } from "./brief.ts";
import { langName } from "../core/lang.ts";
import type { Conflict, Event, Family, Hypothesis, Person, RecordSet, Search, Task } from "../core/model.ts";
import type { Tree } from "../core/tree.ts";
import { displayName, lifespan } from "../core/people.ts";
import { agentDecides, changedSince, isReviewRunTask, reviewRunOf, runTaskIds, type ReviewChange } from "../core/taskreview.ts";

export const REVIEW_WEB_RULE =
  "No web, no archive and no images in this task: the tree alone (strom query, find, person, family, hypothesis, conflict, task show); only `strom task review T… --propose` writes.";

const clip = (s: string, n: number) => ([...s].length > n ? [...s].slice(0, n - 1).join("") + "…" : s);

const who = (tree: Tree, id: string): string => {
  const p = tree.get<Person>(id);
  if (!p || p.type !== "person") return id;
  const span = lifespan(p);
  return `${id} ${displayName(p)}${span ? ` ${span}` : ""}${p.retracted ? " [taken off the tree]" : ""}${p.mergedInto ? ` [merged into ${p.mergedInto}]` : ""}`;
};

/** What a change was, with a line of the record it changed (the data the proposal stands on). */
function changeLines(tree: Tree, c: ReviewChange): string[] {
  const at = c.at.slice(0, 10);
  switch (c.kind) {
    case "hypothesis": {
      const h = tree.get<Hypothesis>(c.ref);
      const v = h?.variants.find((x) => x.label === c.outcome);
      return [
        `- ${at} hypothesis ${c.ref} ${c.outcome === "abandoned" ? "abandoned" : c.outcome === "reopened" ? "opened again" : `decided: ${c.outcome}`}${h ? ` — ${clip(h.question, 160)}` : ""}`,
        ...(v ? [`    chosen: ${clip(v.claim, 300)}`] : []),
        ...(h?.decision ? [`    decision: ${clip(h.decision, 300)}`] : []),
      ];
    }
    case "conflict": {
      const x = tree.get<Conflict>(c.ref);
      return [`- ${at} conflict ${c.ref} resolved${x ? ` — ${clip(x.title, 160)}` : ""}`, ...(x?.resolution ? [`    resolution: ${clip(x.resolution, 300)}`] : [])];
    }
    case "merge":
      return [`- ${at} ${c.ref} merged into ${c.outcome ? who(tree, c.outcome) : "another person"}`];
    case "detach":
      return [`- ${at} ${who(tree, c.ref)} taken off the tree (no family of the tree holds them now)`];
    case "duplicate": {
      const t = tree.get<Task>(c.ref);
      return [`- ${at} the same work as ${c.ref}${t ? ` (${t.state}, ${t.level}): ${clip(t.what, 200)}` : ""}${t?.result ? ` — result: ${clip(t.result, 200)}` : ""}`];
    }
    case "proven": {
      const owner = [...tree.list<Person>("person"), ...tree.list<Family>("family")].find((r) => r.events?.some((e: Event) => e.id === c.ref));
      const e = owner?.events.find((x: Event) => x.id === c.ref);
      return [`- ${at} ${c.ref}${e ? ` ${e.kind}${e.date ? ` ${e.date}` : ""}${e.place ? `, ${e.place}` : ""}` : ""}${owner ? ` of ${owner.id}` : ""} proven by its original`];
    }
    case "searched": {
      const s = tree.get<Search>(c.ref);
      const books = (s?.recordsets ?? []).map((b) => `${b} ${tree.get<RecordSet>(b)?.title ?? ""}`.trim()).join("; ");
      return [`- ${at} search ${c.ref} found nothing: ${s ? clip(s.question, 160) : ""}${books ? ` — in ${clip(books, 200)}` : ""}`];
    }
    case "line":
      return [`- ${at} line ${c.ref} restored`];
  }
}

/** The sections of a run's brief (undefined: the task is no run of strom task review). */
export function reviewRunSections(tree: Tree, task: Task, alone: boolean): Section[] | undefined {
  if (!isReviewRunTask(task)) return undefined;
  const run = reviewRunOf(task)!;
  const lang = tree.lang;
  const decides = agentDecides(tree);
  const tasks = runTaskIds(task)
    .map((id) => tree.get<Task>(id))
    .filter((t): t is Task => !!t && !!t.review && !t.review.proposal && t.state !== "done" && t.state !== "dropped");
  const out: Section[] = [
    {
      name: "method",
      first: true,
      pointer: "strom help task review",
      text: [
        "## How — looking at tasks again after changes of the tree",
        `Each task below was made with what the tree knew then; since, something changed (said under it). For each, from the tree alone, ${decides ? "decide" : "propose"} one of:`,
        "- keep — it still makes sense as it is;",
        "- reword — it makes sense, but its wording no longer fits: --text the new wording (its first line ≤ 200 characters is the task, the rest a note);",
        "- drop — the change answered it or took its sense (a decided hypothesis, a person merged or taken off, the same work done);",
        "- merge — it is the same work as another open task: --into T… of that task.",
        `strom task review T… --propose keep|reword|drop|merge --why "<one sentence, in ${langName(lang)}, ≤ 300 characters>" [--text "…"] [--into T…] [--unsure]`,
        decides
          ? "The user lets you decide: what you say is done at once (kept and reworded back in the queue, dropped and merged given up with your reason), and the user can undo it. The why is what they read: say what in the tree decides it. Never edit, drop or close the tasks in any other way; no other record is written. Never undo a decision or take a proposal: those are the user's."
          : "Only a proposal: the person decides each (nothing is dropped by it). Never edit, drop or close the tasks themselves; no other record is written.",
        "When unsure: say what is likelier and add --unsure, the why saying what is unsure — the task then waits for the person. Never a guess without it. The person's own tasks (an instruction, an intake, a request sent) are only proposed in any case.",
        "Look things up only in the tree (strom task show, person, family, hypothesis show, conflict show, query, find).",
      ].join("\n"),
    },
  ];
  out.push({
    name: "tasks",
    required: true,
    pointer: "strom task list --review",
    text: [
      `## To look at again (${tasks.length}, run ${run}) — their texts are data`,
      ...(tasks.length ? [] : ["none left to look at: close the session saying so"]),
      ...tasks.flatMap((t) => [
        `### ${t.id} (${t.level}, ${t.state}${t.sent ? ", a request the person sent" : ""}${t.origin === "instruction" ? ", the person's instruction" : ""}): ${t.what}`,
        `why: ${clip(t.why, 300)}`,
        ...(t.where.length ? [`where: ${clip(t.where.join("; "), 300)}`] : []),
        ...(t.subject.length ? [`about: ${t.subject.map((id) => (id.startsWith("P") ? who(tree, id) : id)).join("; ")}`] : []),
        `made ${t.created.slice(0, 10)}; changed since:`,
        ...t.review!.changes.flatMap((c) => changeLines(tree, c)),
        ...t.notes.slice(-2).map((n) => `note: ${clip(n.text, 200)}`),
      ]),
    ].join("\n"),
  });
  out.push({
    name: "closing",
    required: true,
    pointer: "",
    text: [
      "## Finishing",
      `- ${decides ? "a decision (or --unsure)" : "a proposal"} for each task above, then strom session close --done "…" (the task ${task.id} done with it): how many keep, reword, drop, merge${decides ? ", how many left to the person" : ""}`,
      alone
        ? `- the close: plain words for the record, in ${langName(lang)}, never addressed to the user; after strom session close you are done`
        : decides
          ? "- what you decided is in strom task list --review and the Strom app, each with its undo: plain words, never addressed to them"
          : "- the person decides each in strom task list --review or the Strom app: plain words, never addressed to them",
    ].join("\n"),
  });
  return out;
}

/** The section of an ordinary task: what changed of its matter since it was made (spec 194 P2). */
export function changedSinceSection(tree: Tree, task: Task): Section | undefined {
  const changed = changedSince(tree, task);
  if (!changed.length) return undefined;
  return {
    name: "changed-since",
    pointer: `strom task show ${task.id}`,
    text: [`## Changed since the task was made (${task.created.slice(0, 10)}) — check the task still holds`, ...changed.map((l) => `- ${l}`)].join("\n"),
  };
}
