// init · trees · status · lang — trees (one folder per family tree).

import { refusedHosts } from "../core/terms.ts";
import fs from "node:fs";
import path from "node:path";
import { waitingLines } from "./tasks.ts";
import { register } from "../cli/registry.ts";
import { Context } from "../cli/context.ts";
import { lines, table } from "../cli/format.ts";
import { findTreeUpwards, Tree } from "../core/tree.ts";
import { foldText, safeFolderName } from "../core/text.ts";
import { isValidLang, langName } from "../core/lang.ts";
import { NeedsConsentError, StromError, UsageError } from "../core/errors.ts";
import { refusedCode } from "../core/writable.ts";
import { verifyFast } from "../core/integrity.ts";
import { underWay, underWayData } from "../cli/takenback.ts";
import * as git from "../core/git.ts";
import type { Person, Research } from "../core/model.ts";
import { ensureShared, setTreeSetting } from "./setup.ts";
import { syncAgentFiles } from "../agents/files.ts";
import { compactHistory } from "../core/history.ts";
import { globalTargets, installGlobal } from "../agents/global.ts";
import { agentsHere } from "../core/apps.ts";
import { placeholders, ui, type UIKey } from "../cli/ui.ts";
import { mb, setTidyOn, sizeOf, tidy, tidyComputer, tidyPlan, TIDY_SAID } from "../core/tidy.ts";
import { installation } from "../core/self.ts";
import { appDirsInUse, oldVersions, removeOldVersions } from "../core/update.ts";
import { EXIT } from "../core/errors.ts";
import { atWork, sameFolder } from "../core/relocate.ts";
import { repointKept } from "../core/secondreader.ts";
import { MODES, isArchive, modeOf, switchMode, type Mode } from "../core/mode.ts";
import { actsAsArchive, kindOf, stateOf } from "../core/state.ts";
import { offLineJson, offLineView } from "../core/offline.ts";
import { displayName } from "../core/people.ts";
import { liveWorkers, runsAtWork } from "../core/workers.ts";
import { moveToTrash } from "../core/trash.ts";
import { history, stopLive } from "../core/live.ts";
import { humanWhen } from "../cli/human.ts";
import { onlyItsFiles, packPlan } from "../core/pack.ts";
import { defaultPackFile, packOrSay, splitFiles } from "./pack.ts";
import { archiveWaitingItems } from "../core/archiveasks.ts";
import { agentReady, claudeHere } from "../cli/menu-parts.ts";
import { agentFirst, agentStepsSkipped } from "../cli/menu-mode.ts";
import { isAgent } from "../core/which.ts";
import { workOrder } from "../core/order.ts";

/** Take away what an init that failed made: the folder it created, or what it put into the empty one given. */
function undoInit(root: string, existed: boolean): void {
  try {
    if (!existed) fs.rmSync(root, { recursive: true, force: true });
    else for (const entry of fs.readdirSync(root)) fs.rmSync(path.join(root, entry), { recursive: true, force: true });
  } catch {
    // a folder that refuses writing may refuse this too: what is left says itself
  }
}

/**
 * Why a family tree could not be created, in the research's language: writing refused (init.unwritable — under an agent
 * most likely its sandbox, cli/main.ts), else what went wrong (init.failed); strom's own errors as they are.
 */
function initFailed(e: unknown, root: string): unknown {
  const code = e instanceof StromError ? e.code : (e as NodeJS.ErrnoException).code;
  if (code === "fs.no-permission" || code === "git.unwritable" || refusedCode(code))
    return new UsageError(`the family tree could not be created in ${root}: writing there is refused — nothing of it was left there`, {
      hint: "a folder with the right to write in it",
      code: "init.unwritable",
      params: { where: root },
    });
  if (e instanceof StromError && e.code) return e;
  if (e instanceof UsageError) return e;
  const detail = (e as Error).message;
  return new StromError(`the family tree could not be created in ${root}: ${detail} — nothing of it was left there`, {
    hint: "a folder on this computer's own disk (a network or redirected drive may refuse writing or the history)",
    code: "init.failed",
    params: { where: root, detail },
  });
}

