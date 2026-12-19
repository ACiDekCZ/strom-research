// The menu's two submenus, as a person uses them: adding to the research
// (material from the family, a new direction) and the settings of this
// computer (the agent working alone, hooks, Remote Control, archives).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { World, fakeConnector, hasGit, readJsonFile } from "../helpers.ts";
import { droppedPaths } from "../../src/cli/menu-parts.ts";
import { Tree } from "../../src/core/tree.ts";
import type { Session, Task } from "../../src/core/model.ts";
import { exportGedcom } from "../../src/gedcom/export.ts";
import { validateGedcom } from "../../src/gedcom/validate.ts";
import { ui } from "../../src/cli/ui.ts";

// on Windows too: the agents' stand-ins through a .cmd, git from its own folder (found 2026-10-28: every menu test was
// left out there)
const opts = { skip: !hasGit };

/** An agent's stand-in in `bin`: it ends at once, its arguments written down into `calls` when given. */
function standIn(bin: string, name: string, calls?: string): void {
  const script = path.join(bin, `${name}.mjs`);
  fs.writeFileSync(script, calls ? `import fs from "node:fs";\nfs.appendFileSync(${JSON.stringify(calls)}, process.argv.slice(2).join(" ") + "\\n");\n` : "");
  fs.writeFileSync(path.join(bin, name), `#!/bin/sh\nexec "${process.execPath}" "${script}" "$@"\n`, { mode: 0o755 });
  fs.writeFileSync(path.join(bin, `${name}.cmd`), `@"${process.execPath}" "%~dp0${name}.mjs" %*\r\n`);
}

/** A tree with strom set up, Claude Code as a fake that ends at once, and the tree's folder to work in. */
async function world(): Promise<World> {
  const w = new World();
  const bin = path.join(w.dir, "bin");
  fs.mkdirSync(bin);
  standIn(bin, "claude", path.join(w.dir, "claude.calls"));
  // only these and git: no agent of this computer
  const git = spawnSync(process.platform === "win32" ? "where" : "which", ["git"], { encoding: "utf8" }).stdout.split(/\r?\n/)[0]!.trim();
  if (process.platform === "win32") w.env.PATH = [bin, ...(git ? [path.dirname(git)] : [])].join(path.delimiter);
  else {
    if (git) fs.symlinkSync(git, path.join(bin, "git"));
    w.env.PATH = bin;
  }
  await w.withTree();
  return w;
}

test("paths dropped into the terminal: quoted, escaped, several — on Windows a backslash is the path's", () => {
  // (macOS, Linux said so: the test runs on Windows too)
  assert.deepEqual(droppedPaths("/Users/a/My\\ Folder", "darwin"), ["/Users/a/My Folder"]);
  assert.deepEqual(droppedPaths("'/tmp/Dopisy babičky' \"/tmp/rodokmen.ged\" ", "linux"), ["/tmp/Dopisy babičky", "/tmp/rodokmen.ged"]);
  assert.deepEqual(droppedPaths("/tmp/a.jpg /tmp/b.jpg", "linux"), ["/tmp/a.jpg", "/tmp/b.jpg"]);
  assert.deepEqual(droppedPaths('"C:\\Users\\Jana\\Fotky rodiny"', "win32"), ["C:\\Users\\Jana\\Fotky rodiny"]);
  assert.deepEqual(droppedPaths("  "), []);
});

test("the menu: material from the family — a folder dragged in, what the person knows, the scans of a book sent to the agent", opts, async () => {
  const w = await world();
  const docs = path.join(w.dir, "Dopisy babičky");
  fs.mkdirSync(docs);
  fs.writeFileSync(path.join(docs, "dopis 1923.jpg"), "a letter");
  fs.writeFileSync(path.join(docs, "křestní list.pdf"), "a certificate");
  const dropped = docs.replace(/ /g, "\\ ");
  // 4 add · 1 material · 1 files · the folder dropped in · the agent goes through it (spec 130 K1.3: asked, intake.auto
  // off) · not now with the agent · 0 back · 0 quit
  const r = await w.ok([], { tty: true, answers: ["4", "1", "1", dropped, "y", "n", "0", "0"] });
  assert.match(r.out, /Strom › Rozšířit výzkum\n\n {2}\[1\] {2}Přidat podklady/);
  assert.match(r.out, /Nechat to projít agentem \(úkoly pro agenta, čerpá předplatné AI\)\?/);
  assert.match(r.out, /✓ Přidáno do výzkumu: 2\. Agent to projde při další práci\./);
  assert.equal((await w.ok(["task", "list", "--json"])).json.tasks.filter((t: { level: string }) => t.level === "intake").length, 1);
  assert.equal((await w.ok(["input", "list", "--json"])).json.inputs.length, 2);
  // the same again: nothing new · then what the person knows, and on with the agent (the first message says what it is)
  const again = await w.ok([], { tty: true, answers: ["4", "1", "1", `'${docs}'`, "n", "1", "2", "Děda Jan byl mlynář v Týnci, narozen asi 1905.", "", "0", "0"] });
  assert.match(again.out, /Tyhle podklady už ve výzkumu jsou – nic nepřibylo\./);
  const inputs = (await w.ok(["input", "list", "--json"])).json.inputs;
  assert.equal(inputs.length, 3);
  assert.match(fs.readFileSync(path.join(w.dir, "claude.calls"), "utf8"), /Do výzkumu jsem přidal\(a\) nové podklady/);
  // a folder of many images: the scans of a book — not taken in here
  const book = path.join(w.dir, "sken matriky");
  fs.mkdirSync(book);
  for (let i = 1; i <= 21; i++) fs.writeFileSync(path.join(book, `${i}.jpg`), `image ${i}`);
  const scans = await w.ok([], { tty: true, answers: ["4", "1", "1", `"${book}"`, "n", "0", "0"] });
  assert.match(scans.out, /Ve složce sken matriky je 21 obrázků\. Jsou to rodinné dokumenty a fotky\?/);
  assert.match(scans.out, /stačí agentovi v rozhovoru říct, odkud jsou/);
  assert.equal((await w.ok(["input", "list", "--json"])).json.inputs.length, 3, "nothing taken in");
  // a path that is not there is asked again
  const missing = await w.ok([], { tty: true, answers: ["4", "1", "1", "/nikde/nic", "0", "0", "0"] });
  assert.match(missing.out, /Nenalezeno: \/nikde\/nic/);
  assert.doesNotMatch(missing.out, /Enter vrátí do nabídky/, "0 goes back at once: nothing to read, no Enter");
  w.cleanup();
});

