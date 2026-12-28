// strom task hand: a task handed over to another person or to a computer of the person's own (spec 201 U2b), and taken
// back. Without --yes a preview: what would go, what stays here, where a living person may still be named — it writes
// nothing and holds nobody up. With --yes the file and the state, both or neither (core/taskpack.ts).

import fs from "node:fs";
import path from "node:path";
import { register } from "../cli/registry.ts";
import type { Context } from "../cli/context.ts";
import { autoCommit } from "../cli/commit.ts";
import { lines, pasteArg } from "../cli/format.ts";
import { ui, type UIKey } from "../cli/ui.ts";
import { StromError, UsageError } from "../core/errors.ts";
import { fromNameOf, handFile, handReadme } from "../core/handfile.ts";
import { cutHandable, lineTasks, type HandRefused } from "../core/handmany.ts";
import { handedWith, handName, isHanded, takeTasksBack } from "../core/handover.ts";
import type { AnyRecord, Person, Task } from "../core/model.ts";
import { displayName } from "../core/people.ts";
import { listOpt, normId, requireRecord } from "../core/records.ts";
import type { LeftFile } from "../core/taskcut.ts";
import { fileThere, heaviest, overError, packTask, textsToRead, writeTaskPack, type TaskPack } from "../core/taskpack.ts";
import type { Place } from "../core/tasktexts.ts";
import { mb } from "../core/tidy.ts";
import type { Tree } from "../core/tree.ts";
import { wordsFor } from "./people.ts";
import { resolveResearch } from "./research.ts";

type Words = ReturnType<typeof wordsFor>;

/** Images worth leaving here are named from this size of the file on. */
const HEAVY = 20 * 1024 * 1024;
/** IDs a line of what stays names, places a surname is shown at, living names shown. */
const NAMED = 6;
const PLACES = 3;
const SHOWN = 30;

/** The same command again, with what was given: what the preview offers to write. */
function again(p: TaskPack, o: { to: string; own: boolean; with: string[]; without: string[]; from?: string; out?: string }): string {
  return [
    `strom task hand ${p.cut.tasks.map((t) => t.id).join(" ")} ${o.own ? "--own" : "--to"} ${pasteArg(o.to, "<name>")}`,
    ...o.with.map((id) => `--with ${id}`), ...o.without.map((id) => `--without ${id}`),
    o.from === undefined ? "" : o.from ? `--from-name ${pasteArg(o.from, "<name>")}` : '--from-name ""',
    o.out ? `--out ${pasteArg(o.out, "<file.zip>")}` : "", p.cut.about.length ? "--about-living" : "", "--yes",
  ].filter(Boolean).join(" ");
}

const some = (ids: readonly string[]): string => `${ids.slice(0, NAMED).join(", ")}${ids.length > NAMED ? ` +${ids.length - NAMED}` : ""}`;

/** Why a task of several stays here, in the person's words. */
const refusedLines = (w: Words, refused: readonly HandRefused[]): string[] =>
  refused.length ? [w.say("ui.task.hand.refused", `⚠ stay here, they cannot be handed over: ${refused.length}`, { n: refused.length }), ...refused.map(({ error: e }) => `  ${e.code ? w.say(`ui.error.${e.textCode ?? e.code}` as UIKey, e.message, e.params) : e.message}`)] : [];

