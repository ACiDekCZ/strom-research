// strom material sort|show|cancel: files of the family's material sorted by readers of the research (core/sort.ts) —
// for each file a title, a date, a kind and links to the tree proposed, nothing written. The Strom app asks it through
// its bridge (POST /material/sort), which queues it and starts it; the person takes of the proposal what they agree with.
// More files than one sort takes the app asks as a run (run-…): parts of a sort each, its bridge alone queues and starts
// them; strom material show|cancel <run-…> says it and stops it.

import fs from "node:fs";
import path from "node:path";
import { register } from "../cli/registry.ts";
import type { Context } from "../cli/context.ts";
import { counted, lines } from "../cli/format.ts";
import { ui } from "../cli/ui.ts";
import { StromError, UsageError } from "../core/errors.ts";
import type { Input } from "../core/model.ts";
import type { Tree } from "../core/tree.ts";
import { refuseInArchive } from "../core/state.ts";
import { material, materialFile } from "../core/material.ts";
import { framesCloser, framesMissing, regionCountsSaid, regionLines, type Box } from "../core/regions.ts";
import { noteLooked } from "../core/regionslooked.ts";
import { checkWhat, SORT_WHAT, whatOf, withRegions, type SortWhat } from "../core/sortwhat.ts";
import { readableFile } from "../core/readable.ts";
import { makeView, tiles, type View } from "../core/views.ts";
import { batches, BATCH, READER_MINUTES_HELP } from "../core/reader.ts";
import { langName } from "../core/lang.ts";
import { alive } from "../core/document.ts";
import {
  APP_SORT_FROM,
  appSort,
  askedOf,
  cancelSort,
  checkSortAsk,
  counted as countedRead,
  headsTooSmall,
  isTextFile,
  keptProposals,
  loadSort,
  nameOnlyHead,
  parsePartsReport,
  parseSortReport,
  PARTS_MOST,
  partsPrompt,
  queueSort,
  refuseUnsigned,
  RUN_ID,
  runForApp,
  runParts,
  saveSort,
  shownSort,
  SORT_FINAL,
  SORT_ID,
  SORT_MOST_FILES,
  SORT_NEXT,
  SORT_PDF_PAGES,
  SORT_TEXT_FILE_MAX,
  SORT_TEXT_MAX,
  sortCancelPath,
  sortContext,
  sortCost,
  sortPrompt,
  sortWorkDir,
  listSorts,
  startable,
  textOfFile,
  unproposedOf,
  unstartableAppSort,
  unstartableSaid,
  type RawProposal,
  type SortFileView,
  type SortProposal,
  type SortState,
} from "../core/sort.ts";
import { noteLive } from "../core/live.ts";
import { readers } from "./readers.ts";
import { writeInto } from "../core/inside.ts";

const CANCEL_LOOK_MS = 500;
const now = () => new Date().toISOString();

function sortOf(tree: Tree, id: string): SortState {
  const s = SORT_ID.test(id) ? loadSort(tree.root, id) : undefined;
  if (!s) throw new UsageError(`no sort ${id.slice(0, 40)}`, { code: "material.sort", hint: "strom material show (the sorts kept here)" });
  return s;
}

/**
 * A file as its readers are given it: its pictures (a PDF's first pages); a text (.txt, .md) as a copy of its text in
 * the sort's folder (`work`) — its beginning, of a long one (textOfFile); else why it is judged by its name alone.
 * `framed`: a photo whose people and houses are looked for — its picture with a grid over it, its view kept there.
 */
