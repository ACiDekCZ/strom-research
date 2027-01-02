// input files — what an imported family tree of another program cites: the notes at its citations, and the images and
// documents it names on this computer, taken in only once the person said yes to their folders (core/citedfiles.ts).

import fs from "node:fs";
import path from "node:path";
import type { Context } from "../cli/context.ts";
import { lines } from "../cli/format.ts";
import { register } from "../cli/registry.ts";
import { ui } from "../cli/ui.ts";
import {
  addCited, filesOf, foldersOf, folderOfTree, keepFound, lookFor, ownPath, pathSaid, planCited, storeFound,
  type AskedFolder, type CitedAdded, type CitedPlan, type Looked, type PathSaid, type WantedFile,
} from "../core/citedfiles.ts";
import { notFound, UsageError } from "../core/errors.ts";
import { importedTree, type ImportResult } from "../core/import.ts";
import { fileSha256, inputPath } from "../core/media.ts";
import type { Input, Source } from "../core/model.ts";
import { originalMax } from "../core/originals.ts";
import { expandHome } from "../core/paths.ts";
import { normId } from "../core/records.ts";
import { decodeText } from "../core/text.ts";
import { mb } from "../core/tidy.ts";
import type { Tree } from "../core/tree.ts";
import { decodeGedcom } from "../gedcom/encoding.ts";

/** A family tree file as text: a GEDCOM by its own encoding rule (CHAR, a Windows code page), anything else as saved. */
export function treeText(file: string): string {
  const bytes = fs.readFileSync(file);
  return path.extname(file).toLowerCase() === ".ged" ? decodeGedcom(bytes).text : decodeText(bytes);
}

/** The imported GEDCOM a command works with again: by its input (I…) or the same file. */
export function importedInput(ctx: Context, tree: Tree, arg: string, cmd: "names" | "files"): Input {
  const inputs = tree.list<Input>("input");
  let input = /^I?\d+$/i.test(arg.trim()) ? inputs.find((i) => i.id === normId(arg, "input")) : undefined;
  if (!input) {
    const p = ctx.resolvePath(arg);
    if (!fs.existsSync(p) || !fs.statSync(p).isFile()) {
      // an input's ID this research does not have (a file of that name neither)
      if (/^I?\d+$/i.test(arg.trim()))
        throw new UsageError(`no input ${normId(arg, "input")} in this research`, { hint: "strom input list", code: `input.${cmd}.missing`, params: { input: normId(arg, "input") } });
      throw notFound(arg);
    }
    const sha = fileSha256(p);
    input = inputs.find((i) => i.sha === sha);
    if (!input)
      throw new UsageError(`${ctx.display(p)} is not a family tree this research was started from (another file, another export)`, {
        hint: `the research keeps the file it imported: strom input list — then strom input ${cmd} I…`,
        code: `input.${cmd}.other-file`,
      });
  }
  const why = importedTree(input);
  if (why) throw new UsageError(why, { hint: "strom input list — a family tree imported from GEDCOM (kind tree)", code: `input.${cmd}.not-imported`, params: { input: input.id } });
  return input;
}

/** What the citations of a family tree gave the research and what of them it did not take, for --json. */
interface CitedSaid {
  /** Sources made of its citations now, and the facts citing them. */
  sources: number;
  facts: number;
  /** Files it names, not taken in yet (their number). */
  waiting: number;
  notTaken: CitedPlan["notTaken"];
}

/** After an import: its citations as sources of the research, unverified; its files only counted. Nothing of the disk. */
export function citedAfterImport(tree: Tree, input: Input, text: string): { said: CitedSaid; report: string[]; plan: CitedPlan } | undefined {
  const plan = planCited(tree, input, text, { first: true });
  if (!plan) return undefined;
  const added = addCited(tree, input, plan);
  const { waiting } = filesOf(tree, input, plan);
  const report: string[] = [];
  if (added.facts) report.push(ui(tree.lang, "ui.intake.cited", { n: plan.add.length + plan.more.length, facts: added.facts }));
  if (waiting.length) report.push(ui(tree.lang, "ui.intake.cited.files", { n: waiting.length, id: input.id }));
  return { said: { sources: added.sources.length, facts: added.facts, waiting: waiting.length, notTaken: plan.notTaken }, report, plan };
}

/** What of its citations and media the research does not take, in words for the list after an import. */
export function citedNotTaken(lang: string, plan: CitedPlan): string[] {
  const n = plan.notTaken;
  return [
    ...(n.unplaced ? [ui(lang, "ui.intake.notTaken.unplaced", { n: n.unplaced })] : []),
    ...(n.whole ? [ui(lang, "ui.intake.notTaken.whole", { n: n.whole })] : []),
    ...(n.sources ? [ui(lang, "ui.intake.notTaken.atSources", { n: n.sources })] : []),
    ...(n.urls ? [ui(lang, "ui.intake.notTaken.urls", { n: n.urls })] : []),
  ];
}