register({
  path: ["init"],
  summary: "Create a family tree (a folder with its own history) to hold researches",
  group: "research",
  description: "The tree goes into the trees folder unless --dir is given. One tree = one family = one tree in the Strom app.",
  args: [{ name: "name", description: 'tree name, e.g. "Novákovi"', required: true }],
  options: [
    { name: "dir", type: "string", value: "<folder>", description: "create the tree in this folder instead" },
    { name: "mode", type: "string", value: "<research|archive>", description: "an archive of the data from the Strom app (no agent), or a research (default: the setting mode)" },
  ],
  examples: ['strom init "Novákovi"', 'strom init "Novákovi" --lang cs', 'strom init "Dvořákovi" --dir "~/Rodokmeny/Dvořákovi"', 'strom init "Novákovi" --mode archive'],
  run: async (ctx, { args, opts }) => {
    const name = args[0]!.trim();
    if (!name) throw new UsageError("the tree needs a name");
    const mode = opts.mode === undefined ? (ctx.settings.config.mode ?? "research") : String(opts.mode);
    if (!(MODES as readonly string[]).includes(mode)) throw new UsageError(`--mode is research or archive, not "${mode}"`);
    // a tree's own folder never inside strom's program folder (an update replaces it): refused before anything is written
    if (opts.dir) {
      const trees = ctx.settings.trees()?.value ?? ctx.settings.suggestedHome();
      ctx.refuseProgramFolder("trees", ctx.resolvePath(opts.dir as string), { suggested: path.join(trees, safeFolderName(name)) });
    }
    await ctx.requireHome();
    const treesDir = ctx.settings.trees()!.value;
    const root = opts.dir ? ctx.resolvePath(opts.dir as string) : path.join(treesDir, safeFolderName(name));
    const langR = ctx.settings.lang();
    const lang = langR.value;
    fs.mkdirSync(treesDir, { recursive: true });
    ensureShared(ctx.settings.shared()!.value);
    const existed = fs.existsSync(root);
    const wasEmpty = !existed || (fs.statSync(root).isDirectory() && fs.readdirSync(root).length === 0);
    let tree: Tree;
    try {
      tree = Tree.create(root, name, lang, ctx.env);
      // an archive from the start: no agent works on it (strom mode research switches it)
      if (mode === "archive") tree.withTreeLock(() => {
        switchMode(tree, "archive");
        tree.commit("The research is an archive", ["strom.json", ...tree.opsFilesTouched()]);
      });
      const agentFiles = syncAgentFiles(tree);
      if (agentFiles.length) tree.withTreeLock(() => tree.commit(`Agent instructions: ${agentFiles.join(", ")}`, agentFiles));
    } catch (e) {
      // no half a family tree left behind (found on Windows: a redirected drive where git init failed, the folder
      // stayed with strom.json and data/ and no history) — only what this init made, never a folder that had files
      if (wasEmpty) undoInit(root, existed);
      throw initFailed(e, root);
    }
    if (path.dirname(root) !== treesDir) {
      const extra = new Set(ctx.settings.config.extraTrees ?? []);
      extra.add(root);
      ctx.settings.config.extraTrees = [...extra];
      ctx.settings.save();
    }
    ctx.adopt(tree);
    // in the research's language, also when an agent runs it (found on Mac: English to a Czech research)
    const t = (k: UIKey, v: Record<string, string> = {}) => ui(lang, k, v);
    const waiting = mode !== "archive" && stateOf(tree) === "waiting";
    // made in another tree's folder: the next command there works on that one
    const here = stillHere(ctx, root);
    const text = lines(
      t("ui.init.created", { name, path: ctx.display(root) }),
      t(langR.source === "detected" ? "ui.init.lang.detected" : "ui.init.lang", { lang: langName(lang, lang), code: lang }),
      mode === "archive" ? t("ui.init.archive") : waiting ? t("ui.why.waitagent.human") : undefined,
      "",
      // waiting for its agent: no direction to start (it would be refused) — the menu installs the agent
      t("ui.init.next", { command: mode === "archive" ? "strom app" : waiting ? "strom" : placeholders(lang, `strom research new "<research name>" --new-person "<Given /Surname/>" --born "<date>" --born-place "<place>"`) }),
      here ? stillHereSaid(ctx, lang, name, here) : undefined,
    );
    return { text, data: { name, root, lang, mode, ...(here ? { here } : {}) } };
  },
});

register({
  path: ["trees"],
  summary: "List the family trees Strom knows",
  group: "research",
  run(ctx) {
    const trees = ctx.knownTrees().map((t) => {
      const tree = Tree.open(t.root, ctx.env);
      return {
        ...t,
        // what it is: a research, one waiting for its agent (none on this computer), a Strom archive
        state: stateOf(tree),
        // what the Strom app shows: a research waiting for its agent is an archive until an agent starts on it
        kind: kindOf(tree),
        // sealed on this computer (writing works), or on another (taken over: strom seal adopt)
        seal: tree.key ? ("here" as const) : ("elsewhere" as const),
        persons: tree.countLive("person"),
        researches: tree.list<Research>("research").length,
      };
    });
    // seen here before, gone from their folders since (moved?): said — with how to add the new folder
    const missing = ctx.missingTrees().map(({ name, root }) => ({ name, root }));
    const lang = ctx.uiLang();
    const gone = missing.map((m) => ui(lang, "ui.trees.missing", { name: m.name, path: ctx.display(m.root) }));
    if (trees.length === 0) return { text: lines(ui(lang, "ui.trees.none"), ...gone), data: { trees, ...(missing.length ? { missing } : {}) } };
    const text = lines(
      table(
        trees.map((t) => [
          t.name,
          t.lang,
          // an archive is only that (nothing of an agent); a research says what it waits for
          ui(lang, `ui.trees.state.${t.state}` as UIKey),
          ui(lang, "ui.trees.persons", { n: t.persons }),
          // a research's directions: nothing of an archive's
          t.state === "archive" ? "" : ui(lang, "ui.trees.researches", { n: t.researches }),
          ctx.display(t.root),
          t.seal === "here" ? "" : ui(lang, "ui.trees.foreign"),
        ]),
      ),
      ...(gone.length ? ["", ...gone] : []),
    );
    return { text, data: { trees, ...(missing.length ? { missing } : {}) } };
  },
});