function fileView(ctx: Context, tree: Tree, shared: string, i: Input, max: number, min: number, work: string, framed?: Map<string, View>): SortFileView {
  const file = materialFile(tree, shared, i);
  if (!file || !fs.existsSync(file)) return { input: i, views: [], not: "its file is not on this computer" };
  if (isTextFile(i.name ?? path.basename(file), i.mime)) {
    try {
      const t = textOfFile(file);
      const copy = path.join(work, "texts", `${i.id}.txt`);
      fs.mkdirSync(path.dirname(copy), { recursive: true });
      writeInto(copy, t.cut ? `${t.text}\n\n[strom: only the first ${t.chars} characters of this file are given here]\n` : t.text);
      return { input: i, views: [], text: { file: copy, chars: t.chars, ...(t.cut ? { cut: t.cut } : {}) } };
    } catch (e) {
      return { input: i, views: [], not: `its text not read here (${(e as Error).message.slice(0, 80)})` };
    }
  }
  try {
    const pages = readableFile(tree.root, file, { env: ctx.env }).pages;
    if (framed) {
      const v = makeView(tree, file, i.id, { max, min, grid: true }, { kind: "whole", reader: true, capFrom: "default" });
      framed.set(i.id, v);
      return { input: i, views: [{ page: 1, view: v.file }], frames: true };
    }
    const views = Array.from({ length: Math.min(pages, SORT_PDF_PAGES) }, (_, k) => ({
      page: k + 1,
      view: makeView(tree, file, i.id, { max, min, ...(k ? { page: k + 1 } : {}) }, { kind: "whole", reader: true, capFrom: "default" }).file,
    }));
    return { input: i, views, ...(pages > 1 ? { pages } : {}) };
  } catch (e) {
    // a file no reader opens (a video), a picture or PDF this computer cannot convert: judged by its name
    const code = e instanceof StromError ? e.code : undefined;
    return { input: i, views: [], not: code === "read.type" ? "no picture" : `not converted here${code ? ` (${code})` : ""}` };
  }
}

/** A photo's overlapping parts at full size, their pixels as the reader's views take them: at most PARTS_MOST of them. */
function partsOf(ctx: Context, tree: Tree, shared: string, i: Input, whole: View, max: number, min: number): { n: number; label: string; view: string; within: Box }[] {
  const file = materialFile(tree, shared, i)!;
  const { width, height } = whole.original;
  let size = max;
  let cut = tiles({ x: 0, y: 0, w: width, h: height }, size);
  while (cut.length > PARTS_MOST) cut = tiles({ x: 0, y: 0, w: width, h: height }, (size = Math.ceil(size * 1.2)));
  return cut.map((t, k) => {
    const v = makeView(tree, file, i.id, { crop: t.crop, max, min, grid: true }, { kind: "split", reader: true, capFrom: "default" });
    return { n: k + 1, label: t.label.replace(/^part /u, ""), view: v.file, within: { x: v.region.x / width, y: v.region.y / height, w: v.region.w / width, h: v.region.h / height } };
  });
}

/**
 * A sort's readers at work: each a few files, its report read by strom; nothing written to the research. With frames
 * asked for (spec 199) each photo missing them has a grid over it, and one whose heads are too small in its view has its
 * parts looked at closer by a reader of its own (headsTooSmall): its file is done only then.
 */