test("the menu: a new direction — the ancestors of someone new, with what the person knows; the descendants of someone in the tree", opts, async () => {
  const w = await world();
  await w.ok(["person", "add", "Jan /Novák/", "--sex", "M"]);
  // 4 add · 2 new direction · 1 ancestors · 2 someone new · the name · 2 a woman · Enter: the name suggested · what is known · not now · 0 · 0
  const r = await w.ok([], { tty: true, answers: ["4", "2", "1", "2", "Marie Svobodová", "2", "", "Narozena asi 1920 v Týnci, provdaná Nováková.", "n", "0", "0"] });
  assert.match(r.out, /Jak výzkum pojmenovat\? \(Enter = Předci: Marie Svobodová\)/);
  assert.match(r.out, /✓ Výzkum „Předci: Marie Svobodová“ je založený\./);
  const research = (await w.ok(["research", "list", "--json"])).json.researches.find((x: { name: string }) => x.name === "Předci: Marie Svobodová");
  assert.ok(research, "the research is there");
  const marie = (await w.ok(["person", "show", research.focus, "--json"])).json.person;
  assert.equal(marie.sex, "F");
  assert.deepEqual([marie.names[0].given, marie.names[0].surname], ["Marie", "Svobodová"]);
  const told = (await w.ok(["input", "list", "--json", "--full"])).json.inputs.find((i: { text?: string }) => i.text?.includes("provdaná Nováková"));
  assert.ok(told, "what the person knows is an input");
  // the descendants of someone in the tree, started with the agent at once
  const d = await w.ok([], { tty: true, answers: ["4", "2", "2", "1", "Jan", "", "", "", "0", "0"] });
  assert.match(d.out, /Jak výzkum pojmenovat\? \(Enter = Potomci: Jan Novák\)/);
  assert.equal((await w.ok(["research", "list", "--json"])).json.researches.find((x: { name: string }) => x.name === "Potomci: Jan Novák").direction, "descendants");
  assert.match(fs.readFileSync(path.join(w.dir, "claude.calls"), "utf8"), /Založil\(a\) jsem nový výzkum „Potomci: Jan Novák“/);
  w.cleanup();
});

test("the menu: the settings of this computer — the agent working alone, a hook, Remote Control, downloaders asking first", opts, async () => {
  const w = await world();
  const hook = path.join(w.home, "shared", "plugins", "hooks", "zprava");
  fs.mkdirSync(hook, { recursive: true });
  fs.writeFileSync(path.join(hook, "hook.json"), JSON.stringify({ interface: 1, title: "Zpráva do telefonu", command: ["node", "hook.ts"] }));
  const config = () => readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json"));
  // 8 settings · 2 working alone · 1 minutes: 90 · 2 the condition: 1 Claude usage, 12, yes · 0 back
  // · 3 hooks · 1 on: yes · 0 back · 7 Remote Control: yes · 4 archives · 1 ask first: yes · 0 back · 0 back · 0 quit
  // (the condition, the hook and Remote Control: the command's own question, asked once)
  const r = await w.ok([], { tty: true, answers: ["8", "2", "1", "90", "2", "1", "12", "a", "0", "3", "1", "a", "0", "7", "a", "4", "1", "a", "0", "0", "0"] });
  assert.match(r.out, /Strom › Nastavení \(na tomto počítači\)\n\n {2}\[1\] {2}Průvodce nastavením {2,}Jazyk, agent, model/);
  assert.match(r.out, /Samostatná práce agenta {2,}90 min na úkol · podmínka: Claude usage 12\n/);
  assert.match(r.out, /Zpráva do telefonu {2,}zapnuto/);
  assert.match(r.out, / \[7\] {2}Remote Control v aplikaci Claude {2,}rozhovory ano, samostatná práce ne {2,}rozhovor s agentem i z mobilu {2,}→ vypnout\n/);
  assert.match(r.out, /Stahovače se ptají, než začnou {2,}zapnuto {2,}→ vypnout\n/);
  const c = config();
  assert.equal(c.runMinutes, 90);
  assert.equal(c.runGate, "claude-usage 12");
  assert.deepEqual(c.hooks, ["zprava"]);
  assert.equal(c.agentRemote, "on");
  assert.equal(c.connectorsConsent, "on");
  // with a condition set, its item offers it and what happens when it would not start work started by hand
  // (run.gate.anyway, 18. 12.): 2 working alone · 2 · 2 when it would not start · 2 without the question · yes
  const anyway = await w.ok([], { tty: true, answers: ["8", "2", "2", "2", "2", "a", "0", "0", "0"] });
  assert.match(anyway.out, /\[1\] {2}Podmínka: Claude usage 12\n {2}\[2\] {2}Když nespouští práci spuštěnou ručně: dotaz „Spustit přesto\?“\n/u, anyway.out);
  assert.match(anyway.out, /Práce, která běží sama \(pořád dál, do času\), na podmínku dál čeká/u);
  assert.equal(config().runGateAnyway, "start");
  // and back: no condition (2 · 1 the condition · 2 none), the hook off — 0 in a question changes nothing
  await w.ok([], { tty: true, answers: ["8", "2", "2", "1", "2", "a", "0", "3", "1", "0", "0", "0"] });
  assert.equal(config().runGate, undefined);
  assert.equal(config().hooks, undefined);
  w.cleanup();
});

test("the menu: the history of the places in the settings of working alone — how often or off, the person's choice; 0 changes nothing", opts, async () => {
  const w = await world();
  const config = () => readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json"));
  // 8 settings · 2 working alone · 4 history · 1 how often: 2 rare · 0 back · 0 back · 0 back · 0 quit
  const r = await w.ok([], { tty: true, answers: ["8", "2", "4", "1", "2", "0", "0", "0", "0"] });
  assert.match(r.out, / \[4\] {2}Dějiny {2,}vypnuto\n/u);
  assert.match(r.out, /Hledat i události dějin v místech předků[^\n]*Jak často:\n {2}\[1\] {2}občas – zhruba každé 5\. sezení \(výchozí\)\n {2}\[2\] {2}zřídka – zhruba každé 10\. sezení\n {2}\[3\] {2}jen když rodinný výzkum nemá co dělat\n {2}\[4\] {2}vypnuto – dějiny se nehledají\n\n {2}\[0\] {2}Zpět\n/u);
  assert.match(r.out, / \[4\] {2}Dějiny {2,}zřídka – zhruba každé 10\. sezení\n/u);
  assert.equal(config().experimentsHistory, "on");
  assert.equal(config().experimentsHistoryPace, "rare");
  // 0: nothing changes; then off — the pace kept for next time
  await w.ok([], { tty: true, answers: ["8", "2", "4", "1", "0", "0", "0", "0", "0"] });
  assert.equal(config().experimentsHistory, "on");
  await w.ok([], { tty: true, answers: ["8", "2", "4", "1", "4", "0", "0", "0", "0"] });
  assert.equal(config().experimentsHistory, "off");
  assert.equal(config().experimentsHistoryPace, "rare");
  w.cleanup();
});