/**
 * The other tree a command given here still works on though `root` was chosen, made or unpacked: the one STROM_TREE
 * names, or the one whose folder this is (both go before the choice: Context.locateTree). None in the menu — it goes
 * to the tree itself.
 */
export function stillHere(ctx: Context, root: string, menu = ctx.io.menu === true): { name: string; root: string; by: "env" | "folder" } | undefined {
  if (menu) return undefined;
  const by = ctx.env.STROM_TREE ? ("env" as const) : ("folder" as const);
  try {
    const here = by === "env" ? Context.fromOptions({ env: ctx.env, cwd: ctx.cwd, io: ctx.io, json: ctx.json, values: {} }).locateTree() : findTreeUpwards(ctx.cwd);
    if (!here || sameFolder(here, root)) return undefined;
    return { name: Tree.open(here, ctx.env).config.name, root: here, by };
  } catch {
    return undefined; // the tree of this place cannot be opened: the next command says why
  }
}

/** That, in a sentence: which tree holds here and how to work on the other. */
export function stillHereSaid(ctx: Context, lang: string, name: string, here: { name: string; root: string; by: "env" | "folder" }): string {
  return ui(lang, here.by === "env" ? "ui.trees.here.env" : "ui.trees.here.folder", { here: here.name, root: ctx.display(here.root), name });
}

register({
  path: ["trees", "use"],
  summary: "Work on this tree from now on, outside the folders of other trees (remembered for you)",
  group: "research",
  description: "Commands find the tree by --tree, STROM_TREE, the folder you are in, this choice, or the only tree there is.",
  args: [{ name: "tree", description: "tree name or folder", required: true }],
  examples: ['strom trees use "Novákovi"'],
  run(ctx, { args }) {
    const probe = Context.fromOptions({ env: ctx.env, cwd: ctx.cwd, io: ctx.io, json: ctx.json, values: { tree: args[0]! } });
    const root = probe.locateTree()!;
    ctx.settings.config.currentTree = root;
    // a folder outside the trees' folder (a tree moved, one brought from elsewhere): remembered, listed from now on
    const treesDir = ctx.treesDir();
    if (!treesDir || path.resolve(path.dirname(root)) !== path.resolve(treesDir)) {
      const extra = new Set(ctx.settings.config.extraTrees ?? []);
      extra.add(root);
      ctx.settings.config.extraTrees = [...extra];
    }
    ctx.settings.save();
    // seen where it is now (one of the same id gone from another folder: the same tree moved, said no more)
    ctx.knownTrees();
    const tree = Tree.open(root, ctx.env);
    // another tree goes before the choice here: said, never "now working on" what the next command does not work on
    const here = stillHere(ctx, root);
    const said = { name: tree.config.name, root: ctx.display(root) };
    return {
      text: here ? lines(ui(tree.lang, "ui.trees.chosen", said), stillHereSaid(ctx, tree.lang, tree.config.name, here)) : ui(tree.lang, "ui.trees.use", said),
      data: { name: tree.config.name, root, ...(here ? { here } : {}) },
    };
  },
});

register({
  path: ["trees", "forget"],
  summary: "Forget a family tree gone from its folder (moved, deleted by hand): no longer said to be missing",
  group: "research",
  description: "Only strom's memory of it goes — nothing is deleted. A tree that is still there: strom trees remove.",
  args: [{ name: "tree", description: "the tree's name or its former folder (strom trees says them)", required: true }],
  examples: ['strom trees forget "Novákovi"'],
  person: "Forgetting a family tree on this computer is the user's own choice",
  run(ctx, { args }) {
    const ref = args[0]!.trim();
    const key = foldText(ref);
    const asPath = path.resolve(ctx.resolvePath(ref));
    const gone = ctx.missingTrees().filter((m) => foldText(m.name) === key || path.resolve(m.root) === asPath || foldText(path.basename(m.root)) === key);
    if (!gone.length) throw new UsageError(`no family tree "${ref}" is missing from its folder — nothing to forget`, { hint: "strom trees" });
    const roots = new Set(gone.map((g) => path.resolve(g.root)));
    const cfg = ctx.settings.config;
    cfg.seenTrees = (cfg.seenTrees ?? []).filter((s) => !roots.has(path.resolve(s.root)));
    if (cfg.extraTrees) cfg.extraTrees = cfg.extraTrees.filter((r) => !roots.has(path.resolve(r)));
    if (cfg.currentTree && roots.has(path.resolve(cfg.currentTree))) delete cfg.currentTree;
    repointKept(cfg, (r) => (roots.has(path.resolve(r)) ? undefined : r));
    ctx.settings.save();
    const lang = ctx.uiLang();
    return { text: lines(...gone.map((g) => ui(lang, "ui.trees.forgot", { name: g.name }))), data: { forgotten: gone.map(({ name, root }) => ({ name, root })) } };
  },
});

