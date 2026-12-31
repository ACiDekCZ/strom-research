// The menu's "Add to the research": material from the family (strom intake), a
// new direction (strom research new), one person looked at again (strom review).
// Each an ordinary command; what the person reads is in their language, and the
// agent takes it up in the next conversation or run.

import fs from "node:fs";
import path from "node:path";
import type { Context } from "./context.ts";
import { agentReady, droppedPaths, outOfAnswers, pause, pickPerson, shaped, subMenu, translator, type Item, type Run } from "./menu-parts.ts";
import { Tree } from "../core/tree.ts";
import { cliMissing } from "../core/agentcli.ts";
import { PROFILES } from "../agents/profiles.ts";
import { hypothesisPeople, scopes } from "../core/directions.ts";
import { lineOf } from "../core/offline.ts";
import type { UIKey } from "./ui.ts";
import type { Hypothesis, Input, Research, Task } from "../core/model.ts";
import { sameDirection } from "../core/actions.ts";
import { workOrder } from "../core/order.ts";
import { displayName, lifespan } from "../core/people.ts";
import { DEATH_AFTER_YEARS, unprovenPeople } from "../core/review.ts";
import { clientLabel, planSync, readTreeFile, receivedAll, receivedSince, SYNC_INBOX, type Received, type SyncInput } from "../core/sync.ts";
import { undoSending } from "./menu-links.ts";
import { humanClaim, humanWhen } from "./human.ts";
import { truncate } from "./format.ts";
import { appSendsChanges, stromAppState } from "../core/stromapp.ts";
import { UNPROVEN_BATCH } from "../commands/research.ts";
import { expandHome } from "../core/paths.ts";
import { collectFiles } from "../core/media.ts";
import { actsAsArchive } from "../core/state.ts";
import { appHasTree } from "../core/live.ts";
import { isArchive } from "../core/mode.ts";
import { BOOK_OF_SCANS, IMAGE_EXT } from "../commands/intake.ts";
import { citedForMenu } from "../commands/inputfiles.ts";
import { idOrder } from "../core/idorder.ts";

export async function addToResearch(ctx: Context, run: Run, lang: string, root: string): Promise<void> {
  const t = translator(lang);
  await subMenu(ctx, lang, () => {
    const tree = Tree.open(root, ctx.env);
    // an archive (or a research waiting for its agent): what comes in only — a new direction, a review, the directions are research
    if (actsAsArchive(tree)) {
      const items: Item[] = [{ key: "1", label: t("ui.more.intake"), act: async () => void (await addMaterial(ctx, run, lang, root)) }];
      if (tree.count("person") > 0) items.push({ key: "4", label: t(noApp(ctx) ? "ui.more.sync.noapp" : "ui.more.sync"), act: async () => void (await syncTree(ctx, run, lang, root)) });
      const undo = undoLast(ctx, run, lang, root, "5");
      if (undo) items.push(undo);
      return { title: t("ui.more.title.archive"), items };
    }
    const items: Item[] = [
      { key: "1", label: t("ui.more.intake"), act: async () => void (await addMaterial(ctx, run, lang, root)) },
      { key: "2", label: t("ui.more.research"), act: async () => void (await newResearch(ctx, run, lang, root)) },
    ];
    if (tree.count("person") > 0) {
      items.push({ key: "3", label: t("ui.menu.review"), act: async () => void (await reviewPerson(ctx, run, lang, root)) });
      items.push({ key: "4", label: t(noApp(ctx) ? "ui.more.sync.noapp" : "ui.more.sync"), act: async () => void (await syncTree(ctx, run, lang, root)) });
    }
    if (tree.count("research") > 0) items.push({ key: "5", label: t("ui.more.directions"), act: async () => void (await directions(ctx, run, lang, root)) });
    // only when there are some: the people no record of their own proves — last, it shows only sometimes
    const unproven = unprovenPeople(tree).filter((u) => !u.living).length;
    if (unproven) items.push({ key: String(items.length + 1), label: t("ui.menu.unproven", { n: unproven }), act: async () => void (await reviewUnproven(ctx, run, lang, root)) });
    const undo = undoLast(ctx, run, lang, root, String(items.length + 1));
    if (undo) items.push(undo);
    return { title: t("ui.more.title"), items };
  });
}

/**
 * The last send of the Strom app the research wrote, taken back (what goes back shown first, Enter says no) — only while
 * there is one, so last (found on Windows: in neither the menu nor the archive's, only through the app's link).
 */