test("the menu: the history of each place by itself says what it takes before it turns on — minutes, and the price once three sessions of history are measured, as the app's link says", opts, async () => {
  const w = await world();
  // 8 settings · 2 working alone · 4 history · 1 how often: 2 rare · 0 back · 5 each place: not now · 0 back · 0 back · 0 quit
  const answers = ["8", "2", "4", "1", "2", "0", "5", "n", "0", "0", "0"];
  const first = await w.ok([], { tty: true, answers });
  assert.match(first.out, /Jedno sezení agenta, zhruba 15–30 minut/u);
  assert.doesNotMatch(first.out, /Taková sezení tu zatím stála/u, "nothing measured: no price");
  // three sessions of history measured here (as strom keeps them after a run)
  await w.ok(["research", "new", "Předci", "--new-person", "Jan /Lhoták/", "--sex", "M"]);
  await w.ok(["task", "add", "Dějiny kraje", "--level", "link", "--where", "Lhota", "--why", "a", "--done-when", "b", "--about", "P1"]);
  for (let i = 0; i < 3; i++) {
    await w.ok(["session", "start", "T1"]);
    await w.ok(["session", "close", "--continue", "--summary", "nic", "--next", "dál"]);
  }
  const tree = Tree.open(w.cwd, w.env);
  tree.withTreeLock(() => {
    const sessions = tree.list<Session>("session");
    assert.equal(sessions.length, 3);
    const task = tree.list<Task>("task").find((t) => t.id === sessions[0]!.task)!;
    tree.put({ ...task, origin: "history:region:cz-bohemia" }, { op: "task.update", targets: [task.id], summary: `${task.id} of history` });
    sessions.forEach((s, i) => tree.put({ ...s, metrics: { ...s.metrics, costUsd: [0.4, 0.6, 0.8][i] } }, { op: "session.update", targets: [s.id], summary: `${s.id} measured` }));
    tree.commit("Sessions of history measured");
  });
  const priced = await w.ok([], { tty: true, answers });
  const said = (out: string) => out.slice(out.indexOf("Míst se souřadnicemi"), out.indexOf("Zapnout?"));
  assert.match(said(priced.out), /Jedno sezení agenta, zhruba 15–30 minut[^\n]*\nTaková sezení tu zatím stála [^\n]*0,6[^\n]*0,8/u);
  assert.equal(readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json")).experimentsHistoryPlaces, undefined, "not now: nothing turned on");
  w.cleanup();
});

test("the menu after an update: the history of the places never asked about is asked once — Enter is not now, nothing turns on; never for an agent, without a terminal, or when on or off already", opts, async () => {
  const w = await world();
  const file = path.join(w.env.STROM_CONFIG_DIR!, "config.json");
  const config = () => readJsonFile(file);
  // set up before strom had it: neither on nor off, never asked
  const never = () => {
    const c = config();
    delete c.historyAsked;
    delete c.experimentsHistory;
    delete c.experimentsHistoryPace;
    fs.writeFileSync(file, JSON.stringify(c, null, 2));
  };
  never();
  // the terminal closed on the question (no answer): nothing kept, asked again the next time
  const closed = await w.run([], { tty: true, answers: [] });
  assert.match(closed.out, /Novinka této verze/u);
  assert.equal(config().historyAsked, undefined, "no answer, nothing kept");
  // Enter: not now · 0 quit
  const r = await w.ok([], { tty: true, answers: ["", "0"] });
  assert.match(r.out, /Novinka této verze: události dějin v místech předků/u);
  assert.match(r.out, /Hledat i události dějin v místech předků[^\n]*Jak často:\n {2}\[1\] {2}občas – zhruba každé 5\. sezení\n {2}\[2\] {2}zřídka – zhruba každé 10\. sezení\n {2}\[3\] {2}jen když rodinný výzkum nemá co dělat\n {2}\[4\] {2}teď ne – nic se nezapne\n\nVolba \(Enter = 4[^)]*\):/u);
  assert.match(r.out, /Dějiny se nehledají\. Později: Nastavení → Samostatná práce agenta → Dějiny, nebo z aplikace Strom\./u);
  const offer = r.out.slice(r.out.indexOf("Novinka"), r.out.indexOf("Volba (Enter = 4"));
  assert.doesNotMatch(offer, /(^|[^\p{L}])(vy|váš|vás|ty|tvůj|si|experiment|pokus)([^\p{L}]|$)/iu, "impersonal");
  assert.equal(config().experimentsHistory, undefined, "nothing turned on");
  assert.ok(config().historyAsked, "the answer kept");
  // once: never again, whatever the answer
  const again = await w.ok([], { tty: true, answers: ["0"] });
  assert.doesNotMatch(again.out, /Novinka této verze/u);
  // the person's yes: on at the pace chosen
  never();
  const yes = await w.ok([], { tty: true, answers: ["2", "0"] });
  assert.equal(config().experimentsHistory, "on");
  assert.equal(config().experimentsHistoryPace, "rare");
  // said as "not now" is: what turned on, and where it changes
  assert.match(yes.out, /Dějiny se hledají ve všech výzkumech na tomto počítači: zřídka – zhruba každé 10\. sezení\. Jak často, jde změnit: Nastavení → Samostatná práce agenta → Dějiny, nebo z aplikace Strom\. Jen pro jeden výzkum: Nastavení → Samostatná práce agenta → Dějiny regionů v tomto výzkumu \(v menu toho výzkumu\), nebo strom config set experiments\.history off --for-tree\./u);
  assert.doesNotMatch(yes.out, /Dějiny se nehledají/u);
  // never for an agent, without a terminal, --yes or STROM_NONINTERACTIVE: nothing asked, nothing kept
  never();
  const ways: [{ tty?: boolean; answers?: string[]; env?: Record<string, string> }, string[]][] = [
    [{ tty: true, answers: ["0"], env: { CLAUDECODE: "1" } }, []],
    [{ tty: true, answers: ["0"], env: { STROM_NONINTERACTIVE: "1" } }, []],
    [{ tty: true, answers: ["0"] }, ["--yes"]],
    [{}, []],
  ];
  for (const [opts, args] of ways) {
    const q = await w.run(args, opts);
    assert.doesNotMatch(q.out, /Novinka této verze/u, JSON.stringify(opts));
    assert.equal(config().historyAsked, undefined, JSON.stringify(opts));
  }
  // on or off already (the person's own word, never asked here): no question
  for (const value of ["on", "off"]) {
    never();
    fs.writeFileSync(file, JSON.stringify({ ...config(), experimentsHistory: value }, null, 2));
    const q = await w.ok([], { tty: true, answers: ["0"] });
    assert.doesNotMatch(q.out, /Novinka této verze/u, value);
    assert.equal(config().experimentsHistory, value);
  }
  w.cleanup();
});

/** The numbers of a (sub)menu's items in the last listing that has this title, 0 last. */
function numbersUnder(out: string, title: string): number[] {
  const at = out.lastIndexOf(`${title}\n`);
  assert.ok(at >= 0, `${title} in:\n${out}`);
  const block = out.slice(at + title.length + 1).split(/\nVolba /u)[0]!;
  return [...block.matchAll(/^ {2,3}\[(\d+)\] {2}/gmu)].map((m) => Number(m[1]));
}

