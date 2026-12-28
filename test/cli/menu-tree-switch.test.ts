// The menu started in the folder of one family tree goes on in the one chosen, made, moved or unpacked in it — the
// conversation's agent too (1222: a tree made in the menu of another one's folder, the conversation opened in the
// other). A command typed there keeps to the folder's tree and says so. --tree and STROM_TREE go before any choice.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { sameFolder } from "../../src/core/relocate.ts";

const opts = { skip: !hasGit };

/** The menu's agent: a stand-in Claude Code that notes the folder it was started in. */
function noteAgent(w: World): void {
  const agents = path.join(w.dir, "agents");
  const calls = path.join(w.dir, "claude.calls");
  if (process.platform === "win32") fs.writeFileSync(path.join(agents, "claude.cmd"), `@echo %CD%>>"${calls}"\r\n@exit /b 0\r\n`);
  else fs.writeFileSync(path.join(agents, "claude"), `#!/bin/sh\npwd -P >> "${calls}"\nexit 0\n`, { mode: 0o755 });
}

function startedIn(w: World): string[] {
  const calls = path.join(w.dir, "claude.calls");
  return fs.existsSync(calls) ? fs.readFileSync(calls, "utf8").split(/\r?\n/).filter(Boolean) : [];
}

function assertAgentIn(w: World, name: string): void {
  const calls = startedIn(w);
  assert.equal(calls.length, 1, `one conversation: ${calls.join(" · ")}`);
  const dir = fs.realpathSync.native(w.treeDir(name));
  assert.ok(sameFolder(calls[0]!, dir), `the agent in ${dir}, not in ${calls[0]}`);
}

/** The trees the menu showed at its top, one after another. */
const shown = (out: string) => [...out.matchAll(/^Rodokmen: (.+?) · osob/gmu)].map((m) => m[1]);
const current = (w: World) => JSON.parse(fs.readFileSync(path.join(w.env.STROM_CONFIG_DIR!, "config.json"), "utf8")).currentTree as string | undefined;

/** Lhotákovi and Žížalovi, the person standing in the folder of Lhotákovi. */
async function world(): Promise<World> {
  const w = new World();
  await w.ready("world", async () => {
    noteAgent(w);
    await w.withTree("Lhotákovi");
    await w.ok(["init", "Žížalovi"], { cwd: w.dir });
  });
  return w;
}

test("the menu in a tree's folder, a new tree made: the conversation, its agent's folder and the menu after it are the new one's", opts, async () => {
  const w = await world();
  // from a folder inside the tree's folder too
  const r = await w.ok([], { tty: true, cwd: path.join(w.cwd, "data"), answers: ["6", "3", "Křovákovi", "0"] });
  assertAgentIn(w, "Křovákovi");
  assert.deepEqual(shown(r.out), ["Lhotákovi", "Křovákovi"]);
  assert.ok(sameFolder(current(w)!, w.treeDir("Křovákovi")));
  w.cleanup();
});

test("the menu in a tree's folder, another tree chosen: the menu and what it starts are that one's; back to the first the same way", opts, async () => {
  const w = await world();
  const r = await w.ok([], { tty: true, answers: ["6", "2", "1", "6", "1", "0"] });
  assert.deepEqual(shown(r.out), ["Lhotákovi", "Žížalovi", "Žížalovi", "Lhotákovi"]);
  assertAgentIn(w, "Žížalovi");
  w.cleanup();
});

test("the menu in a tree's folder, a tree moved elsewhere given its new folder (a relative path: from where strom was started): worked on from then", opts, async () => {
  const w = await world();
  await w.ok(["trees"]);
  const to = path.join(w.dir, "Přesunuté ž");
  fs.mkdirSync(to);
  fs.renameSync(w.treeDir("Žížalovi"), path.join(to, "Žížalovi"));
  // [1] Lhotákovi · [2] new · [3] pack · [4] unpack · [5] remove · [6] moved
  const r = await w.ok([], { tty: true, answers: ["6", "6", path.relative(w.cwd, path.join(to, "Žížalovi")), "", "1", "0"] });
  assert.deepEqual(shown(r.out), ["Lhotákovi", "Žížalovi", "Žížalovi"]);
  assert.match(r.out, /teď se pracuje na „Žížalovi“/u);
  assert.doesNotMatch(r.out, /V této složce se dál pracuje/u, "the menu goes to it: not said");
  const calls = startedIn(w);
  assert.ok(calls.length === 1 && sameFolder(calls[0]!, fs.realpathSync.native(path.join(to, "Žížalovi"))), calls.join(" · "));
  w.cleanup();
});

test("the menu in a tree's folder, a tree someone sent unpacked: the menu goes to it, as it does outside the trees' folders; not unpacked: it stays", opts, async () => {
  const a = new World();
  await a.withTree("Křovákovi");
  const zip = path.join(a.dir, "Křovákovi.zip");
  await a.ok(["pack", "--out", zip]);
  const w = await world();
  const no = await w.ok([], { tty: true, answers: ["6", "5", zip, "n", "", "0"] });
  assert.deepEqual(shown(no.out), ["Lhotákovi", "Lhotákovi"]);
  const r = await w.ok([], { tty: true, answers: ["6", "5", zip, "a", "", "0"] });
  assert.deepEqual(shown(r.out), ["Lhotákovi", "Křovákovi"]);
  a.cleanup();
  w.cleanup();
});