function undoLast(ctx: Context, run: Run, lang: string, root: string, key: string): Item | undefined {
  const last = receivedAll(root).find((r) => r.state === "written" && r.input);
  if (!last?.input) return undefined;
  const input = Tree.open(root, ctx.env).get<SyncInput>(last.input);
  if (!input?.sync || input.sync.undone) return undefined;
  return { key, label: translator(lang)("ui.more.undo", { when: `${humanWhen(input.created, lang)}${input.sync?.client ? ` · ${clientLabel(input.sync.client)}` : ""}` }), act: async () => void (await undoSending(ctx, run, lang, root, input.id, true)) };
}

/** Files, folders or what the person knows, as inputs of the research; the agent reads them in its next work. */
async function addMaterial(ctx: Context, run: Run, lang: string, root: string): Promise<void> {
  const t = translator(lang);
  const out = (line: string) => ctx.io.stdout(line + "\n");
  const how = await ctx.choose(t("ui.intake.what"), [{ label: t("ui.intake.files") }, { label: t("ui.intake.text") }], 0, { back: t("ui.browse.back") });
  if (how === undefined) return;
  let argv: string[];
  if (how === 1) {
    const text = (await ctx.ask(t("ui.intake.write"))).trim();
    if (!text || text === "0") return;
    argv = ["intake", `--text=${text}`]; // the person's words, whatever they start with
  } else {
    let paths = await askPaths(ctx, lang, root);
    if (!paths) return;
    // Nothing to take in (an empty folder, hidden files only): said so.
    if (!collectFiles(paths).length) return void out(t("ui.intake.empty"));
    // A folder of many images is the scans of a book: those go to a record set, which the agent makes in a conversation —
    // the rest is taken in. Where nobody researches (an archive, a research waiting for its agent) there is no record
    // set to make: the folder is kept as family documents, or not at all — nothing of an agent said.
    const quiet = actsAsArchive(Tree.open(root, ctx.env));
    const scans = paths
      .filter((p) => fs.statSync(p).isDirectory())
      .map((p) => ({ p, n: collectFiles([p]).filter((f) => IMAGE_EXT.has(path.extname(f).toLowerCase())).length }))
      .filter((x) => x.n > BOOK_OF_SCANS);
    let documents = false;
    for (const s of scans) {
      if (await ctx.confirm(t(quiet ? "ui.intake.scans.archive" : "ui.intake.scans", { folder: path.basename(s.p), n: s.n }), quiet)) documents = true;
      else {
        out(t(quiet ? "ui.intake.book.archive" : "ui.intake.book", { folder: path.basename(s.p) }));
        paths = paths.filter((p) => p !== s.p);
      }
    }
    if (!paths.length) return;
    argv = ["intake", ...paths, ...(documents ? ["--documents"] : [])];
    // the files go through the agent only on the person's word (spec 130 K1.3): asked here unless intake.auto is on —
    // Enter says no, they wait in the material; where nobody researches nothing of an agent is asked
    const tree = Tree.open(root, ctx.env);
    if (!quiet && !ctx.settings.intakeAuto(tree.config) && (await ctx.confirm(t("ui.intake.sort.ask"), false))) argv.push("--sort");
  }
  const old = Tree.open(root, ctx.env);
  const before = old.count("input");
  const had = new Set(old.list<Input>("input").map((i) => i.id));
  if ((await run(argv, true)) !== 0) return;
  if (how === 0) await citedFiles(ctx, run, lang, root, had);
  const added = Tree.open(root, ctx.env).count("input") - before;
  if (!added) return void out(t("ui.intake.known"));
  // an archive keeps it (its task put aside until research is switched on); waiting for its agent, for it once it is here
  const kept = Tree.open(root, ctx.env);
  // a tree the Strom app has: where the material is there (its Materials, at the person)
  const app = appHasTree(root, ctx.settings) ? ` ${t("ui.intake.app")}` : "";
  if (actsAsArchive(kept)) return void out(t(isArchive(kept) ? "ui.intake.done.archive" : "ui.intake.done.waiting", { n: added }) + app);
  // files the person did not give the agent: they wait in the material, no agent offered (the person's text always goes)
  if (how === 0 && !argv.includes("--sort") && !ctx.settings.intakeAuto(kept.config)) return void out(t("ui.intake.done.waits", { n: added }) + app);
  out(t("ui.intake.done", { n: added }) + app);
  await offerChat(ctx, run, lang, root, t("ui.intake.chat"), t("ui.intake.say"));
}

/**
 * The images and documents a family tree of another program names (spec 214): said what came of its citations, then
 * offered — the command asks for the person's yes to the folders itself, before anything there is read.
 */
