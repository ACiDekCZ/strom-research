// strom task hand: a task handed over to another person or to a computer of the person's own (spec 201 U2b), and taken
// back. Without --yes a preview: what would go, what stays here, where a living person may still be named — it writes
// nothing and holds nobody up. With --yes the file and the state, both or neither (core/taskpack.ts).

import fs from "node:fs";
import path from "node:path";
import { register } from "../cli/registry.ts";
import type { Context } from "../cli/context.ts";
import { autoCommit } from "../cli/commit.ts";
import { lines, pasteArg, truncate } from "../cli/format.ts";
import { ui, type UIKey } from "../cli/ui.ts";
import { StromError, UsageError } from "../core/errors.ts";
import { assertHandable, assertHandsOver, dayOf, handName, takeBack } from "../core/handover.ts";
import type { AnyRecord, Person, Task } from "../core/model.ts";
import { INSTALL_UNIX, INSTALL_WINDOWS } from "../core/pack.ts";
import { desktopDir, userHome } from "../core/paths.ts";
import { displayName } from "../core/people.ts";
import { listOpt, normId, requireRecord } from "../core/records.ts";
import { assertNotHeld } from "../core/session.ts";
import type { LeftFile } from "../core/taskcut.ts";
import { fileThere, heaviest, overError, packTask, textsToRead, writeTaskPack, type TaskPack } from "../core/taskpack.ts";
import type { Place } from "../core/tasktexts.ts";
import { safeFolderName } from "../core/text.ts";
import { mb } from "../core/tidy.ts";
import type { Tree } from "../core/tree.ts";
import { wordsFor } from "./people.ts";

type Words = ReturnType<typeof wordsFor>;

/** Images worth leaving here are named from this size of the file on. */
const HEAVY = 20 * 1024 * 1024;
/** IDs a line of what stays names, places a surname is shown at, living names shown. */
const NAMED = 6;
const PLACES = 3;
const SHOWN = 30;

/** The file unless named: the desktop (else the home), the task, whom it is about — nobody living for another person — and the day. */
function defaultFile(ctx: Context, p: TaskPack): string {
  const about = p.cut.task.subject.find((id) => id.startsWith("P") && !p.cut.hidden.includes(id) && !p.cut.about.includes(id));
  const who = p.cut.records.find((r) => r.id === about) as Person | undefined;
  const base = [p.cut.task.id, who ? truncate(displayName(who), 60).replace(/…$/u, "") : "", dayOf(new Date().toISOString())].filter(Boolean).join(" ");
  const desk = desktopDir(ctx.env);
  const dir = fs.existsSync(desk) ? desk : userHome(ctx.env);
  const name = safeFolderName(base);
  let out = path.join(dir, `${name}.zip`);
  for (let n = 2; fs.existsSync(out); n++) out = path.join(dir, `${name} (${n}).zip`);
  return out;
}