async function sortNow(ctx: Context, tree: Tree, s: SortState, opts: Record<string, unknown>): Promise<SortState> {
  const fail = (reason: string, error: string): SortState => {
    const out: SortState = { ...s, state: "failed", since: now(), reason, error };
    delete out.pid;
    saveSort(tree.root, out);
    return out;
  };
  const shared = ctx.settings.shared()?.value;
  if (!shared) return fail("start", "no shared folder is set (strom setup)");
  const what = whatOf(s.what);
  const inputs = s.files.map((id) => tree.get<Input>(id)).filter((i): i is Input => !!i && i.type === "input" && !i.retracted);
  // frames only of the photos missing them, never of a scan the person said is a document
  const framed = new Set(what.includes("regions") ? framesMissing(tree, shared, inputs).filter((i) => !i.materialKind || i.materialKind === "photo").map((i) => i.id) : []);
  const given = what.includes("data") ? inputs : inputs.filter((i) => framed.has(i.id));
  const skipped = new Set(inputs.filter((i) => !given.includes(i)).map((i) => i.id));
  if (!given.length && skipped.size) {
    // nothing asked for is missing: no reader starts, nothing paid
    const out: SortState = { ...s, state: "done", since: now(), filesDone: s.files.length, proposals: [], unproposed: unproposedOf(s.files, [], { proposals: [], dropped: [] }, [], skipped) };
    delete out.pid;
    fs.rmSync(sortCancelPath(tree.root, s.id), { force: true });
    saveSort(tree.root, out);
    return out;
  }
  let team;
  try {
    team = readers(ctx, tree, shared, "material sort", "1", opts, sortWorkDir(tree.root, s.id), { stem: s.id });
  } catch (e) {
    return fail("start", (e as Error).message);
  }
  s = { ...s, state: "working", since: now(), pid: process.pid, agent: team.agent, ...(team.model ? { model: team.model } : {}), filesDone: skipped.size };
  saveSort(tree.root, s);
  const stop = new AbortController();
  const look = setInterval(() => {
    if (fs.existsSync(sortCancelPath(tree.root, s.id))) stop.abort();
  }, CANCEL_LOOK_MS);
  look.unref?.();
  const raw: RawProposal[] = [];
  const stray: RawProposal[] = [];
  const views = new Map<string, View>();
  try {
    const files = given.map((i) => fileView(ctx, tree, shared, i, team.viewMax, team.viewMin, sortWorkDir(tree.root, s.id), framed.has(i.id) ? views : undefined));
    const context = sortContext(tree, given, s.text, what);
    // frames alone asked for: a photo not opened here has nothing to be looked at
    const readable = what.includes("data") ? files : files.filter((f) => f.frames);
    s = { ...s, filesDone: (s.filesDone ?? 0) + files.length - readable.length };
    const groups = batches(readable, BATCH, (f) => Math.max(1, f.views.length));
    const langSaid = langName(s.lang, "en") || s.lang;
    let next = 1;
    const began = (ids: string[]): number => {
      const n = next++;
      s = { ...s, readers: [...(s.readers ?? []), { n, files: ids, began: now() }] };
      saveSort(tree.root, s);
      return n;
    };
    // its files done, whatever it said of them: the app shows how far the sort is (filesDone)
    const ended = (n: number, done: number, r: Awaited<ReturnType<typeof team.read>>) => {
      s = { ...s, filesDone: (s.filesDone ?? 0) + done, readers: (s.readers ?? []).map((x) => (x.n === n ? { ...x, ended: now(), outcome: r.outcome, ...(r.costUsd !== undefined ? { usd: r.costUsd } : {}), ...(r.costPartial || r.costUsd === undefined ? { partial: true as const } : {}) } : x)) };
      saveSort(tree.root, s);
    };
    // photos whose parts are to be looked at closer: the proposal their frames belong to
    const closer: RawProposal[] = [];
    const runOne = async (group: SortFileView[]) => {
      if (stop.signal.aborted) return;
      const n = began(group.map((f) => f.input.id));
      const head = `# Sort ${s.id} · reader ${n}\n\nFiles: ${group.map((f) => f.input.id).join(", ")}\n\n${SORT_NEXT}\n`;
      // what it may open: the pictures, and the copy of each text file (read as text)
      const open = group.flatMap((f) => [...f.views.map((v) => v.view), ...(f.text ? [f.text.file] : [])]);
      const r = await team.read(String(n), open, `Sort ${s.id}`, (report) => sortPrompt(tree, { files: group, text: s.text, lang: s.lang, langName: langSaid, report, context, what }), { head, signal: stop.signal });
      // a block of a file another reader was given: only where that reader wrote none (keptProposals: the first stands)
      const small: RawProposal[] = [];
      for (const written of parseSortReport(r.text)) {
        const own = group.find((f) => f.input.id === written.id);
        const p = askedOf(written, what, !!own?.frames);
        (own ? raw : stray).push(p);
        const view = views.get(p.id);
        if (own?.frames && view && !p.unrelated && headsTooSmall(p.regions ?? [], view)) small.push(p);
      }
      // a reader that did not end well: no second one after it, its frames are of the first look alone
      if (r.outcome === "ok") closer.push(...small);
      else for (const p of small) p.regionsPartial = true;
      ended(n, group.length - (r.outcome === "ok" ? small.length : 0), r);
    };
    const runParts = async (p: RawProposal) => {
      if (stop.signal.aborted) return;
      const parts = partsOf(ctx, tree, shared, tree.get<Input>(p.id)!, views.get(p.id)!, team.viewMax, team.viewMin);
      const n = began([p.id]);
      const head = `# Sort ${s.id} · reader ${n}\n\nFile: ${p.id}, its parts\n\n${SORT_NEXT}\n`;
      const r = await team.read(String(n), parts.map((t) => t.view), `Sort ${s.id}`, (report) => partsPrompt({ id: p.id, parts, report }), { head, signal: stop.signal });
      const read = parsePartsReport(r.text);
      p.regions = framesCloser(p.regions ?? [], parts.map((t) => ({ within: t.within, read: read.get(t.n) ?? [] })));
      if (r.outcome !== "ok" || parts.some((t) => !read.has(t.n))) p.regionsPartial = true;
      ended(n, 1, r);
    };
    const inTurn = <T>(all: readonly T[], one: (x: T) => Promise<void>) => {
      const queue = [...all];
      return Promise.all(
        Array.from({ length: Math.min(queue.length, team.parallel) }, async () => {
          for (let g = queue.shift(); g; g = queue.shift()) await one(g);
        }),
      );
    };
    await inTurn(groups, runOne);
    await inTurn(closer, runParts);
  } catch (e) {
    clearInterval(look);
    return fail("error", (e as Error).message);
  } finally {
    clearInterval(look);
  }
  const cancelled = stop.signal.aborted || fs.existsSync(sortCancelPath(tree.root, s.id));
  fs.rmSync(sortCancelPath(tree.root, s.id), { force: true });
  const ran = s.readers ?? [];
  const kept = keptProposals(tree, s.files, [...raw, ...stray], ran);
  kept.proposals = kept.proposals.map((p) => nameOnlyHead(tree, p));
  const failedWhy = ran.find((r) => r.outcome && r.outcome !== "ok")?.outcome;
  if (cancelled) s = { ...s, state: "cancelled", since: now() };
  else if (ran.some((r) => r.outcome === "ok") || (ran.length > 0 && kept.proposals.length > 0)) {
    // a file with no proposal says why (never one without a word)
    const unproposed = unproposedOf(s.files, [...raw, ...stray], kept, ran, skipped);
    // the photos looked at for people and houses, whatever was found: not looked at again unasked (not all of it: they may be)
    noteLooked(tree, inputs.filter((i) => views.has(i.id) && raw.some((p) => p.id === i.id && !p.regionsPartial)));
    s = { ...s, state: "done", since: now(), proposals: kept.proposals, ...(kept.dropped.length ? { dropped: kept.dropped } : {}), ...(unproposed.length ? { unproposed } : {}) };
  }
  else s = { ...s, state: "failed", since: now(), reason: failedWhy ?? "error", error: team.failed.join("; ") || "no reader ended" };
  delete s.pid;
  saveSort(tree.root, s);
  return s;
}