/** Both counts of tags together: those under people (the import's) and those of citations. */
export function tagsTogether(nt: ImportResult["notTaken"], plan: CitedPlan | undefined): Record<string, number> {
  const out: Record<string, number> = { ...nt?.tags };
  for (const [t, n] of Object.entries(plan?.notTaken.tags ?? {})) out[t] = (out[t] ?? 0) + n;
  return out;
}

/** The same family tree given again: what of its citations the research does not have yet (imported by an older strom). */
export function citedMissing(tree: Tree, input: Input, text: string): string | undefined {
  const plan = planCited(tree, input, text);
  if (!plan) return undefined;
  const files = filesOf(tree, input, plan).waiting.length;
  return plan.add.length || files ? ui(tree.lang, "ui.intake.cited.had", { id: input.id, n: plan.add.length, files }) : undefined;
}

/**
 * What a family tree just taken in says of its citations, for the menu (its commands run without their output): how many
 * became sources, what of them was not taken; its files waiting for the person's yes, and how many have a path of here.
 */
export function citedForMenu(ctx: Context, tree: Tree, input: Input): { said: string[]; waiting: number; here: number } | undefined {
  const ged = importedTree(input) ? undefined : inputPath(tree, input);
  const plan = ged && fs.existsSync(ged) ? planCited(tree, input, treeText(ged)) : undefined;
  if (!plan) return undefined;
  const { waiting } = filesOf(tree, input, plan);
  const folder = folderOfTree(input.from, (p) => expandHome(p, ctx.env));
  const never = ctx.researchFolders();
  const made = tree.list<Source>("source").filter((s) => !s.retracted && s.cited && plan.keys.has(s.cited.key)).length;
  return {
    said: [...(made ? [ui(tree.lang, "ui.input.files.notes.made", { n: made })] : []), ...notTakenLine(tree.lang, plan)],
    waiting: waiting.length,
    here: waiting.filter((w) => {
      const at = pathSaid(w.file, { folder }).at;
      return at && !ownPath(at, never);
    }).length,
  };
}

/** At most this many files named one by one in a text; --json has them all. */
const NAMED = 20;