async function citedFiles(ctx: Context, run: Run, lang: string, root: string, had: Set<string>): Promise<void> {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  for (const input of tree.list<Input>("input").filter((i) => !had.has(i.id) && i.kind === "tree" && i.imported)) {
    const cited = citedForMenu(ctx, tree, input);
    if (!cited) continue;
    for (const line of cited.said) ctx.io.stdout(line + "\n");
    if (!cited.waiting || !(await ctx.confirm(t("ui.intake.files.ask", { n: cited.waiting }), true))) continue;
    // a path of another computer: only the folder the person gives leads to its file
    const folder = cited.here === cited.waiting ? "" : (await ctx.ask(t("ui.intake.files.folder"))).trim();
    if (folder === "0") continue;
    const whole = path.resolve(ctx.startedIn, expandHome(folder, ctx.env));
    // one path with spaces, typed without quotes
    const dirs = !folder ? [] : fs.existsSync(whole) ? [whole] : droppedPaths(folder).map((p) => path.resolve(ctx.startedIn, expandHome(p, ctx.env)));
    if (!cited.here && !dirs.length) {
      ctx.io.stdout(t("ui.intake.files.later", { id: input.id }) + "\n");
      continue;
    }
    await run(["input", "files", input.id, "--take", ...dirs.map((d) => `--folder=${d}`)]);
  }
}

/**
 * The agent offered to work on the tasks now, on its own — only where it can start (its CLI here); with only its app
 * here, said that the tasks wait for a conversation (nothing offered strom cannot start: core/agentcli.ts).
 */
async function runAloneAsked(ctx: Context, lang: string, tree: Tree, n: number): Promise<boolean> {
  const t = translator(lang);
  const agent = ctx.settings.agent(tree.config).value;
  if (cliMissing(agent, ctx.env)) {
    ctx.io.stdout(t("ui.review.cli", { n, cli: PROFILES[agent]?.name ?? agent }) + "\n");
    return false;
  }
  return ctx.confirm(t("ui.review.run", { n }), false);
}

/** On with the agent now — when there is one; else it is said that the agent takes it up once it is here. */
export async function offerChat(ctx: Context, run: Run, lang: string, root: string, question: string, say: string): Promise<void> {
  if (!agentReady(ctx, Tree.open(root, ctx.env).config)) return void ctx.io.stdout(translator(lang)("ui.more.noagent") + "\n");
  if (await ctx.confirm(question, true)) await run(["chat", "--say", say]);
}

/** Paths typed or dropped in, each one there and none of strom's own; asked again until they are, nothing (Enter, 0): undefined. */
export async function askPaths(ctx: Context, lang: string, root: string): Promise<string[] | undefined> {
  const t = translator(lang);
  const own = [root, ctx.settings.home()?.value].filter((d): d is string => Boolean(d));
  const inside = (p: string, dir: string) => {
    const rel = path.relative(dir, p);
    return !rel.startsWith("..") && !path.isAbsolute(rel);
  };
  for (;;) {
    if (ctx.io.answers !== undefined && ctx.io.answers.length === 0) return undefined;
    const answer = (await ctx.ask(t("ui.intake.path"))).trim();
    if (!answer || answer === "0") return undefined;
    const resolve = (p: string) => path.resolve(ctx.startedIn, expandHome(p, ctx.env));
    let paths = droppedPaths(answer).map(resolve);
    // one path with spaces, typed without quotes
    if (paths.some((p) => !fs.existsSync(p)) && fs.existsSync(resolve(answer))) paths = [resolve(answer)];
    const missing = paths.filter((p) => !fs.existsSync(p));
    // strom's own folders (the research, its home) are not material of the family: they would be copied into themselves
    const ours = paths.filter((p) => own.some((d) => inside(p, d) || inside(d, p)));
    if (ours.length) ctx.io.stdout(t("ui.intake.ours", { path: ctx.display(ours[0]!) }) + "\n");
    else if (!missing.length && paths.length) return paths;
    else ctx.io.stdout(t("ui.intake.missing", { path: missing.map((p) => ctx.display(p)).join(", ") || answer }) + "\n");
  }
}