test("the tree the menu went to taken off: the menu goes on in the one strom says it works on now", opts, async () => {
  const w = await world();
  const r = await w.ok([], { tty: true, answers: ["6", "2", "6", "6", "2", "n", "Žížalovi", "", "0"] });
  assert.ok(!fs.existsSync(w.treeDir("Žížalovi")), r.out);
  assert.match(r.out, /Teď se pracuje s rodokmenem „Lhotákovi“/u);
  assert.deepEqual(shown(r.out), ["Lhotákovi", "Žížalovi", "Lhotákovi"]);
  w.cleanup();
});

test("strom trees use, init and unpack in the folder of another tree: the folder's tree goes on there, said truly; outside the choice holds", opts, async () => {
  const w = await world();
  const r = await w.ok(["trees", "use", "Žížalovi"]);
  assert.match(r.out, /^zvolený rodokmen: „Žížalovi“ \(.+\) – platí mimo složky rodokmenů\nV této složce se dál pracuje na „Lhotákovi“ \(.+\)\. Pro práci na „Žížalovi“: .+--tree "Žížalovi"\.\n$/u);
  assert.doesNotMatch(r.out, /teď se pracuje/u);
  assert.match((await w.ok(["status"])).out, /Lhotákovi/u, "the folder goes first, as said");
  assert.match((await w.ok(["status", "--tree", "Žížalovi"])).out, /Žížalovi/u, "the way said works");
  assert.match((await w.ok(["status"], { cwd: w.dir })).out, /Žížalovi/u, "elsewhere the choice");
  const j = (await w.ok(["trees", "use", "Žížalovi", "--json"])).json;
  assert.equal(j.here.name, "Lhotákovi");
  assert.equal(j.here.by, "folder");
  // where nothing goes before the choice: as it was
  for (const cwd of [w.dir, w.treeDir("Žížalovi")]) {
    const o = await w.ok(["trees", "use", "Žížalovi"], { cwd });
    assert.match(o.out, /^teď se pracuje na „Žížalovi“ \(.+\)\n$/u);
  }
  const env = await w.ok(["trees", "use", "Žížalovi"], { cwd: w.dir, env: { STROM_TREE: "Lhotákovi" } });
  assert.match(env.out, /Je tu nastavené STROM_TREE, dál se proto pracuje na „Lhotákovi“/u);
  // a tree made here
  assert.match((await w.ok(["init", "Křovákovi"])).out, /V této složce se dál pracuje na „Lhotákovi“/u);
  assert.doesNotMatch((await w.ok(["init", "Mrkvovi"], { cwd: w.dir })).out, /V této složce/u);
  // one unpacked here: no "go on: strom" that would open the other
  const a = new World();
  await a.withTree("Sedmikráskovi");
  const zip = path.join(a.dir, "s.zip");
  await a.ok(["pack", "--out", zip]);
  const u = await w.ok(["unpack", zip], { answers: ["a"] });
  assert.match(u.out, /V této složce se dál pracuje na „Lhotákovi“/u);
  assert.doesNotMatch(u.out, /Dál: /u);
  a.cleanup();
  w.cleanup();
});

test("the menu of a tree named outright (STROM_TREE, --tree): it stays with it, said — never a conversation in another tree than the one made", opts, async () => {
  const w = await world();
  const env = { STROM_TREE: "Lhotákovi" };
  const r = await w.ok([], { tty: true, cwd: w.dir, env, answers: ["6", "3", "Křovákovi", "6", "3", "0"] });
  assert.deepEqual(startedIn(w), [], "no conversation in the other one");
  assert.match(r.out, /Nabídka zůstává u „Lhotákovi“: .+ „Křovákovi“ se otevře/u);
  assert.match(r.out, /Nabídka zůstává u „Lhotákovi“: .+ „Žížalovi“ se otevře/u);
  assert.deepEqual(shown(r.out), ["Lhotákovi", "Lhotákovi", "Lhotákovi"]);
  // --tree: what the menu starts works on that one, whatever folder it is in
  const f = await w.ok(["menu", "--tree", "Žížalovi"], { tty: true, answers: ["1", "0"] });
  assert.deepEqual(shown(f.out), ["Žížalovi", "Žížalovi"]);
  assertAgentIn(w, "Žížalovi");
  w.cleanup();
});

test("installed from the Strom app in the folder of another tree: the menu after it is of the research just made", { skip: !hasGit || process.platform === "win32" }, async () => {
  const w = await world();
  // no agent here (nothing of one asked); the app hands nothing over in time: the research made waits for it
  w.env.PATH = [path.dirname(process.execPath), "/usr/bin", "/bin"].join(path.delimiter);
  w.env.STROM_ADOPT_WAIT_MS = "1000";
  const env = { STROM_FROM_APP: "SW5zdGFsbGVkLWZyb20tdGhlLWFwcC1tYXJrLTAwMDQ", STROM_FROM_APP_NAME: "Křovákovi" };
  try {
    const r = await w.ok([], { tty: true, env, answers: ["n", "n", "", "", "", "0"] });
    assert.deepEqual(shown(r.out), ["Křovákovi"], r.out);
    assert.ok(sameFolder(current(w)!, w.treeDir("Křovákovi")));
  } finally {
    await w.run(["live", "stop"], { cwd: w.treeDir("Křovákovi") });
  }
  w.cleanup();
});