register({
  path: ["trees", "remove"],
  summary: "Take a family tree off this computer — into the system's trash, a backup offered first (the person runs this)",
  group: "research",
  description:
    "Offers a backup first (strom pack --all-images: it comes back with strom unpack; over 4 GB: the whole folder\n" +
    "copied instead), then the archive scans no other tree uses, and apart from them the family's photos and originals\n" +
    "(asked on their own, no by default); the person types the tree's name to confirm. The tree's folder goes into the\n" +
    "system's trash (never deleted for good), so do the files they chose. Never while somebody works on it; only the person at the computer —\n" +
    "never an agent. The way to delete a family tree: its bridge for the Strom app is stopped first (a folder deleted\n" +
    "by hand: the bridge ends by itself once it finds its research gone).",
  args: [{ name: "tree", description: "tree name or folder", required: true }],
  examples: ['strom trees remove "Novákovi"'],
  async run(ctx, { args }) {
    const lang = ctx.uiLang();
    const probe = Context.fromOptions({ env: ctx.env, cwd: ctx.cwd, io: ctx.io, json: ctx.json, values: { tree: args[0]! } });
    const root = probe.locateTree()!;
    // the English an agent (and a program) goes by; a person (a script) reads it in their language
    if (!ctx.interactive) throw new NeedsConsentError([{ key: "remove", kind: "consent", question: ui("en", "ui.remove.person"), set: `strom trees remove "${root}"` }], ui(lang, "ui.remove.person"));
    const tree = Tree.open(root, ctx.env);
    const name = tree.config.name;
    // the Strom app following it live is no work: its bridge only reads, and stops before the tree goes
    if (atWork(root, { bridge: false })) throw new UsageError(ui(lang, "ui.remove.busy", { name }), { hint: "strom" });
    const shared = ctx.settings.shared()!.value;
    const others = ctx.knownTrees().map((k) => k.root).filter((r) => path.resolve(r) !== path.resolve(root));
    const only = onlyItsFiles(root, others, shared);
    const { scans, family } = splitFiles(only);
    ctx.io.stdout(ui(lang, "ui.remove.what", { name, root: ctx.display(root), persons: tree.list("person").length }) + "\n");
    // a way back first
    let backup: string | undefined;
    const all = packPlan(tree, shared, true).media.reduce((s, m) => s + m.size, 0);
    if (await ctx.confirm(ui(lang, "ui.remove.backup", { size: mb(all, lang) }), true)) {
      const out = defaultPackFile(ctx, tree);
      try {
        backup = packOrSay(ctx, tree, shared, out, true).file;
        ctx.io.stdout(ui(lang, "ui.remove.backup.done", { file: ctx.display(backup) }) + "\n");
      } catch (e) {
        // over 4 GB: no backup made — said, and the person goes on or not (anything but the name takes nothing off)
        if (!(e instanceof UsageError) || e.code !== "pack.too-large") throw e;
        ctx.io.stdout(`  ${ui(lang, e.textCode === "pack.too-large.two" ? "ui.error.pack.too-large.two" : "ui.error.pack.too-large", e.params ?? {})}\n`);
      }
    }
    // the archive scans, and apart from them the family's own photos and originals: nobody fetches those again
    const takeScans = scans.n > 0 && (await ctx.confirm(ui(lang, "ui.remove.images", { n: scans.n, size: mb(scans.bytes, lang) }), backup !== undefined));
    const takeFamily = family.n > 0 && (await ctx.confirm(ui(lang, "ui.remove.family", { n: family.n, size: mb(family.bytes, lang) }), false));
    const typed = (await ctx.ask(ui(lang, "ui.remove.type", { name }))).trim();
    if (!typed || foldText(typed) !== foldText(name)) return { text: ui(lang, "ui.remove.cancelled"), data: { removed: false, ...(backup ? { backup } : {}) } };
    if (atWork(root, { bridge: false })) throw new UsageError(ui(lang, "ui.remove.busy", { name }), { hint: "strom" });
    const { followed, next } = forgetTree(ctx, root, "the family tree is taken off this computer");
    let moved = 0;
    let movedFamily = 0;
    const going = only.filter((f) => (f.family ? takeFamily : takeScans));
    if (going.length) {
      // the files together, one folder in the trash named after the tree
      const folder = path.join(shared, `.${safeFolderName(name) || "tree"}-${Date.now()}`);
      for (const f of going) {
        const to = path.join(folder, ...f.file.split("/"));
        fs.mkdirSync(path.dirname(to), { recursive: true });
        fs.renameSync(path.join(shared, ...f.file.split("/")), to);
        if (f.family) movedFamily++;
        else moved++;
      }
      moveToTrash(folder, ctx.env, ui(lang, "ui.remove.images.folder", { name }));
    }
    const cfg = ctx.settings.config;
    const text = lines(
      ui(lang, "ui.remove.done", { name }),
      followed ? ui(lang, "ui.remove.live") : undefined,
      moved ? ui(lang, "ui.remove.images.done", { n: moved, size: mb(scans.bytes, lang) }) : undefined,
      movedFamily ? ui(lang, "ui.remove.family.done", { n: movedFamily, size: mb(family.bytes, lang) }) : undefined,
      backup ? ui(lang, "ui.remove.backup.back", { file: ctx.display(backup) }) : undefined,
      ui(lang, backup ? "ui.remove.trash" : "ui.remove.trash.alone"),
      // (the folder of another tree goes before the one worked on: not said there, the menu stays in it too)
      next && !stillHere(ctx, cfg.currentTree!, false) ? ui(lang, "ui.remove.next", { name: next }) : undefined,
    );
    return { text, data: { removed: true, root, images: moved, family: movedFamily, ...(backup ? { backup } : {}), ...(next ? { current: cfg.currentTree } : {}) } };
  },
});