test("the settings: at most nine items and 0, each at a number of its own — what shows only sometimes leaves a gap, its number refused; maintenance a submenu; an archive's without an agent", opts, async () => {
  const w = await world();
  const title = "Nastavení (na tomto počítači)";
  // Claude Code here: every item
  const all = await w.ok([], { tty: true, answers: ["8", "0", "0"] });
  assert.deepEqual(numbersUnder(all.out, title), [1, 2, 3, 4, 5, 6, 7, 8, 9, 0], all.out);
  assert.match(
    all.out,
    / \[1\] {2}Průvodce nastavením {2,}Jazyk, agent, model[^\n]*\n {2}\[2\] {2}Samostatná práce agenta[^\n]*\n {2}\[3\] {2}Zprávy o tom, co se uloží[^\n]*\n {2}\[4\] {2}Archivy[^\n]*\n {2}\[5\] {2}Výzkum, nebo jen Archiv Stromu[^\n]*\n {2}\[6\] {2}Vyladit čtení snímků[^\n]*\n {2}\[7\] {2}Remote Control v aplikaci Claude {2,}vypnuto {2,}rozhovor s agentem i z mobilu {2,}→ zapnout\n {2}\[8\] {2}Údržba {2,}kontrola instalace, místo na disku, opravy, zálohy\n {2}\[9\] {2}Nápověda {2,}příkazy pro člověka\n\n {2}\[0\] {2}Zpět\n/,
  );
  assert.doesNotMatch(all.out, /Model výzkumu|Kontrola instalace\n/, "the model in the setup, the check in maintenance");
  // maintenance: the check of the installation, disk space, the fixes of strom's — the update only when one is out (a gap at 4)
  const care = await w.ok([], { tty: true, answers: ["8", "8", "4", "0", "0", "0"] });
  assert.deepEqual(numbersUnder(care.out, "Údržba"), [1, 2, 3, 5, 6, 0]);
  assert.match(care.out, /› Údržba\n\n {2}\[1\] {2}Kontrola instalace\n {2}\[2\] {2}Místo na disku {2,}strom si vedle výzkumu drží [^\n]+\n {2}\[3\] {2}Opravy stromu\n {2}\[5\] {2}Co zálohovat {2,}celou složku výzkumu, nebo zabalit\n {2}\[6\] {2}Nahlásit problém {2,}jeden soubor ZIP k odeslání \(nic o lidech z rodokmenu\)\n\n {2}\[0\] {2}Zpět\n/);
  assert.match(care.out, /! Čekám jednu z voleb: \[1\] \[2\] \[3\] \[5\] \[6\] \[0\]\./, "a number not shown is refused");
  // the help keeps its 9
  assert.match((await w.ok([], { tty: true, answers: ["8", "9", "", "0", "0"] })).out, /strom/);
  // another agent here does the research: nothing of Claude's — Remote Control's 7 a gap, typed 7 refused, the rest stay
  standIn(path.join(w.dir, "bin"), "codex");
  await w.ok(["agents", "use", "codex"]);
  const codex = await w.ok([], { tty: true, answers: ["8", "7", "0", "0"] });
  assert.deepEqual(numbersUnder(codex.out, title), [1, 2, 3, 4, 5, 6, 8, 9, 0], codex.out);
  assert.match(codex.out, /! Čekám jednu z voleb: \[1\] \[2\] \[3\] \[4\] \[5\] \[6\] \[8\] \[9\] \[0\]\./);
  assert.doesNotMatch(codex.out, /Remote Control/);
  // no agent of the research on this computer: it waits for one, kept as an archive — the archive's settings, 8 and 9
  // where they were; the item of the mode says it waits
  fs.rmSync(path.join(w.dir, "bin", "codex"));
  const none = await w.ok([], { tty: true, answers: ["8", "0", "0"] });
  assert.deepEqual(numbersUnder(none.out, title), [1, 3, 5, 8, 9, 0], none.out);
  assert.match(none.out, / \[5\] {2}Výzkum, nebo jen Archiv Stromu {2,}výzkum, čeká na AI agenta na tomto počítači\n/);
  // an archive: nothing of an agent — 2, 4, 6, 7 gaps, typed 2 refused
  await w.ok(["agents", "use", "claude"]);
  await w.ok(["mode", "archive"], { tty: true, answers: ["a"] });
  const archive = await w.ok([], { tty: true, answers: ["8", "2", "0", "0"] });
  assert.deepEqual(numbersUnder(archive.out, title), [1, 3, 5, 8, 9, 0], archive.out);
  assert.match(archive.out, /! Čekám jednu z voleb: \[1\] \[3\] \[5\] \[8\] \[9\] \[0\]\./);
  const settings = archive.out.slice(archive.out.indexOf(title));
  assert.doesNotMatch(settings, /agent|model|Claude|Remote Control/i, settings);
  // Remote Control said so it is not taken for following the research in the Strom app — impersonal in every language
  assert.equal(ui("en", "ui.settings.remote", { state: "off" }), "Remote Control in the Claude app (the conversation with the agent from a phone too): off");
  assert.equal(ui("cs", "ui.settings.remote", { state: "vypnuto" }), "Remote Control v aplikaci Claude (rozhovor s agentem i z mobilu): vypnuto");
  assert.equal(ui("de", "ui.settings.remote", { state: "aus" }), "Remote Control in der Claude-App (das Gespräch mit dem Agenten auch vom Handy): aus");
  for (const lang of ["en", "cs", "de"]) assert.doesNotMatch(ui(lang, "ui.settings.remote"), /\b(you|your)\b|(?<![\p{L}])(vy|váš|ty|tvůj|Sie|Ihr|du|dein)(?![\p{L}])|Strom/iu, lang);
  w.cleanup();
});

test("the menu without an AI agent: the research waits for it, kept as an archive — item 1 gets one, item 2 keeps it only an archive, nothing offered that needs it, nothing of Claude's; the numbers stay", opts, async () => {
  const w = await world();
  fs.rmSync(path.join(w.dir, "bin", "claude"));
  // 1 get an agent: 0 later · Enter · 4 add to the archive · 1 material · 2 what is known · the text · 0 · 8 settings · 0 · 0
  const r = await w.ok([], { tty: true, answers: ["1", "0", "", "4", "1", "2", "Babička Anna pocházela z Kolína.", "0", "8", "0", "0"] });
  assert.match(r.out, /Výzkum čeká na AI agenta: dokud na počítači žádný není, data z aplikace Strom se ukládají jako v Archivu Stromu\./);
  assert.match(r.out, / \[1\] {2}Nainstalovat nebo vybrat AI agenta\n {2}\[2\] {2}Nechat jen jako Archiv Stromu {2,}ukládat data z aplikace Strom\n {2}\[3\] {2}Co čeká/, "the same numbers as with an agent");
  assert.doesNotMatch(r.out, /Nechat agenta pracovat samotného|Tento výzkum pracuje s agentem/);
  assert.match(r.out, /✓ Uloženo do výzkumu: 1\. Agent to projde, až bude na počítači\./);
  // Claude Code is named only where it is recommended to install
  assert.doesNotMatch(r.out.replace(/.*Nainstalovat Claude Code hned.*\n/u, ""), /Remote Control|Claude|Začít na něm s agentem|Projít to s agentem/);
  assert.equal((await w.ok(["input", "list", "--json"])).json.inputs.length, 1, "the material is in, for the agent to come");
  w.cleanup();
});

test("the menu never has more than nine items: two agents and a new version at once", opts, async () => {
  const w = await world();
  standIn(path.join(w.dir, "bin"), "codex");
  const release = path.join(w.dir, "release");
  fs.mkdirSync(release);
  fs.writeFileSync(path.join(release, "VERSION"), "9.9.9\n");
  Object.assign(w.env, { STROM_DOWNLOAD_BASE: `file://${release}`, STROM_UPDATES: "check" });
  await w.ok(["init", "Svobodovi"]);
  const r = await w.ok([], { tty: true, answers: ["0"] });
  const items = [...r.out.matchAll(/^ {1,2}\[(\d+)\] {2}/gmu)].map((m) => Number(m[1]));
  assert.deepEqual(items, [1, 2, 3, 4, 5, 6, 7, 8, 9, 0], r.out);
  assert.match(r.out, /Tentokrát mluvit s jiným agentem/);
  assert.match(r.out, / \[6\] {2}Jiný rodokmen[^\n]*\n {2}\[7\] {2}Aplikace Strom[^\n]*\n {2}\[8\] {2}Nastavení[^\n]*\n {2}\[9\] {2}Tentokrát mluvit s jiným agentem/, "another tree 6, the settings 8, another agent last");
  assert.match(r.out, /Vyšla nová verze stromu: 9\.9\.9 – aktualizovat ji jde v Nastavení \(volba 8\) → Údržba\./);
  w.cleanup();
});