register({
  path: ["input", "files"],
  summary: "What an imported family tree of another program cites: the notes at its citations, and its images and documents on this computer, taken in with the person's yes",
  group: "inputs",
  tree: true,
  writes: true,
  // the preview reads only the family tree the research keeps, nothing else of the disk
  writesWith: ({ opts }) => !!opts.notes || !!opts.take,
  lock: "sections",
  description:
    "An import takes the note and the transcript at each citation (SOUR … NOTE, DATA/TEXT) as a source at the same fact:\n" +
    "somebody else's words, unverified, a lead to look up at the archive — never a read record. A research imported by an\n" +
    "older strom gets them with --notes. The images and PDFs the family tree names (OBJE) stay unread until the person says\n" +
    "yes to the folders they are in (--take): asked in their terminal, else in a window of the system; nobody to ask: exit\n" +
    "4 — an agent never answers it. Then each is looked for at the path the family tree wrote, else by its name in\n" +
    "--folder (a path of another computer, F:\\…: only there); several of that name are listed, never guessed. Only an\n" +
    "image or a PDF by its content comes in, never through a link, from the network or from strom's own folders. Files of a\n" +
    "citation go to its source, files at a person or a couple to the material; no task is made of them. Run again: only what\n" +
    "is not here yet. Without an option it says what there is and looks at nothing on the disk.",
  args: [{ name: "input", description: "the imported family tree: its input (I…), or the same file", required: true }],
  options: [
    { name: "take", type: "boolean", description: "take the files in, once the person said yes to their folders (the notes with them)" },
    { name: "folder", type: "string", multiple: true, value: "<dir>", description: "with --take: look for the files by name here too, folders in it included (repeatable)" },
    { name: "notes", type: "boolean", description: "only the notes and transcripts of the citations (an import of an older strom); no file is read" },
  ],
  examples: ["strom input files I0004", "strom input files I0004 --notes"],
  async run(ctx, { args, opts }) {
    const tree = ctx.tree();
    const input = importedInput(ctx, tree, args[0]!, "files");
    const lang = ctx.uiLang();
    const given = (Array.isArray(opts.folder) ? opts.folder : opts.folder ? [opts.folder] : []).map(String);
    if (given.length && !opts.take) throw new UsageError("--folder goes with --take", { hint: `strom input files ${input.id} --take --folder "<dir>"` });
    const ged = inputPath(tree, input);
    if (!ged || !fs.existsSync(ged)) throw new UsageError(`the file of ${input.id} is not here (${input.file ?? "none"})`, { hint: `strom input show ${input.id}`, code: "input.files.no-file", params: { input: input.id } });
    const text = treeText(ged);
    const planned = () => {
      const plan = planCited(tree, input, text);
      if (!plan) throw new UsageError(`${input.id} is a file of the Strom app: its sources and images come with it`, { hint: "strom sync", code: "input.files.app", params: { input: input.id } });
      return plan;
    };
    const plan = planned();
    const { waiting, taken } = filesOf(tree, input, plan);
    const folder = folderOfTree(input.from, (p) => expandHome(p, ctx.env));
    const said = new Map(waiting.map((w) => [w, pathSaid(w.file, { folder })]));
    const never = ctx.researchFolders();
    const here = waiting.filter((w) => said.get(w)!.at && !ownPath(said.get(w)!.at!, never));
    const { folders, left } = foldersOf(here.map((w) => said.get(w)!.at!));
    const base = { input: input.id, source: plan.source, notTaken: plan.notTaken };

    if ((!opts.take && !opts.notes) || ctx.dryRun) {
      return {
        text: lines(
          ui(lang, "ui.input.files", { id: input.id, name: input.name, n: waiting.length, taken }),
          ...folders.map((f) => folderLine(lang, f)),
          left ? `  ${ui(lang, "ui.input.files.left", { n: left })}` : undefined,
          ...elsewhere(lang, waiting, said),
          plan.add.length ? ui(lang, "ui.input.files.notes", { n: plan.add.length }) : undefined,
          ...notTakenLine(lang, plan),
          plan.add.length ? `→ strom input files ${input.id} --notes` : undefined,
          waiting.length ? `→ strom input files ${input.id} --take${here.length ? "" : ` --folder "<…>"`}` : undefined,
        ),
        data: { ...base, notes: plan.add.length, unplaced: plan.unplaced, waiting: waiting.map((w) => waitingRow(w, said.get(w)!)), folders, left, taken },
      };
    }

    if (!opts.take) {
      const added = tree.withTreeLock(() => addCited(tree, input, planned()));
      return { text: addedLine(lang, input, added), data: { ...base, sources: added.sources, facts: added.facts, waiting: waiting.length } };
    }

    if (!waiting.length) {
      const added = tree.withTreeLock(() => addCited(tree, input, planned()));
      return { text: lines(added.facts ? addedLine(lang, input, added) : undefined, ui(lang, "ui.input.files.none", { id: input.id, taken })), data: { ...base, sources: added.sources, facts: added.facts, waiting: 0, taken } };
    }
    const more = [...new Set(given.map((g) => folderGiven(ctx, g)))];
    if (!folders.length && !more.length)
      throw new UsageError(`none of the files of ${input.id} has a path of this computer: name the folder they are in`, {
        hint: `strom input files ${input.id} --take --folder "<dir>"`,
        code: "input.files.elsewhere",
        params: { input: input.id },
      });

    // the person's yes to these folders, before anything of the files is looked at
    const set = `strom input files ${input.id} --take${more.map((f) => ` --folder "${f}"`).join("")}`;
    const list = [...folders.map((f) => folderLine(lang, f)), ...more.map((f) => `  ${ui(lang, "ui.input.files.folder.given", { folder: shown(f) })}`)].join("\n");
    const says = ui(lang, "ui.consent.files", { name: shown(input.name), n: waiting.length, folders: list });
    const how = await ctx.requireHumanYes(`Read the images and PDFs the family tree ${shown(input.name)} names from: ${[...folders.map((f) => f.dir), ...more].map(shown).join(", ")}?`, set, "input.files", says);
    if (!how) return { text: ui(lang, "ui.consent.files.no"), data: { ...base, waiting: waiting.length, refused: true } };

    const { added, wanted } = tree.withTreeLock(() => {
      const plan = planned();
      return { added: addCited(tree, input, plan), wanted: filesOf(tree, input, plan).waiting };
    });
    const { looked, cut } = lookFor(wanted, { dirs: folders, folders: more, never, treeFolder: folder });
    const { stored, refused } = storeFound(ctx.settings.shared()!.value, looked, { max: originalMax(ctx.env) });
    const kept = keepFound(tree, input, stored, (p) => ctx.display(p));
    const missing = looked.filter((l): l is Extract<Looked, { state: "missing" }> => l.state === "missing");
    const ambiguous = looked.filter((l): l is Extract<Looked, { state: "ambiguous" }> => l.state === "ambiguous");
    const notRead = [...looked.filter((l): l is Extract<Looked, { state: "refused" }> => l.state === "refused"), ...refused];
    const bytes = [...new Map(stored.map((f) => [f.sha, f.size])).values()].reduce((a, b) => a + b, 0);
    const some = <T>(all: T[], line: (x: T) => string): string[] => [...all.slice(0, NAMED).map((x) => `  ${line(x)}`), ...(all.length > NAMED ? [`  … +${all.length - NAMED}`] : [])];
    return {
      text: lines(
        added.facts ? addedLine(lang, input, added) : undefined,
        ui(lang, "ui.input.files.taken", { n: stored.length, size: mb(bytes, lang), sources: kept.sources.length, inputs: kept.inputs.length }),
        missing.length ? ui(lang, "ui.input.files.missing", { n: missing.length }) : undefined,
        ...some(missing, (m) => shown(m.want.file)),
        ambiguous.length ? ui(lang, "ui.input.files.ambiguous", { n: ambiguous.length }) : undefined,
        ...some(ambiguous, (a) => `${shown(a.want.file)}: ${a.paths.slice(0, 4).map((p) => shown(ctx.display(p))).join(" · ")}${a.paths.length > 4 ? " …" : ""}`),
        notRead.length ? ui(lang, "ui.input.files.refused", { n: notRead.length }) : undefined,
        ...some(notRead, (r) => `${shown(r.want.file)} – ${ui(lang, `ui.input.files.why.${r.why}`)}`),
        cut ? ui(lang, "ui.input.files.cut") : undefined,
        left ? ui(lang, "ui.input.files.left", { n: left }) : undefined,
        missing.length || ambiguous.length || left ? `→ strom input files ${input.id} --take --folder "<…>"` : undefined,
      ),
      data: {
        ...base, sources: added.sources, facts: added.facts,
        taken: { files: stored.length, bytes, media: kept.media, inputs: kept.inputs, sources: kept.sources },
        missing: missing.map((m) => ({ file: m.want.file, ...(m.why ? { why: m.why } : {}) })),
        ambiguous: ambiguous.map((a) => ({ file: a.want.file, paths: a.paths })),
        notRead: notRead.map((r) => ({ file: r.want.file, why: r.why })),
        left, ...(cut ? { cut: true } : {}),
      },
    };
  },
});

