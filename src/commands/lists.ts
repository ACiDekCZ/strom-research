// strom list — the Strom app's lists of people, worked by an agent or the person (spec 190 U1, core/applists.ts): which
// there are, who is on one and why, a new fixed list, people put on and taken off, a person's note — and the task "a
// list after the person's request" (strom list task; the Strom app's POST /lists/task). The lists go back to the app
// with its next tree.ged.

import { register } from "../cli/registry.ts";
import type { Context } from "../cli/context.ts";
import { lines, moreLine, paginate, table } from "../cli/format.ts";
import { UsageError } from "../core/errors.ts";
import type { Person } from "../core/model.ts";
import { listOpt } from "../core/records.ts";
import { isAgent } from "../core/which.ts";
import { displayName, lifespan } from "../core/people.ts";
import { addToList, alertArg, askList, createList, findList, LIST_NOTE_MAX, LIST_REQUEST_MAX, listName, listViews, noteOnList, refuseAgentRequest, removeFromList, type ListView } from "../core/applists.ts";
import type { Tree } from "../core/tree.ts";

const who = (tree: Tree, id: string): string => {
  const p = tree.get<Person>(id);
  if (!p || p.type !== "person") return id;
  const span = lifespan(p);
  return `${displayName(p)}${span ? ` ${span}` : ""}`;
};

const short = (s: string, n: number) => ([...s].length > n ? `${[...s].slice(0, n - 1).join("")}…` : s);

function listRow(v: ListView) {
  return {
    id: v.id,
    name: listName(v),
    kind: v.kind,
    count: v.persons.length,
    proposed: v.proposed.size,
    removed: v.removed.length,
    ...(v.request ? { request: v.request.text, ...(v.request.task ? { task: v.request.task } : {}) } : {}),
    byAgent: v.byAgent,
    alert: v.alert,
    updated: v.upd,
  };
}