function previewLines(tree: Tree, p: TaskPack, w: Words, command: string, from: string, refused: readonly HandRefused[]): (string | undefined)[] {
  const { cut } = p;
  const size = (n: number) => mb(n, w.lang ?? "en");
  const count = (type: AnyRecord["type"]) => cut.records.filter((r) => r.type === type).length;
  const why = (x: LeftFile["why"]) => cut.left.filter((l) => l.why === x);
  const stays = (x: LeftFile["why"], key: UIKey, english: string) => {
    const l = why(x);
    const hosts = [...new Set(l.map((f) => f.host).filter(Boolean))].join(", ");
    return l.length ? `    ${w.say(key, `${english}${hosts ? ` (${hosts})` : ""}: ${l.length}`, { n: l.length, hosts })} (${some(l.map((f) => f.id))})` : undefined;
  };
  const place = (x: Place) => `    ${x.id} ${x.path}: ${x.words}`;
  const heavy = p.bytes > HEAVY ? heaviest(p, 3) : [];
  const byName = cut.named.length + cut.stubs.length;
  const named = (ids: readonly string[]) => ids.map((id) => tree.get<Person>(id)).filter((x): x is Person => !!x).map((x) => `${displayName(x)} [${x.id}]`).join(", ");
  const names = named(cut.about);
  const many = cut.tasks.length > 1;
  const { names: near, surnames, phones } = p.names;
  const other = p.audience === "other";
  const read = textsToRead(p).length + p.notes.length;
  return [
    many
      ? w.say(other ? "ui.task.hand.head.many" : "ui.task.hand.head.many.own", `${cut.tasks.length} tasks in one file — ${other ? "for another person (the living protected)" : "for a computer of the person's own (nothing left out of the records, the living too)"}`, { n: cut.tasks.length })
      : other
      ? w.say("ui.task.hand.head", `${cut.task.id} ${cut.task.what} — for another person (the living protected)`, { task: cut.task.id, title: cut.task.what })
      : w.say("ui.task.hand.head.own", `${cut.task.id} ${cut.task.what} — for a computer of the person's own (nothing left out of the records, the living too)`, { task: cut.task.id, title: cut.task.what }),
    ...(many ? cut.tasks.map((t) => `  ${t.id} ${t.what}`) : []),
    ...refusedLines(w, refused),
    `  ${w.say(other ? "ui.task.hand.people" : "ui.task.hand.people.own", `people: ${cut.whole.length} in full, ${byName} by name only${other ? `, ${cut.hidden.length} living without name or data` : ""}`, { whole: cut.whole.length, named: byName, living: cut.hidden.length })}`,
    `  ${w.say("ui.task.hand.records", `sources ${count("source")}, searches ${count("search")}, books ${count("recordset")}, places ${count("place")}`, { sources: count("source"), searches: count("search"), books: count("recordset"), places: count("place") })}`,
    `  ${w.say("ui.task.hand.files", `images and files: ${cut.files.length}; the package about ${size(p.bytes)}`, { n: cut.files.length, size: size(p.bytes) })}`,
    `  ${from ? w.say("ui.task.hand.from", `the file says it is from: ${from} — another name or none: --from-name <name>`, { name: from }) : w.say("ui.task.hand.from.none", "the file does not say whom it is from")}`,
    heavy.length ? `  ${w.say("ui.task.hand.heavy", `the heaviest: ${heavy.map((f) => `${f.id} ${size(f.bytes)}`).join(", ")} — to leave one here: --without ${heavy[0]!.id}`, { list: heavy.map((f) => `${f.id} ${size(f.bytes)}`).join(", "), id: heavy[0]!.id })}` : undefined,
    cut.left.length ? `  ${w.say("ui.task.hand.left", `stay here: ${cut.left.length} (${size(cut.left.reduce((n, f) => n + f.bytes, 0))}); to add one: --with ${cut.left[0]!.id}`, { n: cut.left.length, size: size(cut.left.reduce((n, f) => n + f.bytes, 0)), id: cut.left[0]!.id })}` : undefined,
    stays("family", "ui.task.hand.left.family", "photos and files of the family"),
    stays("living", "ui.task.hand.left.living", "of sources that tell of somebody living"),
    stays("archive", "ui.task.hand.left.archive", "the archive's terms do not let them be passed on unasked"),
    stays("without", "ui.task.hand.left.without", "left here by --without"),
    cut.missing.length ? `  ${w.say("ui.task.hand.missing", `⚠ not on this computer, so not in the package: ${cut.missing.length}`, { n: cut.missing.length })} (${some(cut.missing)})` : undefined,
    ...(many ? [...cut.aboutOf].map(([task, ids]) => w.say("ui.task.hand.about.many", `⚠ ${task} is about somebody living: ${named(ids)} — their name and data stay here; it goes only with --about-living`, { task, names: named(ids) })) : []),
    names && !many ? w.say("ui.task.hand.about", `⚠ the task is about somebody living: ${names} — their name and data stay here; it goes only with --about-living`, { names }) : undefined,
    near.length ? w.say("ui.task.hand.near", `⚠ a living person may still be named (${near.length}):`, { n: near.length }) : undefined,
    ...near.slice(0, SHOWN).map((x) => `${place(x)} — ${some(x.of)}`),
    near.length > SHOWN ? `    +${near.length - SHOWN}` : undefined,
    surnames.length ? w.say("ui.task.hand.surnames", `surnames of the living in the texts:`) : undefined,
    ...surnames.flatMap((s) => [
      `  ${s.surname} (${s.at.length})${s.dead ? ` — ${w.say("ui.task.hand.surname.dead", "somebody dead bore it too")}` : ""}`,
      ...s.at.slice(0, PLACES).map(place),
      s.at.length > PLACES ? `    +${s.at.length - PLACES}` : undefined,
    ]),
    phones.length ? w.say("ui.task.hand.phones", `what may be a telephone number (${phones.length}):`, { n: phones.length }) : undefined,
    ...phones.slice(0, SHOWN).map(place),
    phones.length > SHOWN ? `    +${phones.length - SHOWN}` : undefined,
    other
      ? w.say("ui.task.hand.texts", `texts that go out: ${read} — --texts prints each; a living person who is not in the tree, or described without a name, only reading them tells`, { n: read })
      : w.say("ui.task.hand.texts.own", `texts that go out: ${read} — --texts prints each`, { n: read }),
    p.over ? undefined : w.say("ui.task.hand.write", `nothing is written yet; to hand it over: ${command}`, { command }),
  ];
}