/** A part of a run said: "part 2 of 3 of run-…" (nothing of a sort of its own). */
const partSaid = (s: SortState) => (s.run !== undefined ? ` · part ${s.part} of ${s.parts} of ${s.run}` : "");

/** The frames of a proposal in few words: "12 heads, 1 house, 2 unsure". */
function framesSaid(p: SortProposal): string {
  const unsure = (p.regions ?? []).filter((r) => r.confidence === "low").length;
  return `${regionCountsSaid(p.regions ?? [])}${unsure ? `, ${unsure} unsure` : ""}${p.regionsPartial ? " (not all of the photo looked at closer)" : ""}`;
}

/** A sort said for an agent: its state, and each proposal on a few lines. */
function said(tree: Tree, s: SortState): string {
  const now = shownSort(s);
  const proposals = now.state === "done" ? keptProposals(tree, now.files, now.proposals ?? []).proposals : [];
  const head = `${now.id} · ${now.state} · ${counted(now.files.length, "file")}${partSaid(now)}${withRegions(now.what) ? ` · looks for ${whatOf(now.what).join(" and ")}` : ""}${now.reason ? ` · ${now.reason}` : ""}${now.error ? ` — ${now.error}` : ""}`;
  const out = [head];
  for (const p of proposals) {
    out.push("", `${p.id} (${p.sure})${p.title ? ` · ${p.title}` : ""}${p.date ? ` · ${p.date}` : ""}${p.kind ? ` · ${p.kind}` : ""}${p.unrelated ? " · unrelated (not of the family)" : ""}`);
    for (const l of p.links ?? []) out.push(`  link ${l.type} ${l.ref}${l.event ? ` ${l.event}` : ""}`);
    if (p.regions || p.regionsPartial) out.push(`  frames: ${framesSaid(p)}`);
    if (p.why) out.push(`  why: ${p.why}`);
  }
  if (now.state === "done") for (const u of now.unproposed ?? []) if (!proposals.some((p) => p.id === u.id)) out.push("", `${u.id} · no proposal: ${u.why}${u.outcome ? ` (${u.outcome})` : ""}${u.said ? ` — ${u.said}` : ""}`);
  if (now.state === "done" && !proposals.length) out.push("", "nothing proposed");
  if (now.state === "working") out.push("", `${now.filesDone ?? 0} of ${now.files.length} files done`);
  if (now.state === "queued" && now.run !== undefined) out.push("", `the bridge of the Strom app starts it when its turn comes and the app's readings allow (read.app) — strom material cancel ${now.run} stops the whole run`);
  else if (now.state === "queued") out.push("", `next: strom material sort ${now.id} sorts it (the bridge of the Strom app starts its queue by itself) — strom material cancel ${now.id}`);
  return lines(...out);
}

