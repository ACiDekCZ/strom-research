import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { World, hasGit, readJsonFile } from "../helpers.ts";
import { VERSION } from "../../src/core/tree.ts";

test("orientation before setup points to setup", async () => {
  const w = new World();
  const r = await w.ok([]);
  // In the user's language (the tests run in Czech): they watch it in the agent's session.
  assert.match(r.out, /dál\s+strom setup --yes --lang/);
  assert.match(r.out, /řekni to uživateli/);
  assert.match((await w.ok(["--lang", "en"])).out, /next\s+strom setup --yes --lang[^\n]*\n\s+\(strom is not set up yet: this creates .* \(tell the user/);
  const j = (await w.ok(["--json"])).json;
  assert.match(j.next.command, /^strom setup --yes --lang /);
  // A person at a terminal is asked instead.
  assert.equal((await w.ok(["--json"], { tty: true })).json.next.command, "strom setup");
  w.cleanup();
});

test("no TTY: a missing home is a needs-input result (exit 3), never a prompt", async () => {
  const w = new World();
  const r = await w.run(["init", "Novákovi", "--json"]);
  assert.equal(r.code, 3);
  assert.equal(r.json.status, "needs-input");
  assert.equal(r.json.needs[0].key, "home");
  assert.match(r.json.needs[0].set, /strom setup --home/);
  w.cleanup();
});

test("setup --yes uses the suggested home under Documents and creates shared folders", async () => {
  const w = new World();
  const r = await w.ok(["setup", "--yes", "--json"]);
  assert.equal(r.json.home, w.home);
  assert.equal(r.json.shared, path.join(w.home, "shared"));
  assert.equal(r.json.lang, "cs");
  for (const d of ["media", "catalog", "tools", "cache", "inbox"]) assert.ok(fs.existsSync(path.join(w.home, "shared", d)), d);
  assert.equal(readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json")).home, w.home);
  w.cleanup();
});

/** A PATH with git and the given fake agent CLIs only — what is installed is up to the test. */
function pathWith(w: World, agents: string[]): string {
  const bin = path.join(w.dir, "bin");
  fs.mkdirSync(bin, { recursive: true });
  const git = spawnSync(process.platform === "win32" ? "where" : "which", ["git"], { encoding: "utf8" }).stdout.split(/\r?\n/)[0]!.trim();
  if (git && !fs.existsSync(path.join(bin, path.basename(git)))) fs.symlinkSync(git, path.join(bin, path.basename(git)));
  for (const a of agents) fs.writeFileSync(path.join(bin, a), "#!/bin/sh\nexit 0\n", { mode: 0o755 });
  return bin;
}

test("the setup wizard: the user's language, Enter takes the suggestion, agents learn about strom", { skip: !hasGit || process.platform === "win32" }, async () => {
  const w = new World();
  w.env.PATH = pathWith(w, ["claude"]);
  // language, folder (Enter), model (Enter = Opus), what the agent may do (Enter = on its own), no shortcut
  const r = await w.ok(["setup"], { answers: ["cs", "", "", "", "", "", "n"] });
  assert.match(r.out, /Strom výzkum – úvodní nastavení/);
  assert.match(r.out, /✓ AI agent: Claude Code/);
  assert.match(r.out, /Opus – nejlépe čte staré rukopisy/);
  assert.match(r.out, /✓ Claude Code teď strom zná v jakékoli složce/);
  const cfg = readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json"));
  assert.equal(cfg.home, w.home);
  assert.equal(cfg.lang, "cs");
  assert.equal(cfg.agent, "claude");
  assert.equal(cfg.models.claude.lead, "opus");
  assert.equal(cfg.agentPermissions, "auto");
  const skill = fs.readFileSync(path.join(w.env.HOME!, ".claude", "skills", "strom", "SKILL.md"), "utf8");
  assert.match(skill, /^---\nname: strom\ndescription: /);
  // Again: every answer pre-filled with the current value; Enter keeps it.
  const again = await w.ok(["setup"], { answers: ["", "", "", "", "", "", "n"] });
  assert.match(again.out, /Nastavení – Enter ponechá současnou hodnotu/);
  assert.equal(readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json")).models.claude.lead, "opus");
  w.cleanup();
});

test("the setup wizard: the history of the places — the first setup suggests it on, sometimes; an older setup never asked stays off on Enter; run again, how often (the person's choice); nothing asked without a terminal", { skip: !hasGit || process.platform === "win32" }, async () => {
  const w = new World();
  w.env.PATH = pathWith(w, ["claude"]);
  const config = () => readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json"));
  // language, folder, research, model, effort, stories, who decides the hypotheses, level, add-ons, history (Enter: sometimes), no shortcut, no app
  const r = await w.ok(["setup"], { answers: ["cs", "", "", "", "", "", "", "", "", "", "n", "3"] });
  assert.match(r.out, /Hledat i události dějin v místech předků[^\n]*Jak často:\n {2}\[1\] {2}občas – zhruba každé 5\. sezení \(výchozí\)\n {2}\[2\] {2}zřídka – zhruba každé 10\. sezení\n {2}\[3\] {2}jen když rodinný výzkum nemá co dělat\n {2}\[4\] {2}vypnuto – dějiny se nehledají\n\nVolba \(Enter = 1[^)]*\):/u);
  assert.doesNotMatch(r.out.slice(r.out.indexOf("Hledat i události dějin"), r.out.indexOf("Volba (Enter = 1", r.out.indexOf("Hledat i události dějin"))), /(^|[^\p{L}])(vy|váš|ty|tvůj|experiment|pokus)([^\p{L}]|$)/iu);
  assert.equal(config().experimentsHistory, "on");
  assert.equal(config().experimentsHistoryPace, "sometimes");
  // asked here: the menu's question after an update never comes for it (K1.6)
  assert.ok(config().historyAsked, "the answer kept");
  // an installation set up before (history never decided): Enter keeps it off — nothing turns on by itself
  const older = config();
  delete older.experimentsHistory;
  delete older.experimentsHistoryPace;
  fs.writeFileSync(path.join(w.env.STROM_CONFIG_DIR!, "config.json"), JSON.stringify(older, null, 2));
  const before = await w.ok(["setup"], { answers: ["", "", "", "", "", "", "", "", "", "", "n"] });
  assert.match(before.out, /vypnuto – dějiny se nehledají\n\n {2}\[0\] {2}Nechat, jak je\n\nVolba \(Enter = 4[^)]*\):/u);
  assert.equal(config().experimentsHistory, undefined);
  // run again: rare — on, at that pace
  await w.ok(["setup"], { answers: ["", "", "", "", "", "", "", "", "", "2", "n"] });
  assert.equal(config().experimentsHistory, "on");
  assert.equal(config().experimentsHistoryPace, "rare");
  // and again: what is now suggested, Enter keeps it
  const kept = await w.ok(["setup"], { answers: ["", "", "", "", "", "", "", "", "", "", "n"] });
  assert.match(kept.out, /Volba \(Enter = 2[^)]*\):/u);
  assert.equal(config().experimentsHistory, "on");
  // no terminal (setup --yes, an agent): nothing of it
  const v = new World();
  v.env.PATH = pathWith(v, ["claude"]);
  const quiet = await v.ok(["setup", "--yes"]);
  assert.doesNotMatch(quiet.out, /dějin/u);
  assert.equal(readJsonFile(path.join(v.env.STROM_CONFIG_DIR!, "config.json")).experimentsHistory, undefined);
  // a first setup: nothing new to tell after an update — the menu never asks it as news (in the settings from the start)
  assert.ok(readJsonFile(path.join(v.env.STROM_CONFIG_DIR!, "config.json")).historyAsked, "a new installation: no question after an update");
  // set up before strom had it, the setup run again without its wizard: still never asked — the menu asks once
  const vfile = path.join(v.env.STROM_CONFIG_DIR!, "config.json");
  const was = readJsonFile(vfile);
  delete was.historyAsked;
  fs.writeFileSync(vfile, JSON.stringify(was, null, 2));
  await v.ok(["setup", "--yes"]);
  assert.equal(readJsonFile(vfile).historyAsked, undefined, "set up before: the menu asks once");
  v.cleanup();
  w.cleanup();
});

test("installed from the Strom app, the research kept as an archive (no AI): no agent taught, none named — switching research on teaches them", { skip: !hasGit || process.platform === "win32" }, async () => {
  const w = new World();
  w.env.PATH = pathWith(w, ["claude"]);
  w.env.STROM_FROM_APP = "SW5zdGFsbGVkLWZyb20tdGhlLWFwcC1tYXJrLTAwMDM";
  w.env.STROM_APP_URL = "https://beta.stromapp.info/run/";
  // language, folder (Enter), an archive (1), no shortcut, no links
  const r = await w.ok(["setup"], { answers: ["cs", "", "1", "n", "n", "n"] });
  // (the question names the agent here; after the choice nothing of one)
  assert.doesNotMatch(r.out.slice(r.out.indexOf("Vybrat")), /strom zná v jakékoli složce|Claude Code/, r.out);
  assert.ok(!fs.existsSync(path.join(w.env.HOME!, ".claude", "skills", "strom", "SKILL.md")), "no agent taught");
  // research switched on, by the person: the agents here know strom in any folder
  delete w.env.STROM_FROM_APP;
  await w.ok(["init", "Dvořákovi", "--mode", "archive"]);
  await w.ok(["mode", "research"], { tty: true, answers: ["a"], cwd: w.treeDir("Dvořákovi") });
  assert.ok(fs.existsSync(path.join(w.env.HOME!, ".claude", "skills", "strom", "SKILL.md")));
  w.cleanup();
});

test("installed from the Strom app on the beta channel (B1): the app's beta is what it opens anyway — no setting kept; stromapp.info's line keeps stromapp.info", { skip: !hasGit || process.platform === "win32" }, async () => {
  for (const [line, kept] of [["https://beta.stromapp.info/run/", undefined], [undefined, "https://stromapp.info/run/"]] as const) {
    const w = new World();
    w.env.PATH = pathWith(w, ["claude"]);
    w.env.STROM_CHANNEL = "beta";
    w.env.STROM_FROM_APP = "SW5zdGFsbGVkLWZyb20tdGhlLWFwcC1tYXJrLTAwMDM";
    if (line) w.env.STROM_APP_URL = line;
    await w.ok(["setup"], { answers: ["cs", "", "1", "n", "n", "n"] });
    assert.equal(readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json")).stromAppUrl, kept, `the line of ${line ?? "stromapp.info"}`);
    delete w.env.STROM_FROM_APP;
    delete w.env.STROM_APP_URL;
    assert.equal((await w.ok(["app", "--json"])).json.url, line ?? "https://stromapp.info/run/");
    // back on the releases: the line of the app's beta leaves the default, stromapp.info's
    delete w.env.STROM_CHANNEL;
    assert.equal((await w.ok(["app", "--json"])).json.url, "https://stromapp.info/run/");
    w.cleanup();
  }
});

test("the setup wizard of an isolated installation (trying a version) offers no Strom app, no links and no shortcut: they are the person's own strom's", { skip: !hasGit || process.platform === "win32" }, async () => {
  const w = new World();
  w.env.PATH = pathWith(w, ["claude"]);
  const own = await w.ok(["setup"], { answers: ["cs", "", "", "", "", "", "n"] });
  assert.match(own.out, /Používat ji\?/, "the person's own strom asks");
  const v = new World();
  v.env.PATH = pathWith(v, ["claude"]);
  v.env.STROM_ISOLATED = "1";
  const r = await v.ok(["setup"], { answers: ["cs", "", "", "", "n", "", "", ""] });
  assert.doesNotMatch(r.out, /Používat ji\?|Dovolit aplikaci Strom spouštět výzkum/);
  // nothing on the desktop, nothing asked of it (found on Windows: asked, while doctor said none on purpose)
  assert.doesNotMatch(r.out, /zástupce/);
  assert.equal(readJsonFile(path.join(v.env.STROM_CONFIG_DIR!, "config.json")).stromApp, undefined);
  // doctor says so too: the app not used on purpose — nothing to put right
  const app = (await v.run(["doctor", "--json"])).json.checks.find((c: { name: string }) => c.name === "app");
  assert.deepEqual([app.status, app.detail, app.fix], ["ok", "izolovaná instalace: úmyslně se nepoužívá", undefined]);
  w.cleanup();
  v.cleanup();
});

test("installed again over settings kept from before (strom uninstall keeps them): what the setup put here is looked over — the agents taught again, the shortcut offered", { skip: !hasGit || process.platform === "win32" }, async () => {
  const w = new World();
  w.env.PATH = pathWith(w, ["claude"]);
  await w.ok(["setup", "--yes"]);
  // uninstalled: the agents forgot strom, the shortcut is gone — the settings stayed
  await w.ok(["agents", "uninstall"]);
  const desktop = path.join(w.env.HOME!, "Desktop");
  fs.rmSync(desktop, { recursive: true, force: true });
  const skill = path.join(w.env.HOME!, ".claude", "skills", "strom", "SKILL.md");
  assert.ok(!fs.existsSync(skill));
  // the installer starts strom: no setup (the settings are there), but what is missing is put back
  w.env.STROM_INSTALLER = "1";
  const r = await w.run([], { tty: true, answers: ["a"] });
  assert.ok(fs.existsSync(skill), "Claude Code knows strom again");
  assert.match(r.out, /Claude Code teď strom zná v jakékoli složce/);
  assert.match(r.out, /zástupce/i);
  assert.ok(fs.existsSync(desktop) && fs.readdirSync(desktop).some((f) => /strom/i.test(f)), "the shortcut is back");
  w.cleanup();
});

test("the setup wizard: several agents — the user picks; full needs a second yes", { skip: !hasGit || process.platform === "win32" }, async () => {
  const w = new World();
  w.env.PATH = pathWith(w, ["claude", "codex"]);
  // language, folder, agent 2 (Codex in the terminal), its model: 3 the agent's own (a word on the model), its effort 1
  // (medium), no stories, who decides the hypotheses (Enter), level 3 (full) — then "no" to the warning, no shortcut
  const r = await w.ok(["setup"], { answers: ["en", "", "", "2", "3", "1", "2", "", "3", "n", "", "n"] });
  assert.match(r.out, /Which model should do the research in OpenAI Codex CLI\?/);
  assert.match(r.out, /Which AI agent, and where to talk with it\?\n {2}\[1\] {2}Claude Code — in the terminal {2,}for experienced users\n {2}\[2\] {2}OpenAI Codex CLI — in the terminal/);
  assert.match(r.out, /The research needs a strong model .* in OpenAI Codex CLI, choose its best model/);
  assert.match(r.out, /Should the agent also write stories of the ancestors/);
  assert.match(r.out, /The agent will be able to run any program/);
  const cfg = readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json"));
  assert.equal(cfg.agent, "codex");
  assert.equal(cfg.agentPermissions, "auto", "no second yes: the level stays");
  assert.equal(cfg.stories, "no");
  assert.deepEqual(cfg.models, { codex: { effort: "medium" } }, "the effort kept for Codex, its own model");
  assert.match(fs.readFileSync(path.join(w.env.HOME!, ".codex", "AGENTS.md"), "utf8"), /strom: begin/);
  w.cleanup();
});

test("the setup wizard: no agent — install one, the guide, or only an archive for now; said impersonally", { skip: !hasGit || process.platform === "win32" }, async () => {
  const w = new World();
  w.env.PATH = pathWith(w, []);
  // language, folder, "show me which agents there are", level, no shortcut
  const r = await w.ok(["setup"], { answers: ["cs", "", "2", "", "n"] });
  assert.match(r.out, /Na tomto počítači není AI agent – výzkum v matrikách a archivech se dělá s ním\./);
  assert.match(r.out, /AI agent se instaluje podle návodu: https:\/\/stromapp\.info\/research\/\?lang=cs#agents/);
  assert.doesNotMatch(r.out, /Nenašel jsem|znovu spustit/);
  assert.doesNotMatch(r.out, /Který model/, "no agent: no model question");
  w.cleanup();
});

test("set up by an agent: that agent is the user's default, not the first one installed", async () => {
  const w = new World();
  w.env.PATH = pathWith(w, ["claude", "agy"]);
  w.env.ANTIGRAVITY_AGENT = "1";
  await w.ok(["setup", "--yes", "--lang", "cs"]);
  assert.equal(readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json")).agent, "antigravity");
  w.cleanup();
});

test("setup without a terminal: flags; shared data can be separated", async () => {
  const w = new World();
  const big = path.join(w.dir, "big disk");
  await w.ok(["setup", "--yes", "--shared", big, "--lang", "de"]);
  const where = (await w.ok(["config", "where", "--json"])).json.settings;
  const get = (k: string) => where.find((s: any) => s.key === k);
  assert.equal(get("home").value, w.home);
  assert.equal(get("shared").value, big);
  assert.equal(get("trees").value, w.home);
  assert.equal(get("lang").value, "de");
  w.cleanup();
});

test("config set/get and env override", async () => {
  const w = new World();
  await w.ok(["setup", "--yes"]);
  await w.ok(["config", "set", "lang", "pl"]);
  assert.equal((await w.ok(["config", "get", "lang"])).out.trim(), "pl");
  w.env.STROM_LANG = "sk";
  const j = (await w.ok(["config", "get", "lang", "--json"])).json;
  assert.deepEqual([j.value, j.source], ["sk", "env"]);
  assert.equal((await w.run(["config", "set", "colour", "x"])).code, 2);
  w.cleanup();
});

test("config unset says what holds now: a default where there is one, else once that nothing is set (never \"(unset) (unset)\")", async () => {
  const w = new World();
  await w.ok(["setup", "--yes"]);
  // the settings with nothing in their place: none but these (each read as "nobody said": the agent's own, noticed, …)
  const none = ["model.vision", "model.text", "model.cheap", "model.effort", "run.gate", "browser.name", "main.person", "strom.version", "agent.where", "strom.app", "app.browser"];
  const rows = (await w.ok(["config", "where", "--json"])).json.settings as { key: string; value?: unknown; source: string }[];
  const unset = rows.filter((r) => r.value === undefined).map((r) => r.key);
  assert.deepEqual(unset.filter((k) => !none.includes(k)), [], `a default missing in config where: ${unset.join(", ")}`);
  for (const r of rows.filter((r) => r.value === undefined)) assert.equal(r.source, "unset", r.key);
  // with a default: the default
  await w.ok(["config", "set", "stories", "no"]);
  assert.equal((await w.ok(["config", "unset", "stories"])).out.trim(), "stories unset — now yes (default)");
  await w.ok(["config", "set", "excerpts.quality", "sharp"]);
  assert.equal((await w.ok(["config", "unset", "excerpts.quality"])).out.trim(), "excerpts.quality unset — now normal (default)");
  // without: said once
  await w.ok(["config", "set", "agent.where", "terminal"]);
  const where = await w.ok(["config", "unset", "agent.where"]);
  assert.equal(where.out.trim(), "agent.where unset — nothing set now");
  assert.doesNotMatch(where.out, /\(unset\)/u);
  w.cleanup();
});

test("init creates a git-backed tree; orientation then shows it", { skip: !hasGit }, async () => {
  const w = new World();
  await w.ok(["setup", "--yes"]);
  const r = await w.ok(["init", "Novákovi", "--json"]);
  const root = w.treeDir("Novákovi");
  assert.equal(r.json.root, root);
  assert.ok(fs.existsSync(path.join(root, ".git")));
  assert.equal(readJsonFile(path.join(root, "strom.json")).lang, "cs");
  const log = spawnSync("git", ["log", "--oneline"], { cwd: root, encoding: "utf8" }).stdout;
  assert.match(log, /Create tree "Novákovi"/);
  // From anywhere: the only tree is found automatically.
  const o = (await w.ok(["--json"])).json;
  assert.equal(o.tree.name, "Novákovi");
  assert.match(o.next.command, /research new/);
  w.cleanup();
});

test("init refuses a non-empty folder; trees lists every tree; --tree selects by name", { skip: !hasGit }, async () => {
  const w = new World();
  await w.ok(["setup", "--yes"]);
  await w.ok(["init", "Novákovi"]);
  assert.equal((await w.run(["init", "Novákovi"])).code, 2);
  const outside = path.join(w.dir, "elsewhere", "Dvořákovi");
  await w.ok(["init", "Dvořákovi", "--dir", outside]);
  const trees = (await w.ok(["trees", "--json"])).json.trees.map((t: any) => t.name).sort();
  assert.deepEqual(trees, ["Dvořákovi", "Novákovi"]);
  // Two trees and not inside one: strom asks which (usage error), --tree picks.
  assert.equal((await w.run(["status"])).code, 2);
  const s = (await w.ok(["status", "--tree", "dvorakovi", "--json"])).json;
  assert.equal(s.tree.root, outside);
  w.cleanup();
});

test("lang shows and changes the tree's research language", { skip: !hasGit }, async () => {
  const w = new World();
  await w.withTree();
  assert.match((await w.ok(["lang"])).out, /Czech \(cs\)/);
  await w.ok(["lang", "de"]);
  assert.equal(readJsonFile(path.join(w.cwd, "strom.json")).lang, "de");
  assert.match((await w.ok(["guide"])).out, /research language of this tree is German/);
  w.cleanup();
});

test("doctor reports git and missing home with a fix", async () => {
  const w = new World();
  const r = await w.run(["doctor", "--json"]);
  const home = r.json.checks.find((c: any) => c.name === "home");
  assert.equal(home.status, "fail");
  assert.equal(home.fix, "strom setup");
  assert.equal(r.code, 1);
  w.cleanup();
});

test("doctor: no agent strom knows — missing for a person at a terminal, fine when another agent or program runs strom", async () => {
  const w = new World();
  w.env.PATH = pathWith(w, []);
  await w.ok(["setup", "--yes"]);
  const person = (await w.run(["doctor", "--json"], { tty: true })).json.checks.find((c: any) => c.name === "agent");
  assert.equal(person.status, "fail");
  // an agent strom knows by its marks, at a terminal too (Grok Bot: Cursor's platform)
  w.env.CURSOR_AGENT = "1";
  assert.equal((await w.run(["doctor", "--json"], { tty: true })).json.checks.find((c: any) => c.name === "agent").status, "ok");
  delete w.env.CURSOR_AGENT;
  // (a bot on its own server, e.g. Grok Bot: no terminal of a person, no agent strom knows)
  const bot = (await w.run(["doctor", "--json"])).json.checks.find((c: any) => c.name === "agent");
  assert.equal(bot.status, "ok");
  assert.match(JSON.stringify(bot), /jiný agent nebo program/);
  w.cleanup();
});

test("doctor --fix: what strom can put right, each with the user's yes — here, or in a window for an agent's user", { skip: !hasGit || process.platform === "win32" }, async () => {
  const w = new World();
  w.env.PATH = pathWith(w, ["claude"]);
  await w.ok(["setup", "--yes"]);
  // The agents forgot strom, no shortcut: yes to the shortcut, no to the Strom app.
  await w.ok(["agents", "uninstall"]);
  const before = await w.run(["doctor", "--json"]);
  assert.equal(before.json.checks.find((c: any) => c.name === "knows").fix, "strom doctor --fix");
  const r = await w.run(["doctor", "--fix"], { tty: true, answers: ["a", "n"] });
  assert.match(r.out, /Claude Code teď strom zná v jakékoli složce/);
  assert.match(r.out, /Zástupce: /);
  assert.ok(fs.existsSync(path.join(w.env.HOME!, ".claude", "skills", "strom", "SKILL.md")));
  const after = (await w.run(["doctor", "--json"])).json.checks;
  assert.equal(after.find((c: any) => c.name === "knows").status, "ok");
  assert.equal(after.find((c: any) => c.name === "shortcut").status, "ok");

  // No git: the agent is told first; its user answers in a window (here: no — nothing is installed).
  w.env.STROM_GIT = path.join(w.dir, "no git");
  w.env.CLAUDECODE = "1";
  const o = await w.ok(["--json"]);
  // Linux: the package manager's command, sudo the user's (core/deps.ts) — strom installs nothing there itself
  if (process.platform === "linux") assert.match(o.json.next.command, /^sudo \S+ (install|-S) git$/u);
  else assert.equal(o.json.next.command, "strom doctor --fix");
  const d = await w.run(["doctor", "--fix", "--json"], { dialog: false });
  assert.equal(d.code, 1);
  assert.equal(d.json.checks.find((c: any) => c.name === "git").status, "fail");
  // Yes in the window: Apple's installer is opened (not in a test) and the user finishes it there; Linux has no window
  // — the command said instead
  const y = await w.run(["doctor", "--fix"], { dialog: true });
  if (process.platform === "linux") assert.match(y.out, /Nainstalovat ho příkazem: sudo /u, y.out);
  else assert.match(y.out, /Dokončit instalaci v okně systému/);
  w.cleanup();
});

test("the real entry point runs as a process — from the sources never as a first run against the person's own settings", () => {
  const w = new World();
  const cli = path.join(import.meta.dirname, "..", "..", "src", "cli.ts");
  // a set-up person (their home folder for the research), their settings where strom keeps them by default
  const { STROM_CONFIG_DIR: dir, ...env } = w.env;
  const r0 = spawnSync(process.execPath, [cli, "setup", "--home", path.join(w.dir, "Strom"), "--yes"], { encoding: "utf8", env: { ...env, STROM_CONFIG_DIR: dir! } });
  assert.equal(r0.status, 0, r0.stderr);
  const own = path.join(env.HOME!, ...(process.platform === "win32" ? ["AppData", "Roaming"] : [".config"]), "strom");
  fs.mkdirSync(own, { recursive: true });
  // …last run by an older strom
  const { lastVersion: _v, ...was } = JSON.parse(fs.readFileSync(path.join(dir!, "config.json"), "utf8"));
  fs.writeFileSync(path.join(own, "config.json"), JSON.stringify({ ...was, lastVersion: "1.0.0" }, null, 2));
  const before = fs.readFileSync(path.join(own, "config.json"), "utf8");
  const r = spawnSync(process.execPath, [cli, "commands", "--json"], { encoding: "utf8", env });
  assert.equal(r.status, 0, r.stderr);
  assert.ok(JSON.parse(r.stdout).commands.length > 10);
  assert.equal(fs.readFileSync(path.join(own, "config.json"), "utf8"), before, "no lastVersion claimed in the person's settings by a strom run from the sources");
  w.cleanup();
});

test("agent choice: flag > STROM_AGENT > tree > user > default", { skip: !hasGit }, async () => {
  const w = new World();
  await w.withTree();
  const get = async (args: string[] = []) => (await w.ok(["config", "get", "agent", "--json", ...args])).json;
  assert.deepEqual([(await get()).value, (await get()).source], ["claude", "config"]); // setup stored the default
  await w.ok(["agents", "use", "codex"]);
  assert.equal((await get()).value, "codex");
  await w.ok(["agents", "use", "antigravity", "--for-tree"]);
  assert.deepEqual([(await get()).value, (await get()).source], ["antigravity", "tree"]);
  w.env.STROM_AGENT = "claude";
  assert.deepEqual([(await get()).value, (await get()).source], ["claude", "env"]);
  assert.deepEqual([(await get(["--agent", "codex"])).value, (await get(["--agent", "codex"])).source], ["codex", "flag"]);
  assert.equal((await w.run(["agents", "use", "nonsense"])).code, 2);
  assert.equal((await w.run(["config", "set", "agent", "nonsense"])).code, 2);
  w.cleanup();
});

test("each agent gets delegation rules for its kind; models per tier are configurable", { skip: !hasGit }, async () => {
  const w = new World();
  await w.withTree();
  const claude = fs.readFileSync(path.join(w.cwd, "CLAUDE.md"), "utf8");
  assert.match(claude, /Use the Agent tool for subagents/);
  assert.match(claude, /handwriting.*`strom-scan-reader`, on your own model — never cheaper/);
  assert.match(claude, /About six scans \(images B…:n\) per delegate, four views each/);
  // AGENTS.md is read by every agent — the same whichever is the default, since several may work
  // here side by side: nothing Claude-specific, reading rules for those without subagents — a range browsed by strom
  // read for every agent, also one with sub-agents of its own (they cost about three times as much on a range).
  let agents = fs.readFileSync(path.join(w.cwd, "AGENTS.md"), "utf8");
  assert.doesNotMatch(agents, /Delegating work/);
  assert.match(agents, /Browsing a book, an index or a range of images goes to `strom read`\n\(`strom read B0001 --images 40-69 --question "…"`\), also for an agent with\nsub-agents of its own/);
  assert.match(claude, /`strom read` and not subagents of your own for a range: about a third of\n {2}their cost on the same images, every reading kept/);
  assert.match(claude, /\| browsing handwriting: a book, an index, a range of images \| `strom read` \(its readers on the model for handwriting\) — not a subagent of yours \|/);
  assert.match(agents, /no pipes/);
  assert.match(agents, /Reading scans \(Codex, Antigravity, OpenCode, Grok\)/);
  assert.match(agents, /batches of about six/);
  assert.match(claude, /not the way "Reading scans" in AGENTS\.md says/);
  await w.ok(["agents", "use", "codex", "--for-tree"]);
  assert.equal(fs.readFileSync(path.join(w.cwd, "AGENTS.md"), "utf8"), agents, "the default agent changes nothing in it");
  // Settings changed for the tree are committed with the agent files: nothing left dirty.
  assert.equal(spawnSync("git", ["status", "--porcelain"], { cwd: w.cwd, encoding: "utf8" }).stdout, "");
  await w.ok(["agents", "use", "claude", "--for-tree"]);
  const cfgFile = path.join(w.env.STROM_CONFIG_DIR!, "config.json");
  const cfg = readJsonFile(cfgFile);
  cfg.models = { claude: { text: "sonnet-custom" } };
  fs.writeFileSync(cfgFile, JSON.stringify(cfg));
  await w.ok(["agents", "sync"]);
  assert.match(fs.readFileSync(path.join(w.cwd, "CLAUDE.md"), "utf8"), /`sonnet-custom`/);
  const list = (await w.ok(["agents", "list", "--json"])).json;
  assert.equal(list.agents.find((a: any) => a.id === "claude").models.text, "sonnet-custom");
  w.cleanup();
});

test("a new version: seen at most once a day, said by strom, the menu and doctor; strom update, or npm's way", { skip: !hasGit || process.platform === "win32" }, async () => {
  const w = new World();
  await w.withTree();
  const release = path.join(w.dir, "release");
  fs.mkdirSync(release);
  fs.writeFileSync(path.join(release, "VERSION"), "9.9.9\n");
  w.env.STROM_DOWNLOAD_BASE = `file://${release}`;
  w.env.STROM_UPDATES = "check";
  const o = await w.ok([]);
  assert.match(o.out, /aktualizace\s+vyšla 9\.9\.9 \(tato je \d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?\) – řekni to uživateli; strom update/);
  assert.equal((await w.ok(["--json"])).json.update, "9.9.9");
  // Asked once: the answer is kept for a day.
  const cfg = readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json"));
  assert.equal(cfg.updateCheck.latest, "9.9.9");
  fs.writeFileSync(path.join(release, "VERSION"), "9.9.10\n");
  assert.equal((await w.ok(["--json"])).json.update, "9.9.9", "not asked again within a day");
  assert.match((await w.ok(["update", "--check"])).out, /Vyšla nová verze: 9\.9\.10/);
  assert.match((await w.ok(["update"])).out, /běží ze zdrojáků: git pull/, "run from sources: git's way");
  // what to do right after the detail, never padded to another check's long detail (found on Mac: hundreds of spaces)
  assert.match((await w.run(["doctor"])).out, /nová verze\s+vyšla 9\.9\.10 {2}→ strom update\n/);
  // The menu offers it.
  const said = /Vyšla nová verze stromu: 9\.9\.10 – aktualizovat ji jde v Nastavení \(volba (\d)\) → Údržba\./.exec((await w.ok([], { tty: true, answers: ["0"] })).out);
  assert.ok(said, "said above the menu, with where");
  // the settings' maintenance (8) says it on its line, its own item 3 takes it
  const menu = (await w.ok([], { tty: true, answers: [said[1]!, "8", "0", "0", "0"] })).out;
  assert.match(menu, /Nastavení \(na tomto počítači\)\n[\s\S]* {2}\[8\] {2}Údržba {2,}je nová verze 9\.9\.10 {2,}kontrola instalace, místo na disku, opravy, zálohy\n {2}\[9\] {2}Nápověda {2,}příkazy pro člověka\n\n {2}\[0\] {2}Zpět/);
  assert.match(menu, /› Údržba\n\n {2}\[1\] {2}Kontrola instalace\n {2}\[2\] {2}Místo na disku[^\n]*\n {2}\[3\] {2}Opravy stromu\n {2}\[4\] {2}Aktualizovat strom na 9\.9\.10\n {2}\[5\] {2}Co zálohovat[^\n]*\n {2}\[6\] {2}Nahlásit problém[^\n]*\n\n {2}\[0\] {2}Zpět/);
  // Off: never asked, never said.
  await w.ok(["config", "set", "updates", "off"]);
  delete w.env.STROM_UPDATES;
  assert.equal((await w.ok(["--json"])).json.update, undefined);
  w.cleanup();
});

test("strom update with no release list to reach says what to do in the person's language — never an English hint under a Czech sentence; a program reads the English and the code (B-4)", { skip: !hasGit }, async () => {
  const w = new World();
  await w.ok(["setup", "--yes"]);
  w.env.STROM_DOWNLOAD_BASE = `file://${path.join(w.dir, "no release here")}`;
  const cs = await w.run(["update"]);
  assert.notEqual(cs.code, 0);
  assert.equal(cs.err, "chyba: nepodařilo se zjistit nejnovější verzi stromu\n→ zkontrolovat připojení k síti – nebo spustit instalátor znovu\n");
  const de = await w.run(["update"], { env: { STROM_LANG: "de" } });
  assert.match(de.err, /→ die Netzwerkverbindung prüfen – oder das Installationsprogramm erneut ausführen\n$/);
  assert.doesNotMatch(de.err, /network|installer/);
  const en = await w.run(["update"], { env: { STROM_LANG: "en" } });
  assert.match(en.err, /: the newest version of strom could not be learned\n→ check the network — or run the installer again\n$/);
  const json = (await w.run(["update", "--json"])).json;
  assert.deepEqual([json.code, json.message, json.hint], ["update.unknown", "the newest version of strom could not be learned", "check the network — or run the installer again"]);
  w.cleanup();
});

test("installed from the Strom app with an agent here: the research with it is suggested (Enter), an archive the other choice; no agent: an archive, nothing asked", { skip: !hasGit || process.platform === "win32" }, async () => {
  const mark = "SW5zdGFsbGVkLWZyb20tdGhlLWFwcC1tYXJrLTAwMDE";
  const config = (w: World) => readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json"));
  // Enter: with the agent
  const a = new World();
  a.env.PATH = pathWith(a, ["claude"]);
  a.env.STROM_FROM_APP = mark;
  // language, folder, how to keep it (Enter), model, stories, what the agent may do, no shortcut, no links
  const r = await a.ok(["setup"], { answers: ["cs", "", "", "", "", "", "", "n", "n"] });
  assert.match(r.out, /Jak má výzkum tento rodokmen vést\?\n {2}\[1\] {2}Jako Archiv Stromu[^\n]*\n {2}\[2\] {2}Jako výzkum s agentem Claude Code[^\n]*\(doporučeno\)\n\nVolba \(Enter = 2[^)]*\):/);
  assert.doesNotMatch(r.out, /Bez agenta je nový výzkum archiv/);
  assert.equal(config(a).mode, undefined);
  assert.equal(config(a).agent, "claude");
  a.cleanup();
  // an archive, picked
  const b = new World();
  b.env.PATH = pathWith(b, ["claude"]);
  b.env.STROM_FROM_APP = mark;
  const s = await b.ok(["setup"], { answers: ["cs", "", "1", "n", "n"] });
  // the agent is here: nothing to install, the menu switches research on
  assert.match(s.out, /Nový výzkum je Archiv Stromu: .* Práce s agentem: první položka menu/);
  assert.equal(config(b).mode, "archive");
  // run again: an archive is what it is now — suggested, kept on Enter
  const again = await b.ok(["setup"], { answers: ["", "", "", "n"] });
  assert.match(again.out, /Volba \(Enter = 1[^)]*\):/);
  assert.equal(config(b).mode, "archive");
  b.cleanup();
});

test("the channel of the versions: --channel of strom update is never shown (help, strom commands, a hint); a beta channel asks GitHub's list and keeps its look apart; doctor says beta only on it", { skip: !hasGit || process.platform === "win32" }, async () => {
  const w = new World();
  await w.withTree();
  assert.doesNotMatch((await w.ok(["help", "update"])).out, /channel|beta/i);
  const listed = (await w.ok(["commands", "setup", "--json"])).json;
  // (its own version left out: the branch beta's sources are the beta's, scripts/beta-commit.ts)
  assert.doesNotMatch(JSON.stringify(listed).split(VERSION).join("<version>"), /channel|beta/i);
  const typo = await w.run(["update", "--chanel", "beta"]);
  assert.notEqual(typo.code, 0);
  assert.doesNotMatch(typo.err, /--channel/, "no hint of it");
  const bad = await w.run(["update", "--channel", "nightly"]);
  assert.notEqual(bad.code, 0);
  assert.match(bad.err, /--channel takes beta or stable/);
  // the releases: nothing of a beta anywhere
  const release = path.join(w.dir, "release");
  fs.mkdirSync(release);
  fs.writeFileSync(path.join(release, "VERSION"), "99.0.0\n");
  w.env.STROM_DOWNLOAD_BASE = `file://${release}`;
  w.env.STROM_UPDATES = "check";
  assert.doesNotMatch((await w.run(["doctor"])).out.split(VERSION).join("<version>"), /beta/i);
  assert.equal((await w.ok(["update", "--check", "--json"])).json.latest, "99.0.0");
  // the beta channel: GitHub's list (a file here), its newest by semver; its look kept apart from the releases'
  delete w.env.STROM_DOWNLOAD_BASE;
  const api = path.join(w.dir, "releases.json");
  fs.writeFileSync(api, JSON.stringify([{ tag_name: "v99.0.0-beta.2", draft: false }, { tag_name: "v99.0.0-beta.10", draft: false }, { tag_name: "v100.0.0", draft: true }]));
  Object.assign(w.env, { STROM_CHANNEL: "beta", STROM_RELEASES_API: api });
  assert.equal((await w.ok(["--json"])).json.update, "99.0.0-beta.10", "the releases' look is no beta's: asked again");
  const cfg = readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json"));
  assert.deepEqual([cfg.updateCheck.latest, cfg.updateCheck.channel], ["99.0.0-beta.10", "beta"]);
  assert.equal((await w.ok(["update", "--check", "--json"])).json.latest, "99.0.0-beta.10");
  assert.match((await w.run(["doctor"])).out, /beta verze/);
  // back on the releases: the beta's look is none for them
  w.env.STROM_CHANNEL = "stable";
  w.env.STROM_DOWNLOAD_BASE = `file://${release}`;
  assert.equal((await w.ok(["--json"])).json.update, "99.0.0");
  w.cleanup();
});

test("strom setup --yes says what it set up in the research's language, also when an agent or a script runs it (found on Windows: STROM_LANG=cs, \"Strom is set up.\")", async () => {
  const w = new World();
  const cs = await w.ok(["setup", "--yes"], { env: { STROM_LANG: "cs" } });
  assert.match(cs.out, /^Strom je nastavený\./);
  assert.match(cs.out, /\n {2}jazyk\s+čeština \(cs\)\n/);
  assert.match(cs.out, /\ndál\s+strom init "<název, např\. příjmení rodu>"/);
  assert.doesNotMatch(cs.out, /set up|language|next/);
  const en = await w.ok(["setup", "--yes", "--lang", "en"]);
  assert.match(en.out, /^Strom is set up\.\n {2}home/);
  assert.match(en.out, /\nnext\s+strom init "<tree name, e\.g\. the family surname>"/);
  w.cleanup();
});

test("a research a newer strom wrote keeps the settings of this computer readable: config get, config set, doctor say what they say there, the research untouched (found on Windows: config get home said nothing)", { skip: !hasGit }, async () => {
  const w = new World();
  await w.ok(["setup", "--yes"]);
  await w.ok(["init", "Zkouška"]);
  const root = w.treeDir("Zkouška");
  const file = path.join(root, "strom.json");
  fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(fs.readFileSync(file, "utf8")), schema: 99, migratedWith: "9.9.9" }, null, 2) + "\n");
  const before = fs.readFileSync(file, "utf8");
  for (const cwd of [root, w.dir]) {
    const home = await w.ok(["config", "get", "home", "--json"], { cwd });
    assert.equal(home.json.value, w.home);
    assert.equal((await w.ok(["config", "get", "lang", "--json"], { cwd })).json.value, "cs");
  }
  await w.ok(["config", "set", "run.minutes", "30"], { cwd: root });
  assert.equal((await w.ok(["config", "get", "run.minutes", "--json"], { cwd: root })).json.value, 30);
  const doctor = await w.run(["doctor", "--json"], { cwd: root });
  const line = doctor.json.checks.find((c: { name: string }) => c.name === "tree");
  assert.equal(line.status, "fail");
  assert.match(line.detail, /9\.9\.9/);
  assert.equal(line.fix, "strom update");
  assert.equal((await w.run(["config", "set", "run.minutes", "40", "--for-tree"], { cwd: root })).code, 1, "the research's own settings: never written");
  assert.equal(fs.readFileSync(file, "utf8"), before);
  w.cleanup();
});