const refusedData = (refused: readonly HandRefused[]) => (refused.length ? { refused: refused.map((r) => ({ task: r.task, code: r.error.textCode ?? r.error.code, message: r.error.message })) } : {});

/** What a program reads of the preview: numbers and places, no path of this computer. */
function previewData(p: TaskPack, command: string, texts: boolean, from: string, refused: readonly HandRefused[]) {
  const { cut } = p;
  return {
    preview: {
      task: cut.task.id, for: p.audience === "own" ? "own" : "person", whatOut: cut.task.what, fromName: from,
      ...(cut.tasks.length > 1 ? { tasks: cut.tasks.map((t) => ({ id: t.id, whatOut: t.what, ...(cut.aboutOf.has(t.id) ? { about: cut.aboutOf.get(t.id) } : {}) })) } : {}),
      ...refusedData(refused),
      people: { whole: cut.whole, named: cut.named, stubs: cut.stubs, living: cut.hidden },
      records: cut.records.length,
      files: cut.files.map((f) => ({ id: f.id, bytes: f.bytes, of: f.of })),
      left: cut.left, missing: cut.missing, about: cut.about, bytes: p.bytes,
      leftovers: p.names,
      ...(p.over ? { over: p.over } : {}),
      texts: textsToRead(p).length + p.notes.length,
      ...(texts ? { out: [...textsToRead(p).map(({ id, path: at, text }) => ({ id, path: at, text })), ...p.notes.map((n) => ({ id: n.name, path: "", text: n.text }))] } : {}),
      command,
    },
  };
}

/** The tasks named: by their numbers, or all of a line's (G…); `handed`: those of it that are handed over. */
function tasksNamed(tree: Tree, given: readonly string[], handed: boolean): string[] {
  return [...new Set(given.flatMap((x) => {
    if (!/^g\d+$/iu.test(x.trim())) return [normId(x, "task")];
    const line = resolveResearch(tree, x.trim()).id;
    const ids = lineTasks(tree, line);
    return handed ? ids.filter((id) => isHanded(tree.get<Task>(id)!)) : ids;
  }))];
}