/** A run of the app said for an agent: its state, its files done, each part on a line (its proposals: strom material show <sort-…>). */
function runSaid(run: ReturnType<typeof runForApp>): string {
  return lines(
    `${run.id} · ${run.state} · ${run.filesDone} of ${counted(run.files, "file")} done · ${counted(run.parts.length, "part")}`,
    ...run.parts.map((p) => `  ${p.part}. ${p.id} · ${p.state} · ${counted(p.files, "file")}${p.filesDone !== undefined ? ` (${p.filesDone} done)` : ""}`),
    "",
    run.state === "queued" || run.state === "working" ? `each part's proposals: strom material show <sort-…> — strom material cancel ${run.id} stops the run` : "each part's proposals: strom material show <sort-…>",
  );
}

/** The parts of a run of the app kept here (those its bridge signed), else refused. */
function runOf(tree: Tree, id: string): SortState[] {
  const parts = runParts(tree.root, tree.key, id);
  if (!parts.length) throw new UsageError(`no run ${id.slice(0, 40)} of the Strom app here`, { code: "material.sort", hint: "strom material show (the sorts kept here)" });
  return parts;
}

const shownData = (tree: Tree, s: SortState) => {
  const now = shownSort(s);
  return { ...now, ...(now.state === "done" ? { proposals: keptProposals(tree, now.files, now.proposals ?? []).proposals } : {}) };
};

/**
 * Paid readings the person asked for (spec 102, 17 Nov 2026: the person keeps control): in their terminal their yes
 * (Enter says no), else a window of the system; nobody to ask: exit 4 (needs-input) — an agent never says it for them.
 * A sort the app queued (its own dialog asked the person, POST /material/sort) is not asked again — only one its bridge
 * signed and only once (sort.ts startable): a record that merely says it is the app's, or one begun once and put back
 * into the queue, is never sorted (sortQueued).
 * The person's sort.confirm no (spec 102 U8, theirs alone to set): sorted at once on their ask, nothing asked — "no",
 * said in the output; never in a run nobody watches (strom run, a reader: STROM_NONINTERACTIVE), asked as before there.
 */
async function personSays(ctx: Context, tree: Tree, s: SortState | Pick<SortState, "files" | "text">, set: string): Promise<boolean | "no"> {
  // the app's only when its bridge signed it as it took it and it never began (never a record that merely says so: see sortQueued)
  if ("id" in s && startable(tree.key, s)) return true;
  // a session nobody watches (as core/web.ts unattended: strom run not --interactive, a reader) asks as before
  if (ctx.settings.sortConfirm(tree.config) === "no" && ctx.env.STROM_NONINTERACTIVE !== "1") return "no";
  const n = s.files.length;
  const says = ui(ctx.uiLang(), "ui.consent.sort", { n: String(n), readings: String(sortCost(n)) });
  return !!(await ctx.requireHumanYes(`Sort ${n} file(s) of the material by readers of the research (${sortCost(n)} paid reading(s))? Only when the user asked for it.`, set, "material.sort", says));
}
const notSorted = (ctx: Context, files: string[]) => ({ text: ui(ctx.uiLang(), "ui.consent.sort.no"), data: { sorted: false, files } });
/** A sort not asked about by the person's sort.confirm no: said under it, and confirm "no" in its data. */
const NOT_ASKED = "not asked: the person's sort.confirm no — sorted at once on their ask (strom config set sort.confirm ask asks again)";
const withConfirm = (yes: boolean | "no", out: { text: string; data: Record<string, unknown>; exitCode: number }) =>
  yes === "no" ? { ...out, text: lines(out.text, "", NOT_ASKED), data: { ...out.data, confirm: "no" } } : out;