/** A new direction: the ancestors or the descendants of someone, or one question — and what the person knows of it. */
async function newResearch(ctx: Context, run: Run, lang: string, root: string): Promise<void> {
  const t = translator(lang);
  const kinds = ["ancestors", "descendants", "question"] as const;
  const k = await ctx.choose(t("ui.research.kind"), [{ label: t("ui.research.ancestors") }, { label: t("ui.research.descendants") }, { label: t("ui.research.question") }], 0, {
    back: t("ui.browse.back"),
  });
  if (k === undefined) return;
  const direction = kinds[k]!;
  let question: string | undefined;
  if (direction === "question") {
    question = (await ctx.ask(t("ui.research.ask"))).trim();
    if (!question || question === "0") return;
  }
  // Whom: someone in the tree, or a new person (a name and sex; what else is known goes in as the person's words).
  const people = Tree.open(root, ctx.env).count("person") > 0;
  const inTree = people ? await ctx.choose(t("ui.research.whom"), [{ label: t("ui.research.known") }, { label: t("ui.research.newperson") }], 0, { back: t("ui.browse.back") }) : 1;
  if (inTree === undefined) return;
  let who: string[];
  let name: string;
  if (inTree === 0) {
    const p = await pickPerson(ctx, lang, root, t("ui.review.who"));
    if (!p) return;
    who = ["--person", p.id];
    name = displayName(p);
  } else {
    name = (await ctx.ask(t("ui.research.name"))).trim().replace(/\s+/gu, " ");
    if (!name || name === "0") return;
    const sex = await ctx.choose(t("ui.research.sex"), [{ label: t("ui.research.male") }, { label: t("ui.research.female") }, { label: t("ui.research.unknown") }], 2, { back: t("ui.browse.back") });
    if (sex === undefined) return;
    who = [`--new-person=${name}`, "--sex", ["M", "F", "U"][sex]!];
  }
  await startDirection(ctx, run, lang, root, direction, who, name, question);
}

/**
 * A new direction for someone chosen (the menu, a link of the Strom app): its title and what the person knows of
 * it asked, the research made; the same research still going is only named.
 */
export async function startDirection(ctx: Context, run: Run, lang: string, root: string, direction: "ancestors" | "descendants" | "question", who: string[], name: string, question?: string, branch?: string): Promise<void> {
  const t = translator(lang);
  // The same research again (this person, this direction, still going): said which one it is, nothing made.
  const focus = who[0] === "--person" ? who[1] : undefined;
  // (a question: the same question of the same person)
  const found = focus ? sameDirection(Tree.open(root, ctx.env).list<Research>("research"), focus, direction, question) : undefined;
  if (found?.state === "active") return void ctx.io.stdout(t("ui.research.exists", { name: found.name }) + "\n");
  // …paused or ended: taken up again rather than made twice
  const stopped = found;
  if (stopped) {
    if (await ctx.confirm(t("ui.research.resume", { name: stopped.name, state: t(`ui.dirs.${stopped.state}` as UIKey) }))) await setDirection(ctx, run, lang, root, stopped, "resume");
    return;
  }
  const suggested = question ?? t(direction === "ancestors" ? "ui.research.title.ancestors" : "ui.research.title.descendants", { name });
  const title = (await ctx.ask(t("ui.research.title"), suggested)).trim();
  if (title === "0") return;
  const knows = (await ctx.ask(t("ui.research.knows"))).trim();
  const before = new Set(
    Tree.open(root, ctx.env)
      .list<Research>("research")
      .map((r) => r.id),
  );
  // a line for a branch off the lines (What waits): its tasks go with the new line
  if ((await run(["research", "new", ...who, "--direction", direction, ...(question ? [`--question=${question}`] : []), ...(branch ? ["--branch", branch] : []), "--", title || suggested], true)) !== 0) return;
  const made = Tree.open(root, ctx.env)
    .list<Research>("research")
    .find((r) => !before.has(r.id));
  if (!made) return;
  if (knows && knows !== "0") await run(["intake", `--text=${knows}`, "--research", made.id], true);
  ctx.io.stdout(t("ui.research.done", { name: made.name }) + "\n");
  await offerChat(ctx, run, lang, root, t("ui.research.chat"), t("ui.research.say", { name: made.name, id: made.id }));
}

/** A direction's tasks not finished: open, at work, put aside or waiting for the user — its own and those that help it. */
export function directionTasks(tree: Tree, research: string): number {
  const line = lineOf(tree, scopes(tree));
  return tree.list<Task>("task").filter((x) => ["open", "doing", "parked", "waiting"].includes(x.state) && line(x) === research).length;
}

/**
 * The directions of the research in the order of work (the first is worked on first), each with how it goes and its
 * tasks: one paused, ended or taken up again, moved in the order, or changed (its name, question, limits). The keys of
 * the actions never move: what is offered only sometimes keeps its own number.
 */