register({
  path: ["status"],
  summary: "State of the current tree: researches, data, checks, recent changes",
  group: "start",
  tree: true, quotes: true,
  run(ctx) {
    const tree = ctx.tree();
    // in the order of work (core/order.ts), the first first
    const researches = workOrder(tree.list<Research>("research"));
    const findings = verifyFast(tree).findings;
    const errors = findings.filter((f) => f.level === "error");
    const recent = git.log(tree.root, 5);
    // in the research's language (found on Windows: an archive's status in English); what changed as the history says it
    const lang = tree.lang;
    const archive = isArchive(tree);
    const said = new Map(history(tree.root, tree, ["-n5"]).map((e) => [e.head, e.text]));
    const changed = recent.flatMap((c) => {
      const text = (said.get(c.hash) ?? []).filter((t) => t !== c.subject);
      return text.length ? [[`  ${humanWhen(c.at, lang)}`, text.length > 1 ? `${text[0]} ${ui(lang, "ui.recent.morechanges", { n: text.length - 1 })}` : text[0]!]] : [];
    });
    const warnings = findings.length - errors.length;
    const cut = underWay(tree.root, () => tree.key, lang);
    // what the research takes on the disk, and what strom keeps beside it (found 2026-10-04: 8.4 GB of it)
    const disk = tidyPlan(tree);
    const sharedDir = ctx.settings.shared()?.value;
    const refused = refusedHosts(ctx.env, sharedDir ? path.join(sharedDir, "net") : undefined);
    // the questions about archives that wait for the person, as the bridge's /status gives them (none in an archive)
    const archiveQuestions = archiveWaitingItems(tree, sharedDir, () => claudeHere(ctx, tree.config));
    // the work off the lines of a research of several (spec 038 K7): how it is taken, how much, the branches that grow
    const off = actsAsArchive(tree) ? undefined : offLineView(tree, ctx.settings);
    const grows = off?.branches.filter((b) => b.grows) ?? [];
    const offLines =
      off && (off.tasks || off.branches.length)
        ? [
            ui(lang, "ui.status.offline", { tasks: off.tasks, mode: ui(lang, `ui.alone.offline.${off.mode}` as UIKey), branches: off.branches.length }),
            ...grows.map((b) => {
              const p = tree.get<Person>(b.person);
              return `  ${ui(lang, "ui.waiting.branch", { who: p ? displayName(p) : b.person, tasks: b.tasks.length, persons: b.persons.length })} → strom offline answer ${b.id} line|keep|never`;
            }),
          ]
        : [];
    const text = lines(
      `${tree.config.name} — ${langName(tree.config.lang, lang)} (${tree.config.lang}) — ${ctx.display(tree.root)}`,
      ui(lang, "ui.status.data", { persons: tree.countLive("person"), families: tree.countLive("family") }) + (archive ? "" : ui(lang, "ui.status.directions", { n: researches.length })),
      cut?.text,
      cut?.hint?.replace(/^/gmu, "  "),
      // (never all right over a write half done)
      (errors.length ? ui(lang, "ui.status.check.errors", { n: errors.length }) : cut ? "" : ui(lang, "ui.status.check.ok")) + (warnings ? ui(lang, "ui.status.check.warnings", { n: warnings }) : ""),
      researches.length && !archive ? ui(lang, "ui.status.dirs") + "\n" + table(researches.map((r, i) => [`  ${i + 1}.`, r.id, r.name, `[${ui(lang, `ui.dirs.${r.state === "done" || r.state === "paused" ? r.state : "active"}`)}]`])) : undefined,
      ...offLines,
      ui(lang, "ui.status.disk", { research: mb(disk.size.research, lang), strom: mb(disk.size.strom, lang) }) + (disk.frees >= TIDY_SAID ? ui(lang, "ui.status.disk.frees", { size: mb(disk.frees, lang) }) : ""),
      waitingLines(tree, { shared: ctx.settings.shared()?.value, display: (p) => ctx.display(p) }),
      // an archive that refused strom's client: left alone until the person lifts it — said while it lasts
      ...refused.map((host) => ui(lang, "ui.status.refused", { host })),
      changed.length ? ui(lang, "ui.status.recent") + "\n" + table(changed) : undefined,
    );
    return {
      text,
      data: {
        tree: { name: tree.config.name, root: tree.root, lang: tree.config.lang },
        counts: { persons: tree.count("person"), families: tree.count("family"), researches: researches.length },
        researches: researches.map((r, i) => ({ id: r.id, name: r.name, state: r.state, order: i + 1 })),
        findings,
        ...(cut ? { unfinished: underWayData(cut) } : {}),
        recent,
        disk: { research: disk.size.research, strom: disk.size.strom, frees: disk.frees },
        ...(refused.length ? { refused } : {}),
        ...(archiveQuestions.length ? { archiveQuestions } : {}),
        // the work off the lines (two lines or more): as strom offline list --json, and the branches that grow
        ...(off ? { offLine: { ...offLineJson(off, (t) => t.what), grows: grows.map((b) => b.id) } } : {}),
      },
    };
  },
});