test("the menu: what waits for the person — what to do for each, the folder for images, their answer back to the agent", opts, async () => {
  const w = await world();
  await w.ok(["research", "new", "Předci Jana", "--new-person", "Jan /Novák/", "--sex", "M"]);
  await w.ok(["recordset", "add", "Žďár N 1784–1820", "--url", "https://archive.example.org/book/5359"]); // B1
  await w.ok(["task", "add", "Kde jsou zapsány křty obce Týnec", "--level", "locate", "--where", "matriky farnosti", "--why", "křest Jana", "--done-when", "kniha nalezena"]); // T1
  await w.ok(["task", "add", "Křest Jana", "--level", "link", "--where", "B1", "--why", "rodiče", "--done-when", "zápis"]); // T2
  await w.ok(["task", "wait", "T1", "--on", "V badatelně archivu najít knihu narozených pro Týnec a poslat odkaz na ni."]);
  await w.ok(["task", "wait", "T2", "--images", "B1:9-10", "--on", "snímky 9–10 knihy Žďár"]);
  // 3 what waits · 2 the place of the images (one thing: its detail at once) · 2 its folder · 0 back · 1 the other ·
  // 1 an answer · the link (kept with the task: no conversation offered) · 0 back · 0 quit
  const r = await w.ok([], { tty: true, answers: ["3", "2", "2", "0", "1", "1", "https://archive.example.org/book/77", "0", "0"] });
  assert.match(r.out, /\nStrom › Co čeká\n {2}k vyřízení 2\n {2}Druh: {2}\[s\] snímky 1 {2}\[w\] web 1\n\n {2}\[1\] {2}Ostatní {14}1 {2}Kde jsou zapsány křty obce Týnec\n {2}\[2\] {2}archive\.example\.org {2}1 {2}Křest Jana\n\n {2}\[0\] {2}Zpět\n\nVolba \(číslo skupiny, Enter = 0 Zpět\):/);
  assert.match(r.out, /\n T0002 · snímky · priorita 3\n Křest Jana\n {4}Čeká na: snímky 9–10 knihy Žďár\n {4}Kde: archive\.example\.org\n {4}Čeká od [^\n]+\n {4}Uložit ručně: snímky 9–10 z Žďár N 1784–1820 · https:\/\/archive\.example\.org\/book\/5359\n {4}uložit je do .+inbox\/B0001 Žďár N 1784–1820\/\n/);
  assert.match(r.out, /\n {2}\[1\] {2}Otevřít archiv\n {2}\[2\] {2}Otevřít složku \(uloženo 0\/2\)\n {2}\[3\] {2}Nejde to – napsat proč\n {2}\[4\] {2}Rozhovor s agentem\n\n {2}\[0\] {2}Zpět\n/);
  assert.match(r.out, /Složka: .+inbox\/B0001 Žďár N 1784–1820 – až tam snímky budou/);
  assert.match(r.out, /\n T0001 · web · priorita 3\n Kde jsou zapsány křty obce Týnec\n {4}Čeká na: V badatelně archivu najít knihu narozených pro Týnec a poslat odkaz na ni\.\n[^]*?\n {2}\[1\] {2}Odpovědět textem\n {2}\[2\] {2}Rozhovor s agentem\n\n {2}\[0\] {2}Zpět\n/);
  assert.match(r.out, /✓ Odpověď se uloží k úkolu, agent ji zpracuje při další práci\./);
  assert.doesNotMatch(r.out, /Pokračovat s agentem hned\?/);
  const t1 = (await w.ok(["task", "show", "T1", "--json"])).json.task;
  assert.equal(t1.state, "open");
  // the person's answer: a record of its own, with what it asked — never a note
  // waited: what it waited for, kept to take the answer back (spec 185)
  assert.deepEqual({ ...t1.answers.at(-1), at: undefined, waited: undefined }, { by: "person", asked: "V badatelně archivu najít knihu narozených pro Týnec a poslat odkaz na ni.", answer: "https://archive.example.org/book/77", at: undefined, via: "terminal", waited: undefined });
  assert.equal(t1.notes.length, 0);
  // what is left: the images only
  assert.match(r.out, /\nStrom › Co čeká\n {2}k vyřízení 1\n {2}Druh: {2}\[s\] snímky 1\n\n {2}\[1\] {2}archive\.example\.org {2}1 {2}Křest Jana\n/);
  w.cleanup();
});