async function directions(ctx: Context, run: Run, lang: string, root: string): Promise<void> {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  const all = workOrder(tree.list<Research>("research"));
  const label = (r: Research) => t("ui.dirs.item", { name: r.name, state: t(`ui.dirs.${r.state}` as UIKey), n: directionTasks(tree, r.id) });
  const i = await ctx.choose(t("ui.dirs.pick"), all.map((r) => ({ label: label(r) })), all.length, { back: t("ui.browse.back") });
  if (i === undefined) return;
  const r = all[i]!;
  type Act = "pause" | "resume" | "done" | "up" | "down" | "first" | "edit";
  const offered: { key: string; act: Act }[] = [
    ...(r.state === "active" ? [{ key: "1", act: "pause" as const }] : [{ key: "1", act: "resume" as const }]),
    ...(r.state !== "done" ? [{ key: "2", act: "done" as const }] : []),
    ...(i > 0 ? [{ key: "3", act: "up" as const }] : []),
    ...(i < all.length - 1 ? [{ key: "4", act: "down" as const }] : []),
    ...(i > 1 ? [{ key: "5", act: "first" as const }] : []),
    { key: "6", act: "edit" as const },
  ];
  const a = await ctx.choose(t("ui.dirs.what", { name: r.name }), offered.map((x) => ({ key: x.key, label: t(`ui.dirs.do.${x.act}` as UIKey) })), 0, { back: t("ui.browse.back") });
  if (a === undefined) return;
  const act = offered[a]!.act;
  if (act === "pause" || act === "resume" || act === "done") return setDirection(ctx, run, lang, root, r, act);
  if (act === "edit") return editDirection(ctx, run, lang, root, r);
  if ((await run(["research", "move", r.id, `--${act}`], true)) !== 0) return;
  const now = workOrder(Tree.open(root, ctx.env).list<Research>("research"));
  ctx.io.stdout(t("ui.dirs.moved", { name: r.name, n: now.findIndex((x) => x.id === r.id) + 1, of: now.length }) + "\n");
}

/** A direction changed: its name, its question, a limit, why it waits — one at a time, Enter or 0 changes nothing. */
async function editDirection(ctx: Context, run: Run, lang: string, root: string, r: Research): Promise<void> {
  const t = translator(lang);
  type Field = "name" | "question" | "generations" | "before" | "reason" | "own-note";
  const fields: { key: string; field: Field }[] = [
    { key: "1", field: "name" },
    ...(r.direction === "question" ? [{ key: "2", field: "question" as const }] : []),
    ...(r.direction !== "person" ? [{ key: "3", field: "generations" as const }] : []),
    ...(r.direction === "ancestors" ? [{ key: "4", field: "before" as const }] : []),
    ...(r.state === "paused" ? [{ key: "5", field: "reason" as const }] : []),
    { key: "6", field: "own-note" },
  ];
  const noted = r.ownNote?.replace(/\s+/gu, " ") ?? "";
  const now = (f: Field): string =>
    f === "own-note" ? ([...noted].length > 60 ? `${[...noted].slice(0, 59).join("")}…` : noted) || t("ui.dirs.edit.own-note.no") : f === "name" ? r.name : f === "question" ? (r.question ?? "") : f === "generations" ? String(r.limits?.generations ?? t("ui.dirs.edit.nolimit")) : f === "before" ? String(r.limits?.before ?? t("ui.dirs.edit.nolimit")) : "";
  const f = await ctx.choose(t("ui.dirs.edit.what", { name: r.name }), fields.map((x) => ({ key: x.key, label: t(`ui.dirs.edit.${x.field}` as UIKey, { now: now(x.field) }) })), 0, { back: t("ui.browse.back") });
  if (f === undefined) return;
  const field = fields[f]!.field;
  let value: string;
  if (field === "generations" || field === "before") {
    // a number, or no limit at all
    const how = await ctx.choose(t(`ui.dirs.edit.${field}.how` as UIKey), [{ label: t("ui.dirs.edit.set") }, { label: t("ui.dirs.edit.none") }], 0, { back: t("ui.browse.back") });
    if (how === undefined) return;
    if (how === 1) value = "none";
    else {
      for (;;) {
        if (outOfAnswers(ctx)) return;
        value = (await ctx.ask(t(`ui.dirs.edit.${field}.ask` as UIKey))).trim();
        if (!value || value === "0") return;
        if (/^\p{N}+$/u.test(value) && Number(value) >= 1) break;
        ctx.io.stdout(t("ui.dirs.edit.number") + "\n");
      }
    }
  } else {
    if (field === "own-note" && r.ownNote) {
      // the whole of it, then another one or none
      ctx.io.stdout(`${r.ownNote}\n`);
      const how = await ctx.choose(t("ui.dirs.edit.own-note.how"), [{ label: t("ui.dirs.edit.own-note.write") }, { label: t("ui.dirs.edit.own-note.off") }], 0, { back: t("ui.browse.back") });
      if (how === undefined) return;
      if (how === 1) {
        if ((await run(["research", "edit", r.id, "--own-note="], true)) === 0) ctx.io.stdout(t("ui.dirs.edited", { name: r.name }) + "\n");
        return;
      }
    }
    value = (await ctx.ask(t(`ui.dirs.edit.${field}.ask` as UIKey))).trim().replace(/\s+/gu, " ");
    if (!value || value === "0") return;
  }
  const tasks = directionTasks(Tree.open(root, ctx.env), r.id);
  if ((await run(["research", "edit", r.id, `--${field}=${value}`], true)) !== 0) return;
  const tree = Tree.open(root, ctx.env);
  const after = directionTasks(tree, r.id);
  const name = tree.get<Research>(r.id)?.name ?? r.name;
  ctx.io.stdout(
    [t("ui.dirs.edited", { name }), after < tasks ? t("ui.dirs.effect.outside", { n: tasks - after }) : after > tasks ? t("ui.dirs.effect.back", { n: after - tasks }) : ""].filter(Boolean).join(" ") + "\n",
  );
}