register(
  {
    path: ["list", "ls"],
    summary: "The Strom app's lists of people: which there are, how many on each, the person's request, rows an agent proposed",
    group: "people",
    tree: true,
    description:
      "A list of the Strom app (its Lists): fixed — people put on it one by one — or automatic (its rule chooses them: only\n" +
      "read here). A list's request is the person's words of which people belong on it (strom list task); proposed rows\n" +
      "are those an agent put on it that the person has not confirmed yet.",
    examples: ["strom list ls", "strom list ls --json"],
    run(ctx: Context) {
      const tree = ctx.tree();
      const all = listViews(tree);
      return {
        text: all.length
          ? table(
              all.map((v) => [v.id, short(listName(v), 40), v.kind, `${v.persons.length} people`, v.proposed.size ? `${v.proposed.size} proposed` : "", v.request ? `request: ${short(v.request.text.replace(/\s+/gu, " "), 50)}` : ""]),
            )
          : 'no list in this research (the Strom app\'s lists come with its tree; a new one: strom list create "<name>")',
        data: { lists: all.map(listRow) },
      };
    },
  },
  {
    path: ["list", "show"],
    summary: "One list: who is on it and why (the note, proposed or the person's), who was taken off by hand, its request",
    group: "people",
    tree: true,
    args: [{ name: "list", required: true, description: "the list: its id (strom list ls) or its whole name" }],
    examples: ['strom list show "Soldiers of the war"', 'strom list show "Soldiers of the war" --json'],
    run(ctx: Context, { args }) {
      const tree = ctx.tree();
      const { view: v } = findList(tree, args[0]!);
      const page = paginate(v.persons, ctx.limit, ctx.page);
      const row = (p: string) => [p, short(who(tree, p), 50), v.proposed.has(p) ? "proposed" : "", v.notes.get(p) ?? ""];
      return {
        text: lines(
          `${v.id} "${listName(v)}" — ${v.kind === "auto" ? "automatic (its rule chooses the people: only read)" : "fixed"}, ${v.persons.length} people${v.proposed.size ? `, ${v.proposed.size} proposed by an agent` : ""}`,
          v.request ? `request (${v.request.at.slice(0, 10)}${v.request.task ? `, task ${v.request.task}` : ""}):` : undefined,
          ...(v.request ? v.request.text.split("\n").map((l) => `> ${l}`) : []),
          v.persons.length ? table(page.items.map(row)) : "nobody on it yet",
          moreLine(page, `strom list show ${v.id}`),
          v.removed.length ? `taken off by the person — never put back: ${v.removed.map((p) => `${p} ${short(who(tree, p), 40)}`).join(" · ")}` : undefined,
        ),
        data: {
          list: listRow(v),
          ...(v.request ? { request: v.request } : {}),
          persons: page.items.map((p) => ({ id: p, name: who(tree, p), ...(v.notes.has(p) ? { note: v.notes.get(p) } : {}), ...(v.proposed.has(p) ? { proposed: v.proposed.get(p) } : {}) })),
          removed: v.removed.map((p) => ({ id: p, name: who(tree, p) })),
          page: { page: page.page, pages: page.pages, total: page.total },
        },
      };
    },
  },
  {
    path: ["list", "create"],
    summary: "A new fixed list of people (empty); an agent's is marked as the agent's in the Strom app",
    group: "people",
    tree: true,
    writes: true,
    args: [{ name: "name", required: true, description: "the list's name (unique in the research, any case and accent)", max: 120 }],
    options: [{ name: "request", type: "string", value: "<words>", description: "the person's words of which people belong on it, kept on the list (never an agent's)", max: LIST_REQUEST_MAX }],
    examples: ['strom list create "Millers of the parish"'],
    run(ctx: Context, { args, opts }) {
      const tree = ctx.tree();
      if (typeof opts.request === "string") refuseAgentRequest(tree, isAgent(ctx.env));
      const { view } = createList(tree, args[0]!, typeof opts.request === "string" ? { request: opts.request } : {});
      return { text: `${view.id} "${view.name}" made (fixed, empty) — people on it: strom list add ${view.id} P… --why "…"`, data: { list: listRow(view) } };
    },
  },
  {
    path: ["list", "add"],
    summary: "Put people on a fixed list, with why they belong on it and the source (an agent's rows: proposed to the person)",
    group: "people",
    tree: true,
    writes: true,
    description:
      "An agent gives --why (what the source says of them, in the research's language) and the source it rests on\n" +
      "(--source S…): the note the Strom app shows beside the person (at most " + LIST_NOTE_MAX + " characters, the sources' titles\n" +
      "included). Its rows stay proposed until the person confirms them. Someone already on the list: left as they are.\n" +
      "Someone the person took off the list is never put back by an agent (list.removed). Many at once: strom batch --file.",
    args: [
      { name: "list", required: true, description: "the list: its id or its whole name" },
      { name: "person", required: true, variadic: true, description: "the people (P…)" },
    ],
    options: [
      { name: "why", type: "string", value: "<text>", description: "why they belong on it (an agent: required)", max: LIST_NOTE_MAX },
      { name: "source", type: "string", multiple: true, value: "<S…>", description: "the source it rests on (repeatable, or comma separated)" },
    ],
    examples: ['strom list add "Soldiers of the war" P0002 --why "served 1914-1918" --source S0001'],
    sheet: "one --why per call: several people share it — else one line each in strom batch --file",
    run(ctx: Context, { args, opts }) {
      const tree = ctx.tree();
      const [list, ...people] = args;
      const r = addToList(tree, list!, people, { ...(typeof opts.why === "string" ? { why: opts.why } : {}), sources: listOpt(opts.source) });
      return {
        text: lines(r.added.length ? `${r.list}: ${r.added.join(" ")} put on it` : `${r.list}: nothing new`, r.already.length ? `already on it: ${r.already.join(" ")}` : undefined),
        data: r,
      };
    },
  },
  {
    path: ["list", "remove"],
    summary: "Take people off a fixed list (an agent: only its own proposed rows; the person's are remembered as taken off)",
    group: "people",
    tree: true,
    writes: true,
    args: [
      { name: "list", required: true, description: "the list: its id or its whole name" },
      { name: "person", required: true, variadic: true, description: "the people (P…)" },
    ],
    examples: ['strom list remove "Soldiers of the war" P0002'],
    run(ctx: Context, { args }) {
      const tree = ctx.tree();
      const [list, ...people] = args;
      const r = removeFromList(tree, list!, people);
      return { text: lines(r.removed.length ? `${r.list}: ${r.removed.join(" ")} taken off` : `${r.list}: nothing taken off`, r.absent.length ? `not on it: ${r.absent.join(" ")}` : undefined), data: r };
    },
  },
  {
    path: ["list", "note"],
    summary: "A person's note on a list: why they are on it, with the source (\"\" takes it off); an agent never rewrites the person's",
    group: "people",
    tree: true,
    writes: true,
    args: [
      { name: "list", required: true, description: "the list: its id or its whole name" },
      { name: "person", required: true, description: "the person (P…), on the list" },
      { name: "text", required: true, description: `the note (at most ${LIST_NOTE_MAX} characters with the sources' titles; "" takes it off)` },
    ],
    options: [{ name: "source", type: "string", multiple: true, value: "<S…>", description: "the source it rests on: its title follows the note" }],
    examples: ['strom list note "Soldiers of the war" P0002 "served 1914-1918, wounded" --source S0001'],
    run(ctx: Context, { args, opts }) {
      const tree = ctx.tree();
      const r = noteOnList(tree, args[0]!, args[1]!, args[2] ?? "", listOpt(opts.source));
      return { text: r.note ? `${r.list} ${r.person}: ${r.note}` : `${r.list} ${r.person}: the note taken off`, data: r };
    },
  },
  {
    path: ["list", "task"],
    summary: "The person's request of a list as a task first in the queue: an agent puts on it each person of the tree the words fit",
    group: "people",
    tree: true,
    writes: true,
    description:
      "The person's words of which people belong on the list are kept on it; the task's agent puts on it only people not\n" +
      "on it yet, each with why and the source, and never anyone the person took off. Asked again (the Strom app's \"Fill in by\n" +
      "the request\"): the same task while it is open, else a new one — the list filled in again. Never by an agent, in its\n" +
      "session nor its shell (the request is the person's), nor in an archive.",
    args: [{ name: "list", description: "an existing fixed list: its id or its whole name (else --new)" }],
    options: [
      { name: "new", type: "string", value: "<name>", description: "a new list of this name" },
      { name: "request", type: "string", value: "<words>", description: "which people belong on it (a new list: required; else its kept request)", max: LIST_REQUEST_MAX },
      { name: "alert-json", type: "string", value: "<json>", description: "a new list's highlight as the Strom app keeps it (only kept)", hidden: true },
    ],
    examples: ['strom list task --new "Soldiers of the first war" --request "the men who served in the war of 1914-1918, by any source"', 'strom list task "Soldiers of the war"'],
    run(ctx: Context, { args, opts }) {
      const tree = ctx.tree();
      if (args[0] !== undefined && opts.new !== undefined) throw new UsageError("a list or --new, not both", { code: "list.body", hint: "strom help list task" });
      // the person's own (their terminal, the Strom app's bridge — never with an agent's marks): an agent's shell too is
      // refused, whatever it sets (STROM_FOR_APP)
      refuseAgentRequest(tree, isAgent(ctx.env));
      let alert: Record<string, unknown> | undefined;
      if (typeof opts["alert-json"] === "string") {
        if (opts["alert-json"].length > 16 * 1024) throw new UsageError("--alert-json: at most 16 KiB", { code: "list.body" });
        let a: unknown;
        try {
          a = JSON.parse(opts["alert-json"]) as unknown;
        } catch {
          throw new UsageError("--alert-json: the highlight as a JSON object", { code: "list.body" });
        }
        alert = alertArg(a);
      }
      const r = askList(tree, {
        ...(args[0] !== undefined ? { list: args[0] } : {}),
        ...(typeof opts.new === "string" ? { name: opts.new } : {}),
        ...(typeof opts.request === "string" ? { request: opts.request } : {}),
        ...(alert ? { alert } : {}),
      });
      return {
        text: `${r.task.id} ${r.again ? "(open already: its request set)" : "first in the queue"} — the list ${r.list}${r.made ? " made" : ""}`,
        data: { list: r.list, task: r.task.id, again: r.again, made: r.made },
      };
    },
  },
);