/** A queued sort sorted now (the bridge starts it so, detached). */
async function sortQueued(ctx: Context, tree: Tree, id: string, opts: Record<string, unknown>) {
  if (opts.text !== undefined || opts.queue || opts.what !== undefined) throw new UsageError(`${id} is sorted as it was asked: --text, --what and --queue are not given again`, { hint: `strom material sort ${id}` });
  let s = sortOf(tree, id);
  if (s.state !== "queued") {
    if (SORT_FINAL.includes(s.state)) fs.rmSync(sortCancelPath(tree.root, id), { force: true });
    throw new UsageError(`${id} is not queued (${shownSort(s).state})`, { code: "material.sort", hint: `strom material show ${id}` });
  }
  // said to be the Strom app's without its bridge's signature (written outside the bridge, or queued by an older strom),
  // or signed but begun once already and put back into the queue (its leave to start it spent): never sorted, nor asked
  // for — failed, said in live.log and here. Sealed on another computer: taken over first.
  const key = tree.requireKey();
  if (unstartableAppSort(key, s)) {
    const said = unstartableSaid(key, s);
    refuseUnsigned(tree.root, s, said);
    noteLive(
      tree.root,
      appSort(key, s)
        ? `${id}: the Strom app's sort begun once already, put back into the queue outside its bridge: not sorted again, failed (strom material sort) — asked again in the Strom app`
        : `${id}: said to be the Strom app's but not signed by its bridge: not sorted, failed (strom material sort) — asked again in the Strom app`,
    );
    throw new UsageError(`${id} was ${said}`, { code: "material.sort-unsigned", params: { id }, hint: "the person asks for the sort again in the Strom app" });
  }
  // a part of a run of the app not counted against its readings yet: its bridge alone starts it, when read.app allows
  if (s.run !== undefined && !countedRead(key, s)) throw new UsageError(`${id} is part ${s.part} of ${s.parts} of the Strom app's run ${s.run}: its bridge starts it when the app's readings allow (read.app)`, { code: "material.sort-waiting", params: { id, run: s.run }, hint: `strom material show ${s.run}` });
  if (s.pid && s.pid !== process.pid && alive(s.pid)) throw new UsageError(`${id} is being sorted now`, { hint: `strom material show ${id}` });
  const yes = fs.existsSync(sortCancelPath(tree.root, id)) || (await personSays(ctx, tree, s, `strom material sort ${id}`));
  if (!yes) return notSorted(ctx, s.files);
  if (fs.existsSync(sortCancelPath(tree.root, id))) {
    fs.rmSync(sortCancelPath(tree.root, id), { force: true });
    s = { ...s, state: "cancelled", since: now() };
    saveSort(tree.root, s);
  } else s = await sortNow(ctx, tree, s, opts);
  return withConfirm(yes, { text: said(tree, s), data: shownData(tree, s), exitCode: s.state === "failed" ? 1 : 0 });
}