/** A direction paused, ended or taken up again (with the person's reason), and what that means for its tasks. */
export async function setDirection(ctx: Context, run: Run, lang: string, root: string, r: Research, act: "pause" | "resume" | "done", reason?: string): Promise<void> {
  const t = translator(lang);
  if ((await run(["research", act, r.id, ...(reason ? [`--reason=${reason}`] : [])], true)) !== 0) return;
  const state = act === "pause" ? "paused" : act === "resume" ? "active" : "done";
  ctx.io.stdout(t(`ui.dirs.${state}.now` as UIKey, { name: r.name, n: directionTasks(Tree.open(root, ctx.env), r.id) }) + "\n");
}

/** The person said no to the Strom app: it is not named. */
const noApp = (ctx: Context) => stromAppState(ctx.settings) === "no";

/** A family tree coming back (the Strom app, another program): what changed in it, shown, then written on the person's word. */
async function syncTree(ctx: Context, run: Run, lang: string, root: string): Promise<void> {
  const t = translator(lang);
  let file: string | undefined;
  // straight from the Strom app, where it can send the tree (and the person wants it)
  if (!noApp(ctx) && appSendsChanges(ctx.settings)) {
    const from = await ctx.choose(t("ui.sync.from"), [{ label: t("ui.sync.from.app") }, { label: t("ui.sync.from.file") }], 0, { back: t("ui.browse.back") });
    if (from === undefined) return;
    if (from === 0) return syncFromApp(ctx, run, lang, root);
  }
  for (;;) {
    if (outOfAnswers(ctx)) return;
    const answer = (await ctx.ask(t(noApp(ctx) ? "ui.sync.path.noapp" : "ui.sync.path"))).trim();
    if (!answer || answer === "0") return;
    const resolve = (p: string) => path.resolve(ctx.startedIn, expandHome(p, ctx.env));
    const dropped = droppedPaths(answer).map(resolve);
    file = [dropped[0], resolve(answer)].find((p): p is string => !!p && fs.existsSync(p) && fs.statSync(p).isFile());
    if (file) break;
    ctx.io.stdout(t("ui.intake.missing", { path: answer }) + "\n");
  }
  // what it would take, asked first: nothing to write — nothing asked
  let count: number;
  try {
    const tree = Tree.open(root, ctx.env);
    count = planSync(tree, readTreeFile(file, tree.config.lang), ctx.settings.syncEdits(tree.config)).changes.length;
  } catch {
    count = 0;
  }
  if ((await run(["sync", file])) !== 0 || !count) return pause(ctx, lang);
  return confirmSync(ctx, run, lang, root, file, count);
}

/** The tree straight from the Strom app (the menu, or a strom-research://send link): shown, then written on the person's word. */
export async function syncFromApp(ctx: Context, run: Run, lang: string, root: string, enter: "ui.enter" | "ui.enter.close" = "ui.enter", back?: () => void): Promise<void> {
  const since = Date.now();
  const code = await run(["sync", "--app"]);
  // the person is in the app: what came of it is here (a terminal opened for a link brings itself forward)
  back?.();
  if (code !== 0) return pause(ctx, lang, enter);
  const file = receivedSince(root, since);
  if (!file) return pause(ctx, lang, enter);
  return confirmSync(ctx, run, lang, root, file, undefined, enter);
}

/**
 * A tree the Strom app sent on its own, waiting in the inbox: what it brings shown, then written (all or some) or
 * thrown away on the person's word — or left waiting (0). False: it waits no more.
 */
export async function decideSent(ctx: Context, run: Run, lang: string, root: string, sent: Received, enter: "ui.enter" | "ui.enter.close" = "ui.enter"): Promise<boolean> {
  const file = path.join(root, SYNC_INBOX, sent.file);
  if (!fs.existsSync(file)) {
    ctx.io.stdout(translator(lang)("ui.waiting.gone") + "\n");
    return false;
  }
  if ((await run(["sync", file])) !== 0) {
    await pause(ctx, lang, enter);
    return true;
  }
  await confirmSync(ctx, run, lang, root, file, undefined, enter, sent);
  return true;
}