test("a question in a window is said to wait there only when a window is shown: with dialogs off (or no desktop) strom update and the other askers answer at once as without a terminal (exit 4), saying nothing of a window", { skip: !hasGit || process.platform === "win32" }, async () => {
  const { VERSION } = await import("../../src/core/tree.ts");
  const { canShowDialog } = await import("../../src/core/dialog.ts");
  assert.equal(canShowDialog({ STROM_NO_DIALOG: "1" }, "darwin"), false);
  assert.equal(canShowDialog({}, "darwin"), true);
  assert.equal(canShowDialog({ PATH: "" }, "linux"), false, "no desktop");
  assert.equal(canShowDialog({ DISPLAY: ":0", PATH: "" }, "linux"), false, "no dialog tool");
  const w = new World();
  const tree = await w.withTree();
  const window = /okně systému|window of the system|Fenster des Systems/;
  // strom update of an installation (built from the sources), a newer release out
  const root = path.join(w.dir, "inst");
  const app = path.join(root, "app");
  const repo = path.resolve(import.meta.dirname, "..", "..");
  const built = spawnSync(process.execPath, [path.join(repo, "node_modules", "typescript", "bin", "tsc"), "-p", path.join(repo, "tsconfig.build.json"), "--outDir", path.join(app, "dist")], { encoding: "utf8" });
  assert.equal(built.status, 0, built.stdout + built.stderr);
  fs.symlinkSync(path.join(repo, "assets"), path.join(app, "assets"));
  fs.writeFileSync(path.join(app, "package.json"), JSON.stringify({ name: "strom-research", version: VERSION, type: "module" }));
  fs.writeFileSync(path.join(root, "install.json"), JSON.stringify({ launchers: [], node: "26.9.0", version: VERSION }));
  const release = path.join(w.dir, "release");
  fs.mkdirSync(release);
  fs.writeFileSync(path.join(release, "VERSION"), "99.0.0\n");
  fs.writeFileSync(path.join(release, "NODE_VERSION"), "26.9.0\n");
  // an installed strom reads the person's real home (never $HOME): isolated, it lists nothing in their settings
  const env = { ...w.env, STROM_DOWNLOAD_BASE: `file://${release}`, STROM_NODE_BASE: `file://${path.join(w.dir, "no-node")}`, STROM_UPDATES: "check", STROM_ISOLATED: "1" };
  for (const lang of ["cs", "en", "de"]) {
    const r = spawnSync(process.execPath, [path.join(app, "dist", "cli.js"), "update", "--json", "--lang", lang], { cwd: tree, env: env as NodeJS.ProcessEnv, encoding: "utf8" });
    assert.equal(r.status, 4, r.stdout + r.stderr);
    assert.equal(JSON.parse(r.stdout).status, "needs-consent");
    assert.doesNotMatch(r.stdout + r.stderr, window, `${lang}: no window shown, none said`);
  }
  assert.equal(fs.readFileSync(path.join(root, "install.json"), "utf8").includes("99.0.0"), false, "nothing installed");
  // the same asking of an agent (strom uninstall): no window here — none said; with one, said before it waits
  w.env.CLAUDECODE = "1";
  const none = await w.run(["uninstall", "--json"]);
  assert.equal(none.code, 4, none.out + none.err);
  assert.doesNotMatch(none.out + none.err, window);
  const shown = await w.run(["uninstall"], { dialog: false });
  assert.match(shown.err, window);
  w.cleanup();
});