register({
  path: ["task", "hand"],
  summary: "Hand tasks over to another person or computer as one file, or take them back",
  group: "tasks",
  tree: true,
  writes: true,
  // the preview reads only
  writesWith: ({ opts }) => !!opts.yes || !!opts.back,
  person: "Handing a task over and taking it back is the user's own decision, never an agent's",
  description:
    "One ZIP file with what the work on the task needs: whom it is about and their near kin, the sources, books and places,\n" +
    "the searches made, the images. Without --yes a preview: what would go, what stays here, where somebody living may\n" +
    "still be named; nothing is written. With --yes the file is written and the task waits for its result: nobody here\n" +
    "takes it up until it is taken back (--back). For another person the living are left without name and data, and the\n" +
    "family's photos and images an archive does not let be passed on stay here unless added; for a computer of one's own\n" +
    "(--own) everything goes as it is. Never in it: logins, settings, seal keys, the rest of the research.\n" +
    "Several tasks, or a line's number (G…: every task of it still ahead), go as one file, at most 200, what they share\n" +
    "once in it. One that cannot go says why and the others go. --back takes back those named, with --all every one of\n" +
    "the same file.",
  args: [{ name: "task", description: "task ID, or several, or a line of the research (G…)", required: true, variadic: true }],
  options: [
    { name: "to", type: "string", value: "<name>", description: "another person: to whom it is handed over" },
    { name: "own", type: "string", value: "<name>", description: "a computer of one's own: its name" },
    { name: "with", type: "string", multiple: true, value: "<M…|I…>", description: "add an image or a file the preview says stays here (repeatable)" },
    { name: "without", type: "string", multiple: true, value: "<M…|I…>", description: "leave an image or a file here (repeatable)" },
    { name: "about-living", type: "boolean", description: "hand over a task about somebody living too: their name and data stay here" },
    { name: "from-name", type: "string", value: "<name>", description: "whom the file says it is from (default: the research's name; \"\": nobody)" },
    { name: "texts", type: "boolean", description: "the preview with every text that goes out" },
    { name: "out", type: "string", value: "<file.zip>", description: "where to write it (default: the desktop, named after the task and the day)" },
    { name: "yes", type: "boolean", description: "write the file and hand the task over (without it: the preview)" },
    { name: "back", type: "boolean", description: "take the task back: as it was before it was handed over" },
    { name: "all", type: "boolean", description: "with --back: every task of the same file" },
  ],
  examples: ['strom task hand T0002 --to "Maria"', 'strom task hand T0002 --own "notebook" --yes', 'strom task hand T0002 --to "Maria" --from-name "Jan" --yes', 'strom task hand T0002 T0005 --to "Maria"', 'strom task hand G0001 --own "notebook"', "strom task hand T0002 --back", "strom task hand T0002 --back --all"],
  run(ctx, { args, opts }) {
    const tree = ctx.tree();
    const w = wordsFor(ctx, tree);
    if (opts.all && !opts.back) throw new UsageError("--all belongs to --back: every task of the same file", { hint: `strom task hand ${args[0]!} --back --all` });
    const ids = tasksNamed(tree, args, !!opts.back);
    if (opts.back) return goBack(tree, w, ids, args[0]!, !!opts.all);
    const id = ids[0] ?? args[0]!;
    if ((opts.to === undefined) === (opts.own === undefined))
      throw new UsageError("to whom: another person (--to <name>) or a computer of one's own (--own <name>)", { hint: `strom task hand ${id} --to <name>`, code: "task.hand-whom", params: { task: id } });
    const own = opts.own !== undefined;
    const to = handName(String(own ? opts.own : opts.to));
    for (const x of ids) requireRecord<Task>(tree, x, "task");
    const files = (o: unknown) => [...new Set(listOpt(o as string[] | undefined).flatMap((x) => x.split(/[\s,]+/u)).filter(Boolean).map((x) => x.toUpperCase().replace(/^([A-Z])(\d{1,3})$/u, (_, a: string, n: string) => a + n.padStart(4, "0"))))];
    const [plus, minus] = [files(opts.with), files(opts.without)];
    const how = { audience: own ? "own" as const : "other" as const, with: plus, without: minus, shared: ctx.settings.shared()!.value };
    const { cut, refused } = cutHandable(tree, ctx.env, ids, how);
    const p = packTask(tree, ids, { ...how, cut });
    const t = p.cut.task;
    const many = p.cut.tasks.length > 1;
    const going = p.cut.tasks.map((x) => x.id).join(", ");
    const given = opts["from-name"] === undefined ? undefined : String(opts["from-name"]);
    const from = fromNameOf(tree, given);
    const named = opts.out === undefined ? undefined : String(opts.out);
    const command = again(p, { to, own, with: plus, without: minus, ...(given === undefined ? {} : { from }), ...(named ? { out: named } : {}) });
    if (!opts.yes || ctx.dryRun) {
      const texts = opts.texts ? [...textsToRead(p).map((x) => `${x.id} ${x.path}\n${x.text.replace(/^/gmu, "  ")}`), ...p.notes.map((n) => `${n.name}\n${n.text.trimEnd().replace(/^/gmu, "  ")}`)] : [];
      // what cannot be written is said now, not after everything was read through
      const over = p.over ? overError(p) : undefined;
      const said = over
        ? `⚠ ${w.say(`ui.error.${over.textCode ?? over.code}` as UIKey, over.message, over.params)}${over.hint ? `\n→ ${w.say(`ui.error.${over.hintCode ?? over.code}.hint` as UIKey, over.hint, over.params)}` : ""}`
        : undefined;
      return { text: lines(...texts, texts.length ? "" : undefined, ...previewLines(tree, p, w, command, from, refused), said), data: previewData(p, command, !!opts.texts, from, refused) };
    }
    if (many && p.cut.about.length && !opts["about-living"]) {
      const list = [...p.cut.aboutOf].map(([task, who]) => `${task} (${who.join(", ")})`).join(", ");
      throw new UsageError(`about somebody living: ${list}`, {
        hint: `their name and data stay here, what is asked of them may still tell who they are; handed over all the same: ${command}`,
        code: "task.hand-living", textCode: "task.hand-living.many", hintCode: "task.hand-living.many",
        params: { task: t.id, tasks: list, command }, details: { tasks: [...p.cut.aboutOf.keys()] },
      });
    }
    if (p.cut.about.length && !opts["about-living"])
      throw new UsageError(`${t.id} is about somebody living (${p.cut.about.join(", ")})`, {
        hint: `their name and data stay here, what is asked of them may still tell who they are; handed over all the same: ${command}`,
        code: "task.hand-living",
        params: { task: t.id, command },
      });
    let out = named ? ctx.resolvePath(named) : handFile(ctx.env, p);
    if (!out.toLowerCase().endsWith(".zip")) out += ".zip";
    if (fs.existsSync(out)) throw fileThere(ctx.display(out));
    fs.mkdirSync(path.dirname(out), { recursive: true });
    const done = writeTaskPack(tree, p, out, {
      to,
      from,
      readme: handReadme(tree, p, out),
      commit: () => {
        const blocked = autoCommit(ctx, { path: ["task", "hand"] } as Parameters<typeof autoCommit>[1]);
        if (blocked) throw new StromError(blocked.message, { code: "task.hand-commit", params: { task: t.id }, hint: "strom check", details: { problems: blocked.problems } });
      },
    });
    const file = ctx.display(done.file);
    const back = `strom task hand ${t.id} --back${many ? " --all" : ""}`;
    return {
      text: lines(
        many ? w.say("ui.task.hand.done.many", `${file} (${mb(done.bytes)}) — handed to ${to} (${p.cut.tasks.length}): ${going}; nobody here takes them up`, { file, size: mb(done.bytes, w.lang ?? "en"), n: p.cut.tasks.length, tasks: going, to }) : w.say("ui.task.hand.done", `${file} (${mb(done.bytes)}) — ${t.id} handed to ${to}; nobody here takes it up`, { file, size: mb(done.bytes, w.lang ?? "en"), task: t.id, to }),
        ...refusedLines(w, refused),
        many ? w.say("ui.task.hand.next.many", `the one who gets it: strom unpack <file.zip> · the tasks back at any time, all: ${back} · only some: strom task hand ${t.id} --back`, { command: back, task: t.id }) : w.say("ui.task.hand.next", `the one who gets it: strom unpack <file.zip> · the task back at any time: ${back}`, { command: back }),
        own ? w.say("ui.task.hand.pace", "both computers ask the archives at once: from one network they share one address — better no more than one at a time") : undefined,
      ),
      data: { file: done.file, bytes: done.bytes, task: done.task, ...(many ? { tasks: p.cut.tasks.map((x) => x.id) } : {}), ...refusedData(refused), handover: done.manifest.handover.id },
    };
  },
});