register({
  path: ["material", "sort"],
  summary: "Have readers propose a title, date, kind and links to the tree for files of the family's material — nothing written",
  group: "inputs",
  tree: true,
  description:
    "Files of the family's material (photos, documents, letters: inputs I…) looked at by readers of the research (its\n" +
    "reader agent, model.vision): for each file a title, a date, a kind (photo, document, record, other) and links to\n" +
    "people, couples, their events and sources of the tree, each with why and how sure (high, medium, low).\n" +
    "--text: what the person knows of them (their words, followed where the files do not say otherwise).\n" +
    "--what regions (alone, or data,regions in one reading): frames of the people (heads) and houses on the photos that\n" +
    "have none, each with how sure — proposals the person confirms; heads too small in a view are looked for once more by\n" +
    "parts of a larger photo. A person is suggested only by what the photo is of, never by a face.\n" +
    `At most ${SORT_MOST_FILES} files, a text of at most ${SORT_TEXT_MAX} characters; of a PDF or a TIFF of several its first\n` +
    `${SORT_PDF_PAGES} pages, a HEIC, WebP, TIFF, GIF or BMP converted, a text file (.txt, .md) read as text (its first ${SORT_TEXT_FILE_MAX} characters); a file no reader opens is\n` +
    "judged by its name, path and notes. A file with no proposal says why (unproposed); while at work filesDone says\n" +
    "how many files its readers are done with. Nothing is written to the research: the\n" +
    "proposal is kept beside it (strom material show <id>), and what the person takes of it is written as theirs\n" +
    "(strom input edit, the Strom app). Never proposed: a title, kind or date the person gave, a link they gave or took\n" +
    "off, an ID the research does not have. It waits for its readers (a few minutes): run it in the foreground.\n" +
    "--queue: only kept to be sorted, nothing sorted now; strom material sort <id> sorts it (the bridge of the Strom\n" +
    "app starts only the sorts the app asked for, POST /material/sort, signed by the bridge as it takes them; one that\n" +
    "says it is the app's without that signature is never sorted: material.sort-unsigned, asked again in the app). The\n" +
    "signature is good once: spent with the sort's first step out of the queue, so one begun and put back into the\n" +
    "queue by hand is never sorted again (failed, \"begun once already\"; asked again in the app).\n" +
    "Paid readings, only when the user asks for them: the user says yes in their own terminal (Enter says no) or in a\n" +
    "window of the system; with nobody to ask it ends with exit 4 (needs-input) — an agent never answers for the user.\n" +
    "With the person's sort.confirm no (strom config, theirs alone to set) nothing is asked: sorted at once on their\n" +
    "ask, said so (confirm: \"no\"); a run nobody watches (strom run) still asks.",
  args: [{ name: "files", description: "the files: inputs I… of the material; or a sort queued: sort-…", variadic: true }],
  options: [
    { name: "text", type: "string", value: "<text>", description: `what the person knows of the files (at most ${SORT_TEXT_MAX} characters)` },
    { name: "what", type: "string", value: SORT_WHAT.join(","), description: "what to look for: data (title, date, kind, links), regions (frames of people and houses on photos), or both (default: data, both with regions.auto on)" },
    { name: "model", type: "string", value: "<model>", description: "the readers' model (default: model.vision)" },
    { name: "minutes", type: "string", value: "<n>", description: READER_MINUTES_HELP, mistaken: ["timeout", "time", "time-limit", "max-minutes"] },
    { name: "parallel", type: "string", value: "<n>", description: "readers at once (default 3)" },
    { name: "queue", type: "boolean", description: "keep it to be sorted later, sort nothing now (strom material sort <id> sorts it)" },
  ],
  examples: ["strom material sort I0003 I0005", 'strom material sort I0003 I0005 --text "the wedding of the grandparents, about 1930"', "strom material sort I0003 --queue"],
  run: async (ctx: Context, { args, opts }) => {
    const tree = ctx.tree();
    refuseInArchive(tree, "strom material sort");
    if (args.length === 1 && SORT_ID.test(args[0]!.trim())) return sortQueued(ctx, tree, args[0]!.trim(), opts);
    if (!args.length) throw new UsageError("which files: inputs I… of the material", { code: "material.body", hint: "strom material sort I0004 I0005" });
    // what it looks for: said, else as the person's regions.auto has it
    const what: SortWhat[] = opts.what !== undefined ? checkWhat(String(opts.what).split(",").map((w) => w.trim()).filter(Boolean)) : ctx.settings.regionsAuto(tree.config) ? ["data", "regions"] : ["data"];
    const ask = checkSortAsk(tree, { ids: args, text: opts.text, what });
    // asked here: never a sort of the app's (only its bridge gives that, signed; its own dialog asked the person) — a
    // worker named so is no app
    const from = ctx.env.STROM_WORKER === APP_SORT_FROM ? undefined : ctx.env.STROM_WORKER;
    const yes = opts.queue ? true : await personSays(ctx, tree, { files: ask.files, text: ask.text }, ["strom material sort", ...ask.files, ...(opts.what !== undefined ? ["--what", ask.what.join(",")] : []), ...(ask.text ? ["--text", JSON.stringify(ask.text)] : [])].join(" "));
    if (!yes) return notSorted(ctx, ask.files);
    let s = queueSort(tree, ask, { lang: tree.lang, from });
    if (!opts.queue) s = await sortNow(ctx, tree, s, opts);
    return withConfirm(yes, { text: said(tree, s), data: shownData(tree, s), exitCode: s.state === "failed" ? 1 : 0 });
  },
});