/** What the tree brings is shown: written on the person's word — all, or the ones they pick; a send of the app thrown away too. */
async function confirmSync(ctx: Context, run: Run, lang: string, root: string, file: string, known?: number, enter: "ui.enter" | "ui.enter.close" = "ui.enter", sent?: Received): Promise<void> {
  const t = translator(lang);
  let count = known ?? 0;
  if (known === undefined)
    try {
      const tree = Tree.open(root, ctx.env);
      count = planSync(tree, readTreeFile(file, tree.config.lang), ctx.settings.syncEdits(tree.config)).changes.length;
    } catch {
      count = 0;
    }
  if (!count) return pause(ctx, lang, enter);
  const how = await ctx.choose(t("ui.sync.how"), [{ label: t("ui.sync.all") }, { label: t("ui.sync.some") }, ...(sent ? [{ label: t("ui.sent.discard") }] : [])], 0, { back: t(sent ? "ui.sent.later" : "ui.browse.back") });
  if (how === undefined) return;
  if (how === 2 && sent) {
    // why, for the app (it shows it): the person's words, or none
    const reason = (await ctx.ask(t("ui.sent.why"))).trim();
    if (reason === "0") return;
    if ((await run(["sync", "discard", sent.intake, ...(reason ? [`--reason=${reason}`] : [])])) === 0 && !noApp(ctx)) ctx.io.stdout(t("ui.sent.discarded.app") + "\n");
    return pause(ctx, lang, enter);
  }
  let only: string[] = [];
  if (how === 1) {
    const picked = await pickNumbers(ctx, lang, Array.from({ length: count }, (_, i) => String(i + 1)));
    if (!picked?.length) return;
    only = ["--only", picked.map((i) => i + 1).join(",")];
  }
  if ((await run(["sync", file, "--apply", ...only])) === 0 && !noApp(ctx)) ctx.io.stdout(t("ui.sync.app") + "\n");
  await pause(ctx, lang, enter);
}

/** The people no record of their own proves: listed, then all of them a batch at a time, or the ones picked by number. */
async function reviewUnproven(ctx: Context, run: Run, lang: string, root: string): Promise<void> {
  const t = translator(lang);
  const out = (line: string) => ctx.io.stdout(line + "\n");
  const tree = Tree.open(root, ctx.env);
  const found = unprovenPeople(tree);
  const all = found.filter((u) => !u.living);
  const living = found.filter((u) => u.living);
  const open = tree.list<Task>("task").filter((x) => ["open", "doing", "parked", "waiting"].includes(x.state));
  out(t("ui.unproven.title"));
  all.forEach((u, i) => {
    const busy = open.some((x) => x.subject.includes(u.person.id));
    const life = lifespan(u.person);
    out(`  ${String(i + 1).padStart(2)}. ${u.person.id} ${displayName(u.person)}${life ? ` (${life})` : ""} — ${t(`ui.unproven.${u.kind}`)}${busy ? ` · ${t("ui.unproven.tasks")}` : ""}`);
  });
  if (living.length) out(t("ui.unproven.living", { years: DEATH_AFTER_YEARS, names: living.map((u) => `${u.person.id} ${displayName(u.person)}`).join(", ") }));
  const how = await ctx.choose(t("ui.unproven.how"), [{ label: t("ui.unproven.all", { n: UNPROVEN_BATCH }) }, { label: t("ui.unproven.pick") }], 0, { back: t("ui.browse.back") });
  if (how === undefined) return;
  let argv: string[];
  if (how === 0) argv = ["review", "--unproven"];
  else {
    const picked = await pickNumbers(ctx, lang, all.map((u) => u.person.id));
    if (!picked?.length) return;
    argv = ["review", ...picked.map((i) => all[i]!.person.id)];
  }
  if ((await run(argv)) !== 0) return pause(ctx, lang);
  const after = Tree.open(root, ctx.env);
  const ids = argv.slice(1).filter((a) => a.startsWith("P"));
  const research = after
    .list<Research>("research")
    .find((r) => r.direction === "person" && r.state === "active" && (ids.length ? r.review?.people?.length === ids.length && ids.every((id) => r.review!.people!.includes(id)) : r.review?.unproven));
  const waiting = research ? after.list<Task>("task").filter((x) => x.research === research.id && x.state === "open").length : 0;
  if (research && waiting && (await runAloneAsked(ctx, lang, after, waiting))) await run(["run", "--research", research.id, "--max", String(waiting)]);
  await pause(ctx, lang);
}