test("the menu, where it could go wrong: an empty folder, strom's own folder, a file:// address, the same research twice, a wrong number, a long answer, a tree's own time", opts, async () => {
  const w = await world();
  assert.deepEqual(droppedPaths("file:///tmp/Dopisy%20babi%C4%8Dky"), ["/tmp/Dopisy babičky"]);
  const empty = path.join(w.dir, "prázdná");
  fs.mkdirSync(empty);
  fs.writeFileSync(path.join(empty, ".DS_Store"), "");
  const letters = path.join(w.dir, "dopisy");
  fs.mkdirSync(letters);
  fs.writeFileSync(path.join(letters, "dopis.txt"), "Milá Anno…");
  const book = path.join(w.dir, "matrika");
  fs.mkdirSync(book);
  for (let i = 1; i <= 21; i++) fs.writeFileSync(path.join(book, `${i}.jpg`), `image ${i}`);
  const r = await w.ok([], {
    tty: true,
    answers: ["4", "1", "1", `"${empty}"`, "1", "1", `"${w.cwd}"`, "0", "1", "1", `"${book}" "${letters}"`, "n", "n", "0", "0"],
  });
  assert.match(r.out, /Není v tom nic, co by se dalo přidat\./);
  assert.match(r.out, /je složka samotného stromu \(výzkumu\), ne rodinné podklady\./);
  assert.match(r.out, /matrika: skeny matriky nebo jiné knihy patří k té knize/);
  assert.match(r.out, /✓ Přidáno do výzkumu: 1\./, "the letters are taken in, the book is not");
  // the same research twice: said, nothing made
  await w.ok(["research", "new", "Předci Jana", "--new-person", "Jan /Novák/", "--sex", "M"]);
  const twice = await w.ok([], { tty: true, answers: ["4", "2", "1", "1", "Jan", "0", "0"] });
  assert.match(twice.out, /Taková linie výzkumu už je: „Předci Jana“/);
  assert.equal((await w.ok(["research", "list", "--json"])).json.researches.length, 1);
  // claude-usage takes a whole number of points 0–99, as the gate reads it (a decimal or 100 would stop every run); a
  // tree with a time of its own gets the change
  await w.ok(["config", "set", "run.minutes", "45", "--for-tree"]);
  const s = await w.ok([], { tty: true, answers: ["8", "2", "2", "1", "hodně", "10,5", "100", "15", "a", "1", "30", "0", "0", "0"] });
  assert.equal(s.out.match(/Čekám celý počet bodů od 0 do 99/g)?.length, 3);
  assert.equal(readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json")).runGate, "claude-usage 15");
  assert.match(s.out, /Čas na jeden úkol {2,}30 min/);
  assert.equal((await w.ok(["config", "get", "run.minutes", "--json"])).json.value, 30);
  // a long answer to what waits is asked again, shorter
  await w.ok(["task", "add", "Kde je kniha", "--level", "locate", "--where", "archiv", "--why", "křest", "--done-when", "odkaz"]);
  await w.ok(["task", "wait", "T1", "--on", "poslat odkaz na knihu"]);
  // 3 · 1 the one thing · 2 an answer (1 marks its request sent) · too long · shorter · 0 · 0
  const long = await w.ok([], { tty: true, answers: ["3", "1", "2", "x".repeat(301), "https://archive.example.org/book/1", "0", "0"] });
  assert.match(long.out, /Na odpověď sem je to dlouhé \(nejvýš 300 znaků\)/);
  assert.equal((await w.ok(["task", "show", "T1", "--json"])).json.task.state, "open");
  w.cleanup();
});

test("the settings: a research with an agent, or only an archive — switched there and back; the archive's menu has no agent in it, its first item switches it on; the numbers stay", opts, async () => {
  const w = await world();
  // 8 settings · 5 research or archive · 2 only an archive · yes · Enter · 0 back · 0 quit
  const r = await w.ok([], { tty: true, answers: ["8", "5", "2", "a", "", "0", "0"] });
  assert.match(r.out, /\[5\] {2}Výzkum, nebo jen Archiv Stromu {2,}výzkum: hledání v matrikách a archivech\n/);
  assert.match(r.out, /Výzkum je teď Archiv Stromu\./);
  const menu = await w.ok([], { tty: true, answers: ["0"] });
  assert.match(menu.out, /Archiv Stromu: data přicházejí z aplikace Strom\./);
  assert.match(menu.out, / \[1\] {2}Zapnout výzkum {2,}hledání v matrikách a archivech\n {2}\[2\] {2}Co nového přišlo\n {2}\[3\] {2}Co čeká/);
  assert.doesNotMatch(menu.out, /agent/i, "nothing of an agent in an archive");
  // 1 switch work with an agent on · yes · Enter · 0 quit
  const back = await w.ok([], { tty: true, answers: ["1", "a", "", "0"] });
  assert.match(back.out, /Práce s agentem je zapnutá\./);
  assert.equal((await w.ok(["mode", "--json"])).json.mode, "research");
  w.cleanup();
});

test("Remote Control on in Claude Code itself: the settings say so, and what strom's own setting adds", opts, async () => {
  const w = await world();
  const claudeDir = path.join(w.dir, "claude config");
  fs.mkdirSync(claudeDir);
  fs.writeFileSync(path.join(claudeDir, "settings.json"), JSON.stringify({ remoteControlAtStartup: true }));
  w.env.CLAUDE_CONFIG_DIR = claudeDir;
  const r = await w.ok([], { tty: true, answers: ["8", "7", "n", "0", "0"] });
  assert.match(r.out, /Remote Control v aplikaci Claude {2,}rozhovory ano, samostatná práce ne {2,}rozhovor s agentem i z mobilu {2,}→ zapnout\n/);
  // working alone never: Claude Code has no Remote Control without a conversation (K069) — said, never promised
  assert.match(r.out, /Samostatnou práci agenta ne – Claude Code to u ní nenabízí\./);
  // turned on by the setting's own question alone (Enter or n: nothing changes), never asked twice
  assert.equal(readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json")).agentRemote, undefined);
  const on = await w.ok([], { tty: true, answers: ["8", "7", "a", "0", "0"] });
  assert.match(on.out, /rozhovory ano, samostatná práce ne[\s\S]*Remote Control v aplikaci Claude {2,}rozhovory ano, samostatná práce ne {2,}rozhovor s agentem i z mobilu {2,}→ vypnout\n/);
  assert.equal(readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json")).agentRemote, "on");
  w.cleanup();
});

test(
  "another folder for the research: it moves along — the trees, the shared folder with the plugins; never while an agent works, never into a full folder; never by a setting alone",
  opts,
  async () => {
    const w = await world();
    await w.ok(["person", "add", "Jan /Novák/", "--sex", "M"]);
    const hook = path.join(w.home, "shared", "plugins", "hooks", "zprava");
    fs.mkdirSync(hook, { recursive: true });
    fs.writeFileSync(path.join(hook, "hook.json"), JSON.stringify({ interface: 1, command: ["node", "hook.ts"] }));
    const old = w.home;
    const config = () => readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json"));
    // an agent or a script cannot move it by a setting
    const set = await w.run(["config", "set", "home", path.join(w.dir, "jinam")]);
    assert.equal(set.code, 2);
    assert.match(set.err, /the research is in .* changing home would leave it behind/);
    // a folder that holds something already: it stays
    const full = path.join(w.dir, "plná složka");
    fs.mkdirSync(full);
    fs.writeFileSync(path.join(full, "něco.txt"), "x");
    const r1 = await w.ok(["setup"], { tty: true, answers: ["", full, "0", "0", "0", "0", "0", "n", "0"] });
    assert.match(r1.out, /Ve složce .*plná složka už něco je/);
    assert.match(r1.out, /Výzkum zůstává ve složce/);
    assert.equal(config().home, old);
    // an agent at work in a tree: it stays
    const { enterWorker } = await import("../../src/core/workers.ts");
    const leave = enterWorker(w.treeDir("Novákovi"), "chat-1", "rozhovor");
    const target = path.join(w.dir, "Nový disk", "Strom");
    const r2 = await w.ok(["setup"], { tty: true, answers: ["", target, "0", "0", "0", "0", "0", "n", "0"] });
    assert.match(r2.out, /V rodokmenu Novákovi teď někdo pracuje \(agent, samostatná práce nebo živé sledování v aplikaci Strom\)/);
    leave();
    // moved, on a yes: the tree works from there, the hook is found, the old folder is gone
    const r3 = await w.ok(["setup"], { tty: true, answers: ["", target, "", "0", "0", "0", "0", "0", "n", "0"] });
    assert.match(r3.out, /Výzkum je ve složce .* \(rodokmeny: Novákovi\) i se sdílenou složkou/);
    assert.match(r3.out, /✓ Výzkum je teď ve složce .*Nový disk\/Strom\./);
    assert.equal(config().home, target);
    assert.ok(!fs.existsSync(old), "the old folder moved");
    w.cwd = path.join(target, "Novákovi");
    assert.equal((await w.ok(["person", "list", "--json"])).json.persons.length, 1);
    await w.ok(["check"]);
    assert.deepEqual(
      (await w.ok(["hook", "list", "--json"])).json.hooks.map((h: { name: string }) => h.name),
      ["zprava"],
    );
    w.cleanup();
  },
);

test("the Strom app wanted but not installed here: installing it from the browser is offered first, else it opens", opts, async () => {
  const w = await world();
  await w.ok(["config", "set", "strom.app", "yes"]);
  // 7 the app · yes, install it · 0 quit
  const r = await w.ok([], { tty: true, answers: ["7", "", "0"] });
  assert.match(r.out, /Aplikace Strom na tomto počítači ještě není nainstalovaná\. Nainstalovat ji teď jako aplikaci z prohlížeče/);
  // no: it opens in the browser, as before
  const no = await w.ok([], { tty: true, answers: ["7", "n", "0"] });
  assert.match(no.out, /Nainstalovat ji teď jako aplikaci z prohlížeče/);
  w.cleanup();
});

test("archives through the browser: the way each downloader takes, switched in the menu; only Claude Code can, with the Claude in Chrome extension — said by the menu and doctor", opts, async () => {
  const w = await world();
  const dir = await fakeConnector(w, "archiv-a");
  const manifest = readJsonFile(path.join(dir, "connector.json"));
  fs.writeFileSync(path.join(dir, "connector.json"), JSON.stringify({ ...manifest, routes: ["direct", "browser"], can: [...new Set([...(manifest.can ?? []), "locate"])] }, null, 2));
  // Enter at the question says no: nothing switched (Milan 26. 11.)
  const kept = await w.ok([], { tty: true, answers: ["8", "4", "3", "", "0", "0", "0"] });
  assert.match(kept.out, /Přepnout na prohlížeč\? \(a\/n, Enter = n\)/);
  assert.doesNotMatch(kept.out, /odteď/);
  assert.doesNotMatch(kept.out, /snímky přes prohlížeč/);
  // 8 settings · 4 archives · 3 through the browser · yes · 3 back directly · yes · 3 through the browser again · yes · 0 · 0 · 0
  const r = await w.ok([], { tty: true, answers: ["8", "4", "3", "a", "3", "a", "3", "a", "0", "0", "0"] });
  assert.match(r.out, /\[2\] {2}Prohlížeč pro agenta \(Claude in Chrome\) {2,}jen pro archivy přes prohlížeč {2,}→ v každém sezení\n/);
  assert.match(r.out, /• Testovací archiv — snímky přímo, strom hlídá tempo/);
  // the item says the way it takes now, then where it switches it; the question names where (1126)
  assert.match(r.out, /\[3\] {2}Testovací archiv {2,}snímky přímo {2,}→ přepnout na prohlížeč\n/);
  assert.match(r.out, /Přepnout na prohlížeč\?/);
  assert.doesNotMatch(r.out, /stahovat raději|Přepnout\?/);
  assert.match(r.out, /✓ Testovací archiv: odteď přes prohlížeč\./);
  assert.match(r.out, /• Testovací archiv — snímky přes prohlížeč/);
  assert.match(r.out, /\[3\] {2}Testovací archiv {2,}snímky přes prohlížeč {2,}→ přepnout na přímé stahování\n/);
  // and back: the question names the way directly
  assert.match(r.out, /Přepnout na přímé stahování\?/);
  assert.match(r.out, /✓ Testovací archiv: odteď přímo/);
  assert.match(r.out, /Chrome k tomu potřebuje rozšíření Claude in Chrome .* tady není v žádném prohlížeči: https:\/\/chromewebstore\.google\.com\/detail\//);
  assert.match((await w.run(["doctor"])).out, /prohlížeč \(Claude in Chrome\)\s+rozšíření není nainstalované \(potřebuje ho Testovací archiv\)/);
  // the extension in Chrome's profile: found
  const chrome = process.platform === "darwin" ? path.join(w.env.HOME!, "Library", "Application Support", "Google", "Chrome") : path.join(w.env.HOME!, ".config", "google-chrome");
  fs.mkdirSync(path.join(chrome, "Default", "Extensions", "fcoeoabgfenejglbffodgkkbkcdhcgfn"), { recursive: true });
  assert.match((await w.run(["doctor"])).out, /prohlížeč \(Claude in Chrome\)\s+rozšíření v Chrome/);
  // another agent does the research: it has no browser tools — said, in the doctor and before a conversation
  standIn(path.join(w.dir, "bin"), "codex");
  await w.ok(["agents", "use", "codex"]);
  assert.match((await w.run(["doctor"])).out, /Testovací archiv stahují přes prohlížeč – to umí jen Claude Code \(teď: OpenAI Codex CLI\)/);
  const a = await w.ok([], { tty: true, answers: ["8", "4", "0", "0", "0"] });
  assert.match(a.out, /Testovací archiv: stahuje se přes prohlížeč – to umí jen Claude Code \(rozšíření Claude in Chrome\); výzkum teď dělá OpenAI Codex CLI\./);
  assert.doesNotMatch(a.out, /Prohlížeč pro agenta/, "only Claude Code has browser tools: not offered for another agent");
  w.cleanup();
});

test("what a review of the menu found: a move from the settings, 0 for the folder, a folder with .DS_Store, the top of a disk, consents after a move", opts, async () => {
  const w = await world();
  await w.ok(["person", "add", "Jan /Novák/", "--sex", "M"]);
  const config = () => readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json"));
  const old = w.home;
  // a consent knows its connector by the folder
  const consents = path.join(w.env.STROM_CONFIG_DIR!, "consents.json");
  fs.writeFileSync(consents, JSON.stringify({ connectors: { zkouska: { dir: path.join(old, "shared", "plugins", "connectors", "zkouska"), hash: "x", hosts: [], at: "2026-01-01" } }, hosts: {} }));
  // 0 for the folder keeps it
  await w.ok(["setup"], { tty: true, answers: ["", "0", "0", "0", "0", "0", "0", "0", "0", "0", "n", "0"] });
  assert.equal(config().home, old);
  assert.ok(!fs.existsSync(path.join(w.cwd, "0")) && !fs.existsSync(path.join(w.dir, "0")));
  // moved from the menu's settings into a folder Finder has been in: the menu goes on, with the tree where it is now
  const target = path.join(w.dir, "Nové místo");
  fs.mkdirSync(target);
  fs.writeFileSync(path.join(target, ".DS_Store"), "");
  // 8 settings · 1 the setup · Enter: everything, step by step · …
  const r = await w.ok([], { tty: true, answers: ["8", "1", "", "", target, "", "0", "0", "0", "0", "0", "0", "0", "0", "n", "0", "n", "5", "1", "", "0", "0"] });
  assert.match(r.out, /✓ Výzkum je teď ve složce .*Nové místo\./);
  assert.match(r.out, /Novákovi – přehled výzkumu/, "the menu goes on, the tree opened where it is now");
  assert.doesNotMatch(r.out + r.err, /not a Strom tree|error:/);
  assert.equal(readJsonFile(consents).connectors.zkouska.dir, path.join(target, "shared", "plugins", "connectors", "zkouska"));
  // the top of a disk (only its own hidden folders): into a folder of its own there
  const disk = path.join(w.dir, "USB");
  fs.mkdirSync(path.join(disk, ".fseventsd"), { recursive: true });
  const d = await w.ok(["setup"], { tty: true, answers: ["", disk, "", "0", "0", "0", "0", "0", "0", "n", "0"] });
  assert.match(d.out, /✓ Výzkum je teď ve složce .*USB\/Nové místo\./);
  assert.equal(config().home, path.join(disk, "Nové místo"));
  w.cleanup();
});

test("what a review of the menu found: words that start with a dash, Enter in a submenu, an answer to what waits no more, a broken hook turned off, a broken link in a folder", opts, async () => {
  const w = await world();
  // words that start with a dash are the person's words
  await w.ok([], { tty: true, answers: ["4", "1", "2", "- děda byl mlynář", "n", "0", "0"] });
  const inputs = (await w.ok(["input", "list", "--json", "--full"])).json.inputs;
  assert.equal(inputs[0].text, "- děda byl mlynář");
  // Enter in a submenu goes back: the hook stays off
  const hook = path.join(w.home, "shared", "plugins", "hooks", "zprava");
  fs.mkdirSync(hook, { recursive: true });
  fs.writeFileSync(path.join(hook, "hook.json"), JSON.stringify({ interface: 1, command: ["node", "hook.ts"] }));
  await w.ok([], { tty: true, answers: ["8", "3", "", "", "0"] });
  assert.equal(readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json")).hooks, undefined);
  // a hook turned on whose folder is gone can be turned off
  await w.ok(["hook", "on", "zprava"], { tty: true, answers: ["y"] });
  fs.rmSync(hook, { recursive: true });
  await w.ok(["hook", "off", "zprava"], { tty: true });
  assert.equal(readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json")).hooks, undefined);
  // an answer to a task that waits no more is refused
  await w.ok(["task", "add", "Kde je kniha", "--level", "locate", "--where", "archiv", "--why", "křest", "--done-when", "odkaz"]);
  assert.equal((await w.run(["task", "wake", "T1", "--answer", "odkaz"])).code, 2);
  // a broken link inside a dropped folder is left out
  const docs = path.join(w.dir, "dopisy");
  fs.mkdirSync(docs);
  fs.writeFileSync(path.join(docs, "dopis.txt"), "Milá Anno");
  // (a symbolic link on Windows needs the computer's developer mode)
  if (process.platform !== "win32") fs.symlinkSync(path.join(w.dir, "nikde"), path.join(docs, "alias"));
  // the agent not asked to go through it: it waits in the material, no task, no conversation offered
  const intakes = async () => (await w.ok(["task", "list", "--json"])).json.tasks.filter((t: { level: string }) => t.level === "intake").length;
  const had = await intakes();
  const r = await w.ok([], { tty: true, answers: ["4", "1", "1", `"${docs}"`, "n", "0", "0"] });
  assert.match(r.out, /✓ Přidáno do výzkumu: 1\. Čeká neroztříděné v Materiálech\./);
  assert.equal(await intakes(), had);
  w.cleanup();
});

test("a story the person approved is locked: written again, the new version waits beside it — the menu shows it, they take it or keep the old one", opts, async () => {
  const w = await world();
  await w.ok(["person", "add", "Jan /Novák/", "--sex", "M"]);
  await w.ok(["story", "set", "P0001", "--text", "Jan byl mlynář."]);
  await w.ok(["story", "approve", "P0001"]);
  const story = async () => (await w.ok(["story", "show", "P0001", "--json"])).json.story;
  // written again: the approved one stays, the new version waits
  const set = await w.ok(["story", "set", "P0001", "--text", "Jan byl mlynář v Týnci."]);
  assert.match(set.out, /the user approved the story before: it stays as it is, the new version waits for them/);
  let st = await story();
  assert.equal(st.status, "final");
  assert.equal(st.text, "Jan byl mlynář.");
  assert.equal(st.draft.text, "Jan byl mlynář v Týnci.");
  assert.match((await w.ok(["story", "show", "P0001"])).out, /── a new version \(\d{4}-\d{2}-\d{2}\) waits for the user: strom story approve P0001/);
  assert.match((await w.ok([])).out, /nové verze schválených vyprávění – přečíst a rozhodnout: P0001/, "the agent hears it waits for the user");
  // for the Strom app that shows it: the new version under the approved story, valid
  const tree = Tree.open(w.cwd, w.env);
  const ged = exportGedcom(tree, { for: "strom", storyDrafts: true }).text;
  assert.match(ged, /1 _STORY\n2 TYPE vypraveni\n2 STAT hotovo\n2 TEXT Jan byl mlynář\.\n2 _DRAFT\n3 TEXT Jan byl mlynář v Týnci\.\n3 _AT \d{4}-\d{2}-\d{2}\n/);
  assert.deepEqual(validateGedcom(ged), []);
  assert.doesNotMatch(exportGedcom(tree, { for: "strom" }).text, /_DRAFT/, "an app that does not show it: the approved story alone");
  assert.doesNotMatch(exportGedcom(tree, { for: "standard", storyDrafts: true }).text, /_DRAFT|v Týnci/);
  // the menu: it waits for the person; they keep the old one (3 what waits · 1 the story · 2 keep · 0 · 0)
  const kept = await w.ok([], { tty: true, answers: ["3", "1", "2", "0", "0"] });
  assert.match(kept.out, /Čeká: 1/);
  assert.match(kept.out, /\n {2}\[1\] {2}Příběhy {2}1 {2}Nová verze vyprávění o Jan Novák – schválené zůstává až do …\n/);
  assert.match(kept.out, /Nová verze vyprávění o Jan Novák \[P0001\] \(\d{4}-\d{2}-\d{2}\) – schválené zůstává až do rozhodnutí:\n\nJan byl mlynář v Týnci\./);
  assert.match(kept.out, /✓ Schválené vyprávění zůstává, nová verze je pryč/);
  st = await story();
  assert.equal(st.text, "Jan byl mlynář.");
  assert.equal(st.draft, undefined);
  // again, and taken (3 · 1 · 1 the new version · 0 · 0): it is the story now, approved
  await w.ok(["story", "set", "P0001", "--text", "Jan byl mlynář v Týnci nad Labem."]);
  const taken = await w.ok([], { tty: true, answers: ["3", "1", "1", "0", "0"] });
  assert.match(taken.out, /✓ Vyprávěním je teď nová verze, schválená/);
  st = await story();
  assert.equal(st.status, "final");
  assert.equal(st.text, "Jan byl mlynář v Týnci nad Labem.");
  assert.equal(st.draft, undefined);
  // approved at once when the user says so (--final): no version waits
  await w.ok(["story", "set", "P0001", "--text", "Jan, mlynář.", "--final"]);
  st = await story();
  assert.equal(st.text, "Jan, mlynář.");
  assert.equal(st.draft, undefined);
  assert.equal((await w.run(["story", "discard", "P0001"])).code, 2, "nothing waits");
  // a draft not approved yet is no lock: rewritten in place
  await w.ok(["person", "add", "Marie /Nováková/", "--sex", "F"]);
  await w.ok(["story", "set", "P0002", "--text", "Marie."]);
  await w.ok(["story", "set", "P0002", "--text", "Marie z Týnce."]);
  assert.deepEqual([(await w.ok(["story", "show", "P0002", "--json"])).json.story.text, (await w.ok(["story", "show", "P0002", "--json"])).json.story.draft], ["Marie z Týnce.", undefined]);
  w.cleanup();
});

test("who works, in the menu: the runs strom started, the agents working directly (their holds) on the same line, and a run's wait for a restricted archive", opts, async () => {
  const w = await world();
  const { enterWorker, markPaused } = await import("../../src/core/workers.ts");
  const id = (await w.ok(["task", "add", "Křest Jana Lhotáka", "--level", "locate", "--where", "matrika Lhota", "--why", "rodiče", "--done-when", "zápis", "--json"])).json.task.id as string;
  // nobody at work: nothing said
  const none = await w.ok([], { tty: true, answers: ["0"] });
  assert.doesNotMatch(none.out, /Přímo ve výzkumu|pracuje samostatně|čeká na archiv/u);
  // an agent working directly (its session's hold) and a run waiting for an archive another session uses
  await w.ok(["session", "start", id], { env: { CLAUDECODE: "1", CLAUDE_CODE_SESSION_ID: "lhotak-menu" } });
  const leave = enterWorker(w.cwd, "run-lhota", "Claude Code on its own");
  try {
    markPaused(w.cwd, "run-lhota", { until: new Date(Date.now() + 20 * 60_000).toISOString(), reason: "čeká na archiv lhota-example.org", archive: "lhota-example.org", since: new Date().toISOString() });
    const r = await w.ok([], { tty: true, answers: ["0"] });
    assert.match(r.out, /Agent právě pracuje samostatně\. Přímo ve výzkumu teď pracuje agent\./u);
    assert.match(r.out, /Samostatná práce čeká na archiv lhota-example\.org \(nejdéle do (?:\d{4}-\d\d-\d\d )?\d{1,2}:\d{2}\)\./u);
  } finally {
    leave();
  }
  // the run gone: the agent working directly alone
  const alone = await w.ok([], { tty: true, answers: ["0"] });
  assert.match(alone.out, /Přímo ve výzkumu teď pracuje agent\./u);
  assert.doesNotMatch(alone.out, /pracuje samostatně|čeká na archiv/u);
  w.cleanup();
});