/** What README.txt says: in the research language, and in English when that is another one. */
function readmeOf(tree: Tree, p: TaskPack, file: string): string {
  // a name a shell would read as more than a name is not put into the command
  const named = /["$`\\“”„]/u.test(path.basename(file)) ? "<file.zip>" : path.basename(file);
  const say = (lang: string) => ui(lang, "ui.task.hand.readme", { task: p.cut.task.id, title: p.cut.task.what, file: named, win: INSTALL_WINDOWS, unix: INSTALL_UNIX });
  const [here, english] = [say(tree.lang), say("en")];
  return here === english ? here : `${here}\n\n----------------------------------------\n\n${english}`;
}

/** The same command again, with what was given: what the preview offers to write. */
function again(p: TaskPack, o: { to: string; own: boolean; with: string[]; without: string[]; out?: string }): string {
  return [
    `strom task hand ${p.cut.task.id} ${o.own ? "--own" : "--to"} ${pasteArg(o.to, "<name>")}`,
    ...o.with.map((id) => `--with ${id}`), ...o.without.map((id) => `--without ${id}`),
    o.out ? `--out ${pasteArg(o.out, "<file.zip>")}` : "", p.cut.about.length ? "--about-living" : "", "--yes",
  ].filter(Boolean).join(" ");
}

const some = (ids: readonly string[]): string => `${ids.slice(0, NAMED).join(", ")}${ids.length > NAMED ? ` +${ids.length - NAMED}` : ""}`;

function previewLines(tree: Tree, p: TaskPack, w: Words, command: string): (string | undefined)[] {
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
  const names = cut.about.map((id) => tree.get<Person>(id)).filter((x): x is Person => !!x).map((x) => `${displayName(x)} [${x.id}]`).join(", ");
  const { names: near, surnames, phones } = p.names;
  const other = p.audience === "other";
  const read = textsToRead(p).length + p.notes.length;
  return [
    other
      ? w.say("ui.task.hand.head", `${cut.task.id} ${cut.task.what} — for another person (the living protected)`, { task: cut.task.id, title: cut.task.what })
      : w.say("ui.task.hand.head.own", `${cut.task.id} ${cut.task.what} — for a computer of the person's own (nothing left out of the records, the living too)`, { task: cut.task.id, title: cut.task.what }),
    `  ${w.say(other ? "ui.task.hand.people" : "ui.task.hand.people.own", `people: ${cut.whole.length} in full, ${byName} by name only${other ? `, ${cut.hidden.length} living without name or data` : ""}`, { whole: cut.whole.length, named: byName, living: cut.hidden.length })}`,
    `  ${w.say("ui.task.hand.records", `sources ${count("source")}, searches ${count("search")}, books ${count("recordset")}, places ${count("place")}`, { sources: count("source"), searches: count("search"), books: count("recordset"), places: count("place") })}`,
    `  ${w.say("ui.task.hand.files", `images and files: ${cut.files.length}; the package about ${size(p.bytes)}`, { n: cut.files.length, size: size(p.bytes) })}`,
    heavy.length ? `  ${w.say("ui.task.hand.heavy", `the heaviest: ${heavy.map((f) => `${f.id} ${size(f.bytes)}`).join(", ")} — to leave one here: --without ${heavy[0]!.id}`, { list: heavy.map((f) => `${f.id} ${size(f.bytes)}`).join(", "), id: heavy[0]!.id })}` : undefined,
    cut.left.length ? `  ${w.say("ui.task.hand.left", `stay here: ${cut.left.length} (${size(cut.left.reduce((n, f) => n + f.bytes, 0))}); to add one: --with ${cut.left[0]!.id}`, { n: cut.left.length, size: size(cut.left.reduce((n, f) => n + f.bytes, 0)), id: cut.left[0]!.id })}` : undefined,
    stays("family", "ui.task.hand.left.family", "photos and files of the family"),
    stays("living", "ui.task.hand.left.living", "of sources that tell of somebody living"),
    stays("archive", "ui.task.hand.left.archive", "the archive's terms do not let them be passed on unasked"),
    stays("without", "ui.task.hand.left.without", "left here by --without"),
    cut.missing.length ? `  ${w.say("ui.task.hand.missing", `⚠ not on this computer, so not in the package: ${cut.missing.length}`, { n: cut.missing.length })} (${some(cut.missing)})` : undefined,
    names ? w.say("ui.task.hand.about", `⚠ the task is about somebody living: ${names} — their name and data stay here; it goes only with --about-living`, { names }) : undefined,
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

/** What a program reads of the preview: numbers and places, no path of this computer. */
function previewData(p: TaskPack, command: string, texts: boolean) {
  const { cut } = p;
  return {
    preview: {
      task: cut.task.id, for: p.audience === "own" ? "own" : "person",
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

register({
  path: ["task", "hand"],
  summary: "Hand a task over to another person or computer as one file, or take it back",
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
    "(--own) everything goes as it is. Never in it: logins, settings, seal keys, the rest of the research.",
  args: [{ name: "task", description: "task ID", required: true }],
  options: [
    { name: "to", type: "string", value: "<name>", description: "another person: to whom it is handed over" },
    { name: "own", type: "string", value: "<name>", description: "a computer of one's own: its name" },
    { name: "with", type: "string", multiple: true, value: "<M…|I…>", description: "add an image or a file the preview says stays here (repeatable)" },
    { name: "without", type: "string", multiple: true, value: "<M…|I…>", description: "leave an image or a file here (repeatable)" },
    { name: "about-living", type: "boolean", description: "hand over a task about somebody living too: their name and data stay here" },
    { name: "texts", type: "boolean", description: "the preview with every text that goes out" },
    { name: "out", type: "string", value: "<file.zip>", description: "where to write it (default: the desktop, named after the task and the day)" },
    { name: "yes", type: "boolean", description: "write the file and hand the task over (without it: the preview)" },
    { name: "back", type: "boolean", description: "take the task back: as it was before it was handed over" },
  ],
  examples: ['strom task hand T0002 --to "Maria"', 'strom task hand T0002 --own "notebook" --yes', "strom task hand T0002 --back"],
  run(ctx, { args, opts }) {
    const tree = ctx.tree();
    const id = normId(args[0]!, "task");
    const w = wordsFor(ctx, tree);
    if (opts.back) {
      const t = takeBack(tree, id);
      return { text: w.say("ui.task.hand.back", `${t.id} is back: ${t.state}${t.waitingOn ? ` (${t.waitingOn})` : ""}`, { task: t.id }), data: { task: t } };
    }
    if ((opts.to === undefined) === (opts.own === undefined))
      throw new UsageError("to whom: another person (--to <name>) or a computer of one's own (--own <name>)", { hint: `strom task hand ${id} --to <name>`, code: "task.hand-whom", params: { task: id } });
    const own = opts.own !== undefined;
    const to = handName(String(own ? opts.own : opts.to));
    const t = requireRecord<Task>(tree, id, "task");
    assertNotHeld(tree, ctx.env, t.id);
    assertHandsOver(tree);
    assertHandable(t);
    const files = (o: unknown) => [...new Set(listOpt(o as string[] | undefined).flatMap((x) => x.split(/[\s,]+/u)).filter(Boolean).map((x) => x.toUpperCase().replace(/^([A-Z])(\d{1,3})$/u, (_, a: string, n: string) => a + n.padStart(4, "0"))))];
    const [plus, minus] = [files(opts.with), files(opts.without)];
    const p = packTask(tree, t.id, { audience: own ? "own" : "other", with: plus, without: minus, shared: ctx.settings.shared()!.value });
    const named = opts.out === undefined ? undefined : String(opts.out);
    const command = again(p, { to, own, with: plus, without: minus, ...(named ? { out: named } : {}) });
    if (!opts.yes || ctx.dryRun) {
      const texts = opts.texts ? [...textsToRead(p).map((x) => `${x.id} ${x.path}\n${x.text.replace(/^/gmu, "  ")}`), ...p.notes.map((n) => `${n.name}\n${n.text.trimEnd().replace(/^/gmu, "  ")}`)] : [];
      // what cannot be written is said now, not after everything was read through
      const over = p.over ? overError(p) : undefined;
      const said = over
        ? `⚠ ${w.say(`ui.error.${over.textCode ?? over.code}` as UIKey, over.message, over.params)}${over.hint ? `\n→ ${w.say(`ui.error.${over.hintCode ?? over.code}.hint` as UIKey, over.hint, over.params)}` : ""}`
        : undefined;
      return { text: lines(...texts, texts.length ? "" : undefined, ...previewLines(tree, p, w, command), said), data: previewData(p, command, !!opts.texts) };
    }
    if (p.cut.about.length && !opts["about-living"])
      throw new UsageError(`${t.id} is about somebody living (${p.cut.about.join(", ")})`, {
        hint: `their name and data stay here, what is asked of them may still tell who they are; handed over all the same: ${command}`,
        code: "task.hand-living",
        params: { task: t.id, command },
      });
    let out = named ? ctx.resolvePath(named) : defaultFile(ctx, p);
    if (!out.toLowerCase().endsWith(".zip")) out += ".zip";
    if (fs.existsSync(out)) throw fileThere(ctx.display(out));
    fs.mkdirSync(path.dirname(out), { recursive: true });
    const done = writeTaskPack(tree, p, out, {
      to,
      readme: readmeOf(tree, p, out),
      commit: () => {
        const blocked = autoCommit(ctx, { path: ["task", "hand"] } as Parameters<typeof autoCommit>[1]);
        if (blocked) throw new StromError(blocked.message, { code: "task.hand-commit", params: { task: t.id }, hint: "strom check", details: { problems: blocked.problems } });
      },
    });
    const file = ctx.display(done.file);
    const back = `strom task hand ${t.id} --back`;
    return {
      text: lines(
        w.say("ui.task.hand.done", `${file} (${mb(done.bytes)}) — ${t.id} handed to ${to}; nobody here takes it up`, { file, size: mb(done.bytes, w.lang ?? "en"), task: t.id, to }),
        w.say("ui.task.hand.next", `the one who gets it: strom unpack <file.zip> · the task back at any time: ${back}`, { command: back }),
        own ? w.say("ui.task.hand.pace", "both computers ask the archives at once: from one network they share one address — better no more than one at a time") : undefined,
      ),
      data: { file: done.file, bytes: done.bytes, task: done.task, handover: done.manifest.handover.id },
    };
  },
});