register({
  path: ["compact"],
  summary: "Pack the research's history (git gc) when it has grown — automatic in the background; by hand when strom doctor says so",
  group: "start",
  tree: true,
  options: [{ name: "now", type: "boolean", description: "pack whatever its size (never while somebody is at work)" }],
  description:
    "Git keeps each commit's new objects loose; packed, the same history takes a fraction of it. strom packs it by itself\n" +
    "when the loose objects pass 50 MB and nobody is at work (after a session, a run, a send of the Strom app, once a day\n" +
    "by the bridge). Nothing of the research is removed: git gc with git's own grace for what nothing names, checked by\n" +
    "git fsck before and after — what it finds wrong is said by strom doctor, never put right here. Logged in\n" +
    ".strom/tidy.log with the size of .git before and after. A write that asks for the tree meanwhile (an answer from the\n" +
    "Strom app, an agent's command) comes first: the packing stops within a second, nothing changed, and is done another time.",
  examples: ["strom compact", "strom compact --now"],
  run(ctx, { opts }) {
    const tree = ctx.tree();
    const lang = tree.lang;
    const r = compactHistory(tree, ctx.env, { now: !!opts.now });
    if (r.done) return { text: ui(lang, "ui.compact.done", { before: mb(r.before, lang), after: mb(r.after, lang) }), data: r };
    const text =
      r.why === "busy" ? ui(lang, "ui.compact.busy") : r.why === "yielded" ? ui(lang, "ui.compact.yielded") : r.why === "small" ? ui(lang, "ui.compact.small", { size: mb(r.size ?? 0, lang) }) : ui(lang, "ui.compact.failed", { error: r.error ?? "" });
    return { text, data: r, ...(r.why === "fsck" || r.why === "gc" ? { exitCode: EXIT.error } : {}) };
  },
});

/**
 * The older versions of strom in the installer's folder strom tidy may remove now (update.ts oldVersions: never the
 * one in use, the one before it, nor one a research works with): how many, how big; undefined when none.
 */
function oldProgram(ctx: Context): { root: string; inUse: string[]; keep: string[]; n: number; bytes: number; leftBytes: () => number } | undefined {
  const inst = installation();
  if (inst.kind !== "installed" || !inst.root) return undefined;
  const root = inst.root;
  const inUse = appDirsInUse(root, ctx.knownTrees().map((k) => k.root));
  const keep = ctx.researchFolders();
  const old = oldVersions(root, inUse, keep);
  const n = old.dirs.length + (old.prune ? 1 : 0);
  if (!n) return undefined;
  // app/ made the entry alone: all of it but its entry (two small files)
  const measure = () => {
    const o = oldVersions(root, inUse, keep);
    return o.dirs.reduce((a, d) => a + sizeOf(path.join(root, d)), 0) + (o.prune ? sizeOf(path.join(root, "app")) : 0);
  };
  return { root, inUse, keep, n, bytes: measure(), leftBytes: measure };
}