/** Numbers of a list as a person types them: "1 3 5-7", "2,4", or the IDs shown ("P0012"); each once, in their order. Undefined: back. */
async function pickNumbers(ctx: Context, lang: string, ids: string[]): Promise<number[] | undefined> {
  const count = ids.length;
  const t = translator(lang);
  for (;;) {
    const answer = (await ctx.ask(t("ui.unproven.numbers"))).trim();
    if (!answer || answer === "0") return undefined;
    const out: number[] = [];
    const bad: string[] = [];
    for (const part of answer.split(/[\s,;]+/u).filter(Boolean)) {
      const id = ids.indexOf(part.toUpperCase());
      if (id >= 0) {
        if (!out.includes(id)) out.push(id);
        continue;
      }
      const m = /^(\d+)(?:\s*[-–]\s*(\d+))?$/u.exec(part);
      const from = m ? Number(m[1]) : NaN;
      const to = m?.[2] ? Number(m[2]) : from;
      if (!m || from < 1 || to > count || to < from) bad.push(part);
      else for (let i = from; i <= to; i++) if (!out.includes(i - 1)) out.push(i - 1);
    }
    if (!bad.length) return out;
    ctx.io.stdout(t("ui.unproven.bad", { x: bad.join(", ") }) + "\n");
  }
}

/** One person, looked at again: what the tree says of them elsewhere, what to read whole, what to check. */
async function reviewPerson(ctx: Context, run: Run, lang: string, root: string): Promise<void> {
  const t = translator(lang);
  const person = await pickPerson(ctx, lang, root, t("ui.review.who"));
  if (!person) return;
  const family = await ctx.confirm(t("ui.review.family"), false);
  await reviewOne(ctx, run, lang, root, person.id, family ? "family" : "person");
  await pause(ctx, lang);
}

/**
 * One person's review (the menu, a link of the Strom app), then the hypotheses about them offered (open and decided —
 * decided, left open or their decision changed on the screen of What waits), then the agent offered for its tasks — the
 * person's choice, no suggested.
 */
export async function reviewOne(ctx: Context, run: Run, lang: string, root: string, person: string, scope: "person" | "family" | "line"): Promise<void> {
  const t = translator(lang);
  if ((await run(["review", person, ...(scope !== "person" ? ["--scope", scope] : [])])) !== 0) return;
  await personHypotheses(ctx, run, lang, root, person);
  const tree = Tree.open(root, ctx.env);
  const research = tree.list<Research>("research").find((r) => r.direction === "person" && r.focus === person && r.review && !r.review.people);
  const open = research ? tree.list<Task>("task").filter((x) => x.research === research.id && x.state === "open").length : 0;
  if (research && open && (await runAloneAsked(ctx, lang, tree, open))) await run(["run", "--research", research.id, "--max", String(open)]);
}

/** The hypotheses about a person (open first, then decided and set aside): none — nothing said. */
function hypothesesAbout(tree: Tree, person: string): Hypothesis[] {
  const rank = { open: 0, decided: 1, abandoned: 2 } as const;
  return tree
    .list<Hypothesis>("hypothesis")
    .filter((h) => !h.retracted && !h.mergedInto && hypothesisPeople(tree, h).includes(person))
    .sort((a, b) => rank[a.state] - rank[b.state] || idOrder(a.id, b.id));
}

/**
 * The hypotheses about a person, offered after the review ("Hypotheses about the person (N)"): a list of them, each with
 * its state, one picked opens the screen of What waits (decided, left open, its decision changed); 0 goes on.
 */
async function personHypotheses(ctx: Context, run: Run, lang: string, root: string, person: string): Promise<void> {
  const t = translator(lang);
  const n = hypothesesAbout(Tree.open(root, ctx.env), person).length;
  if (!n) return;
  if ((await ctx.choose("", [shaped(t("ui.review.hypotheses", { n }), { as: "value" })], 1, { back: t("ui.review.hypotheses.on") })) === undefined) return;
  const { decideHypothesis } = await import("./menu-waiting.ts");
  for (;;) {
    const tree = Tree.open(root, ctx.env);
    const all = hypothesesAbout(tree, person);
    if (!all.length) return;
    const state = (h: Hypothesis) => t(h.state === "open" ? (h.proposal && !actsAsArchive(tree) ? "ui.review.hypothesis.proposed" : "ui.review.hypothesis.open") : h.state === "decided" ? "ui.review.hypothesis.decided" : "ui.review.hypothesis.abandoned");
    const i = await ctx.choose(t("ui.review.hypotheses.title"), all.map((h) => ({ label: `${h.id} · ${state(h)} · ${truncate(humanClaim(tree, h.question), 70)}` })), all.length, { back: t("ui.browse.back") });
    if (i === undefined) return;
    await decideHypothesis(ctx, run, lang, root, all[i]!.id);
  }
}