/** Tasks taken back: those named, `all`: every one of their files; those of the same file that stay handed over said. */
function goBack(tree: Tree, w: Words, given: readonly string[], first: string, all: boolean): { text: string; data: Record<string, unknown> } {
  if (!given.length) throw new UsageError(`no task of ${first} is handed over`, { hint: "strom task list --handed", code: "task.not-handed", params: { task: first } });
  const file = given.map((id) => ((t) => (isHanded(t) ? handedWith(tree, t).map((x) => x.id) : [t.id]))(requireRecord<Task>(tree, id, "task")));
  const ids = all ? [...new Set(file.flat())] : [...given];
  const rest = [...new Set(file.flat())].filter((id) => !ids.includes(id));
  const done = takeTasksBack(tree, ids);
  const list = (x: readonly string[]) => x.join(", ");
  const command = `strom task hand ${rest[0]} --back --all`;
  return {
    text: lines(
      done.length > 1
        ? w.say("ui.task.hand.back.many", `back (${done.length}): ${done.map((t) => `${t.id} ${t.state}`).join(", ")}`, { n: done.length, tasks: list(done.map((t) => t.id)) })
        : w.say("ui.task.hand.back", `${done[0]!.id} is back: ${done[0]!.state}${done[0]!.waitingOn ? ` (${done[0]!.waitingOn})` : ""}`, { task: done[0]!.id }),
      rest.length ? w.say("ui.task.hand.back.rest", `of the same file stay handed over (${rest.length}): ${list(rest)} — all of them back: ${command}`, { n: rest.length, tasks: list(rest), command }) : undefined,
    ),
    data: { task: done[0], ...(done.length > 1 ? { tasks: done } : {}), ...(rest.length ? { handed: rest } : {}) },
  };
}