register({
  path: ["tidy"],
  summary: "Free the disk of what strom keeps beside a research for itself — old logs of work sessions, views and excerpts of scans, sends of the Strom app written long ago: shown, then the person's yes",
  group: "start",
  tree: true,
  writes: true,
  description:
    "Never the research (data/, its history, inputs/, notes/, output/), the images in the shared folder, what anybody made,\n" +
    "nor a send of the Strom app taken back that may be sent again. Shown first (what, how much, why); removed on the\n" +
    "person's yes (a window of the system when an agent asks). From then on strom keeps it in order by itself after each\n" +
    "session and once a day by the bridge (logged in .strom/tidy.log). What strom makes again (views of scans, downloads\n" +
    "cut short, pictures converted, previews, briefs of closed sessions) goes by itself in every tree, and a closed\n" +
    "session's log is made smaller (images left out, compressed) — no log is removed unasked. Installed with the\n" +
    "installer: the older versions of strom in its folder too (never the one in use, the one before it, nor one somebody\n" +
    "works with), on the same yes.",
  examples: ["strom tidy", "strom tidy --dry-run"],
  async run(ctx) {
    const tree = ctx.tree();
    const lang = tree.lang;
    const plan = tidyPlan(tree);
    // the older versions of strom in the installer's folder (spec 037 K1.4): on the same yes
    const program = oldProgram(ctx);
    const groups = new Map<string, { what: string; does: string; n: number; bytes: number }>();
    for (const i of plan.items) {
      const k = `${i.kind}|${i.do}`;
      const g = groups.get(k) ?? { what: ui(lang, `ui.tidy.kind.${i.kind}` as UIKey), does: ui(lang, `ui.tidy.does.${i.do}` as UIKey), n: 0, bytes: 0 };
      g.n++;
      g.bytes += i.bytes;
      groups.set(k, g);
    }
    const data = { strom: plan.size.strom, research: plan.size.research, frees: plan.frees, quarantine: plan.quarantine, items: plan.items.map(({ mtime: _, ...i }) => i) };
    const shown = lines(
      ui(lang, "ui.tidy.title", { name: tree.config.name, research: mb(plan.size.research, lang), strom: mb(plan.size.strom, lang) }),
      ...[...groups.values()].map((g) => ui(lang, "ui.tidy.row", { what: g.what, n: g.n, size: mb(g.bytes, lang), does: g.does })),
      plan.quarantine ? ui(lang, "ui.tidy.quarantine", { size: mb(plan.quarantine, lang) }) : undefined,
      program ? ui(lang, "ui.tidy.row", { what: ui(lang, "ui.tidy.kind.program"), n: program.n, size: mb(program.bytes, lang), does: ui(lang, "ui.tidy.does.remove") }) : undefined,
    );
    if (!plan.items.length && !program) {
      if (!tree.dryRun) setTidyOn(tree.root);
      // this computer's caches, kept in order unasked as ever (core/tidy.ts tidyComputer: nothing said of them)
      if (!tree.dryRun) tidyComputer(tree);
      return { text: lines(ui(lang, "ui.tidy.none", { size: mb(plan.size.strom, lang) }), plan.quarantine ? ui(lang, "ui.tidy.quarantine", { size: mb(plan.quarantine, lang) }) : undefined), data: { ...data, removed: 0 } };
    }
    const preview = lines(shown, "", ui(lang, "ui.tidy.frees", { size: mb(plan.frees + (program?.bytes ?? 0), lang) }));
    if (tree.dryRun) return { text: preview, data };
    // the person's: in their terminal asked after what goes is shown (Enter says no), else a window of the system
    const where = ctx.requireHuman("Free the disk of strom's old logs, views and sends beside the research?", "strom tidy", "tidy", ui(lang, "ui.consent.tidy", { size: mb(plan.frees + (program?.bytes ?? 0), lang), name: tree.config.name }));
    if (where === "terminal") {
      ctx.io.stdout(preview + "\n\n");
      if (!(await ctx.confirm(ui(lang, "ui.tidy.ask"), false))) return { text: ui(lang, "ui.tidy.no"), data: { ...data, removed: 0 } };
    }
    const done = tidy(tree, plan, "person");
    setTidyOn(tree.root);
    tidyComputer(tree);
    const versions = program ? removeOldVersions(program.root, program.inUse, undefined, program.keep) : [];
    const freed = done.freed + (program ? Math.max(0, program.bytes - program.leftBytes()) : 0);
    return {
      text: lines(where === "window" ? preview : undefined, ui(lang, "ui.tidy.done", { size: mb(freed, lang) })),
      data: { ...data, removed: done.removed, shrunk: done.shrunk, freed, ...(program ? { versions } : {}) },
    };
  },
});