register({
  path: ["material", "show"],
  summary: "What a sort of the material proposed (or the sorts kept here)",
  group: "inputs",
  tree: true,
  description:
    "A sort's state (queued, working, done, failed, cancelled) and, when done, its proposals as the research is now:\none the person has since given or taken off is left out. Without an ID: the sorts kept here.\n" +
    `A run of the Strom app (run-…: more than ${SORT_MOST_FILES} files asked at once, sorted in parts of ${SORT_MOST_FILES}): its state, its files\n` +
    "done and its parts (sort-…), each part's proposals shown by its own ID. A file of the material (I…): what the Strom\n" +
    "app's material shows of it — its title, kind, date, people, and the frames of people and houses on a photo (spec 188).",
  args: [{ name: "id", description: "the sort: sort-…; a run of the Strom app: run-…; or a file of the material: I…" }],
  options: [],
  examples: ["strom material show", "strom material show sort-20260101120000-ab12", "strom material show run-20260101120000-cd34", "strom material show I0003"],
  run: async (ctx: Context, { args }) => {
    const tree = ctx.tree();
    if (args[0] && /^I\d{1,9}$/iu.test(args[0].trim())) {
      const f = material(tree, ctx.settings.shared()?.value, { ids: [args[0].trim().toUpperCase()] }).files[0];
      if (!f) throw new UsageError(`${args[0].trim()} is no file of the material`, { code: "material.file", hint: "strom input list" });
      const i = tree.get<Input>(f.id)!;
      return {
        text: lines(
          `${f.id} ${f.title ?? f.name}  [${f.kind ?? "?"}${f.date ? ` · ${f.date}` : ""}]`,
          f.persons.length ? `of     ${f.persons.join(", ")}` : undefined,
          ...(f.regions?.length ? regionLines(tree, i) : ["frames none"]),
          f.regionsLooked ? `looked for people and houses ${f.regionsLooked}` : undefined,
          f.regionsFind ? `find   ${f.regionsFind.task} ${f.regionsFind.state}${f.regionsFind.ahead !== undefined ? ` (${f.regionsFind.ahead} before it)` : ""}` : undefined,
        ),
        data: f,
      };
    }
    if (args[0] && RUN_ID.test(args[0].trim())) {
      const run = runForApp(args[0].trim(), runOf(tree, args[0].trim()));
      return { text: runSaid(run), data: run };
    }
    if (args[0]) {
      const s = sortOf(tree, args[0].trim());
      return { text: said(tree, s), data: shownData(tree, s) };
    }
    const all = listSorts(tree.root).map(shownSort);
    return {
      text: all.length ? lines(...all.map((s) => `${s.id} · ${s.state} · ${counted(s.files.length, "file")}${partSaid(s)}${s.proposals ? ` · ${counted(s.proposals.length, "proposal")}` : ""}`)) : "no sorts here",
      data: { sorts: all.map((s) => ({ id: s.id, state: s.state, files: s.files, at: s.at, what: whatOf(s.what), ...(s.reason ? { reason: s.reason } : {}), ...(s.run !== undefined ? { run: s.run, part: s.part, parts: s.parts } : {}) })) },
    };
  },
});

register({
  path: ["material", "cancel"],
  summary: "Stop a sort of the material: its readers stopped, nothing proposed",
  group: "inputs",
  tree: true,
  description:
    "A sort queued is cancelled at once; one at work: its readers are stopped (within a second or two) and it ends cancelled.\n" +
    "A run of the Strom app (run-…): its part at work stopped, its parts queued cancelled, those done kept with their\nproposals; one part alone: its own ID (sort-…).",
  args: [{ name: "id", description: "the sort: sort-…; or a run of the Strom app: run-…", required: true }],
  options: [],
  examples: ["strom material cancel sort-20260101120000-ab12", "strom material cancel run-20260101120000-cd34"],
  run: async (ctx: Context, { args }) => {
    const tree = ctx.tree();
    if (RUN_ID.test(args[0]!.trim())) {
      const id = args[0]!.trim();
      for (const s of runOf(tree, id)) cancelSort(tree.root, s);
      const run = runForApp(id, runOf(tree, id));
      return { text: runSaid(run), data: run };
    }
    const s = cancelSort(tree.root, sortOf(tree, args[0]!.trim()));
    return { text: `${s.id} · ${s.state}`, data: { id: s.id, state: s.state } };
  },
});