/** Somebody else's path in a text: no character that would change how the line looks. */
const shown = (file: string) => file.replace(/[\p{Cc}\p{Cf}\u2028\u2029]/gu, (c) => `\\u{${c.codePointAt(0)!.toString(16)}}`).slice(0, 300);

const folderLine = (lang: string, f: AskedFolder) => `  ${ui(lang, f.below ? "ui.input.files.folder.below" : "ui.input.files.folder", { folder: shown(f.dir), n: f.files })}`;

const addedLine = (lang: string, input: Input, added: CitedAdded) =>
  added.facts ? ui(lang, "ui.input.files.notes.added", { id: input.id, n: added.sources.length, facts: added.facts }) : ui(lang, "ui.input.files.notes.none", { id: input.id });

/** The files no path of this computer leads to: how many and why. */
function elsewhere(lang: string, waiting: WantedFile[], said: Map<WantedFile, PathSaid>): string[] {
  const by = new Map<string, number>();
  for (const w of waiting) {
    const why = said.get(w)!.why;
    if (why) by.set(why, (by.get(why) ?? 0) + 1);
  }
  return [...by].map(([why, n]) => `  ${ui(lang, `ui.input.files.path.${why}` as "ui.input.files.path.computer", { n })}`);
}

function notTakenLine(lang: string, plan: CitedPlan): string[] {
  const list = [...citedNotTaken(lang, plan), ...Object.entries(plan.notTaken.tags).map(([t, n]) => `${t} ×${n}`)];
  return list.length ? [ui(lang, "ui.intake.notTaken", { list: list.join(", ") })] : [];
}

const waitingRow = (w: WantedFile, s: PathSaid) => ({ file: w.file, sources: w.sources, of: w.owners, ...(s.at ? { at: s.at } : {}), ...(s.why ? { why: s.why } : {}) });

/**
 * The folder the person looks in: a real one of this computer, by its own path (a link said as where it leads), never
 * one on a server or a hidden one.
 */
function folderGiven(ctx: Context, given: string): string {
  const no = (why: string, code: string) => new UsageError(`${shown(given)}: ${why}`, { hint: "a folder on this computer the images are in", code, params: { folder: shown(given) } });
  if (/^\s*[\\/]{2}/u.test(given)) throw no("a folder on another computer is not looked in", "input.files.folder");
  const p = ctx.resolvePath(given);
  const said = pathSaid(path.join(p, "x"));
  if (!said.at) throw no("not a folder strom looks in", "input.files.folder");
  let real: string;
  try {
    real = fs.realpathSync(p);
    if (!fs.statSync(real).isDirectory()) throw new Error("not a folder");
  } catch {
    throw notFound(given);
  }
  if (!pathSaid(path.join(real, "x")).at) throw no("not a folder strom looks in", "input.files.folder");
  return real;
}