register({
  path: ["mode"],
  summary: "A research with an agent, or only a Strom archive of the data from the Strom app: show it, or switch (the user alone)",
  group: "research",
  tree: true,
  writes: true,
  description:
    "research: an agent works on it (conversations, working alone, tasks); while its agent is not on this computer it\n" +
    "waits for it, kept as an archive (each sync written at once, no task made, its tasks kept) — nothing switched or\n" +
    "written: once the agent is here it is research again. archive: the user enters the data in the Strom\n" +
    "app and the research keeps them — each sync written at once as the user's word, what the app no longer has withdrawn\n" +
    "with the reason (strom sync undo takes it back), the sources, the history; no agent works on it, its tasks wait put\n" +
    "aside. Switching is the user's decision (a window of the system when an agent asks): to an archive, the open tasks are\n" +
    "put aside (never while somebody works on it); back, they come back to the queue. Nothing is deleted.",
  args: [{ name: "mode", description: "research or archive (none: say which it is)" }],
  examples: ["strom mode", "strom mode research"],
  async run(ctx, { args }) {
    const tree = ctx.tree();
    const lang = tree.lang;
    const now = modeOf(tree);
    // a research whose agent is not on this computer waits for it, kept as an archive meanwhile (nothing written)
    const state = stateOf(tree);
    const isNow = ui(lang, state === "archive" ? "ui.mode.is.archive" : state === "waiting" ? "ui.mode.is.waiting" : "ui.mode.is.research");
    if (!args[0]) return { text: isNow, data: { mode: now, state } };
    const to = args[0].toLowerCase();
    if (!(MODES as readonly string[]).includes(to)) throw new UsageError(`a research is research or archive, not "${args[0]}"`, { hint: "strom mode archive · strom mode research" });
    if (to === now) return { text: isNow, data: { mode: now, state, changed: false } };
    // nobody's work is cut short: a session at work finishes first
    if (to === "archive" && (liveWorkers(tree.root).length > 0 || runsAtWork(tree.root).length > 0))
      throw new UsageError("somebody is at work on this research: an archive only once they finished", { hint: "strom session finish (the agent writes down what it found and closes), then strom mode archive" });
    // research on with no agent here, as the menu's "switch research on": the agent first — a person at the terminal
    // gets one offered; none got (or nobody here to get one), the archive stays as it was, nothing written, said why
    let asked: boolean | undefined;
    if (to === "research" && !agentReady(ctx, tree.config)) {
      const later = { text: ui(lang, "ui.mode.later"), data: { mode: now, state, changed: false, agentHere: false } };
      if (!ctx.interactive || isAgent(ctx.env) || tree.dryRun) return later;
      const { main } = await import("../cli/main.ts");
      const run = (argv: string[], quiet?: boolean) => main(argv, quiet ? { ...ctx.io, stdout: () => undefined } : ctx.io, ctx.env, tree.root);
      const got = await agentFirst(ctx, run, lang, tree.root);
      if (!got.ready) return { ...later, text: "" };
      asked = got.asked;
    }
    ctx.requireHuman(
      to === "archive" ? "Make this research a Strom archive (its tasks put aside)?" : "Switch research on (the tasks put aside back in the queue)?",
      `strom mode ${to}`,
      "mode",
      ui(lang, to === "archive" ? "ui.consent.mode.archive" : "ui.consent.mode.research", { name: tree.config.name }),
    );
    let moved: string[] = [];
    tree.withTreeLock(() => {
      moved = switchMode(tree, to as Mode).tasks;
    });
    // the agents' files of the tree: written for research, taken out of an archive; research on, the agents here know
    // strom in any folder too (an archive's setup taught none)
    const files = syncAgentFiles(tree);
    if (to === "research" && !tree.dryRun)
      for (const t of globalTargets(ctx.env).filter((x) => agentsHere(ctx.env).some((a) => a.id === x.agent))) installGlobal(t);
    if (files.length && !tree.dryRun) tree.withTreeLock(() => tree.commit(`Agent instructions: ${files.join(", ")}`, files));
    // the agent got here just now, its steps of the setup never asked: offered, as the menu does
    if (asked === false && agentStepsSkipped(ctx)) {
      ctx.io.stdout(ui(lang, "ui.mode.now.research", { n: moved.length }) + "\n");
      if (await ctx.confirm(ui(lang, "ui.mode.setup"), true)) {
        const { main } = await import("../cli/main.ts");
        await main(["setup", "--research"], ctx.io, ctx.env, tree.root);
      }
      return { text: "", data: { mode: to, changed: true, tasks: moved } };
    }
    return {
      // the sentence in the research's language (found on Windows: "T0001 put aside: the research is an archive")
      text: ui(lang, to === "archive" ? "ui.mode.now.archive" : "ui.mode.now.research", { n: moved.length }),
      data: { mode: to, changed: true, tasks: moved },
    };
  },
});

register({
  path: ["lang"],
  summary: "Show or change the research language of the current tree",
  group: "research",
  tree: true,
  description: "The agent talks to the user and writes research texts in this language. CLI output stays English.",
  args: [{ name: "code", description: "new language code, e.g. cs, en, de" }],
  examples: ["strom lang", "strom lang de"],
  run(ctx, { args }) {
    const tree = ctx.tree();
    if (args[0]) {
      const code = args[0].toLowerCase();
      if (!isValidLang(code)) throw new UsageError(`invalid language code "${args[0]}"`, { hint: "use a code like cs, en, de" });
      // Same as `strom config set lang <code> --for-tree`: logged, committed, agent files follow.
      setTreeSetting(ctx, "lang", code);
    }
    const lang = tree.config.lang;
    return { text: `${langName(lang)} (${lang})`, data: { lang, name: langName(lang) } };
  },
});

/**
 * A family tree's folder into the system's trash (its bridge stopped first), and the settings no longer pointing at
 * it: the tree worked on gone, the next one known is worked on now — never a menu with none chosen.
 */
export function forgetTree(ctx: Context, root: string, why: string): { followed: boolean; next?: string } {
  const followed = stopLive(root, why) !== "none";
  moveToTrash(root, ctx.env, path.basename(root));
  const cfg = ctx.settings.config;
  if (cfg.extraTrees) cfg.extraTrees = cfg.extraTrees.filter((r) => path.resolve(r) !== path.resolve(root));
  // taken away on purpose: never said to be missing (moved?)
  if (cfg.seenTrees) cfg.seenTrees = cfg.seenTrees.filter((s) => path.resolve(s.root) !== path.resolve(root));
  repointKept(cfg, (r) => (path.resolve(r) === path.resolve(root) ? undefined : r));
  let next: string | undefined;
  if (cfg.currentTree && path.resolve(cfg.currentTree) === path.resolve(root)) {
    const left = ctx.knownTrees().filter((k) => path.resolve(k.root) !== path.resolve(root));
    if (left.length) {
      cfg.currentTree = left[0]!.root;
      next = left[0]!.name;
    } else delete cfg.currentTree;
  }
  ctx.settings.save();
  return { followed, ...(next ? { next } : {}) };
}
