// K074: a research strom works on is one a link of the Strom app finds — its folder outside the trees' folder (or the
// trees' folder itself) remembered by its bridge and its menu, never the tree worked on changed; strom doctor says one it
// does not know; the console Windows opens for a link keeps what went wrong on the screen until Enter.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit, readJsonFile } from "../helpers.ts";
import { isLinkWindow } from "../../src/core/links.ts";
import { rememberTree, treeKnown } from "../../src/core/remember.ts";
import { Settings } from "../../src/core/config.ts";

const opts = { skip: !hasGit };
const NOTREE = /Výzkum, pro který odkaz je, na tomto počítači není/;

function config(w: World): Record<string, unknown> {
  return readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json"));
}

/** strom's memory of the research taken away, as an older strom left it (it never had it): the trees' folder's alone. */
function forget(w: World, root: string): void {
  const file = path.join(w.env.STROM_CONFIG_DIR!, "config.json");
  const c = config(w) as { extraTrees?: string[]; seenTrees?: { root: string }[] };
  c.extraTrees = (c.extraTrees ?? []).filter((r) => path.resolve(r) !== path.resolve(root));
  if (!c.extraTrees.length) delete c.extraTrees;
  if (c.seenTrees) c.seenTrees = c.seenTrees.filter((s) => path.resolve(s.root) !== path.resolve(root));
  fs.writeFileSync(file, JSON.stringify(c, null, 2));
}

/** A world with one research in the trees' folder (worked on: strom trees use) and one strom does not know at `root`. */
async function twoResearches(w: World, root: (w: World) => string): Promise<{ id: string; root: string; current: string }> {
  await w.ok(["setup", "--yes"]);
  w.historyAsked();
  await w.ok(["init", "Lhotovi"]);
  const current = w.treeDir("Lhotovi");
  const at = root(w);
  const made = path.join(w.dir, "made here");
  await w.ok(["init", "Lhotákovi", "--dir", made]);
  if (path.resolve(at) !== path.resolve(made)) {
    // the research moved where it lies (the trees' folder itself: beside its shared folder)
    fs.mkdirSync(at, { recursive: true });
    for (const name of fs.readdirSync(made)) fs.renameSync(path.join(made, name), path.join(at, name));
    fs.rmdirSync(made);
  }
  forget(w, made);
  forget(w, at);
  await w.ok(["trees", "use", current]);
  const id = readJsonFile(path.join(at, "strom.json")).id as string;
  return { id, root: at, current };
}

test("a research outside the trees' folder: doctor says it, its bridge remembers it, a link from elsewhere finds it — the tree worked on stays", opts, async () => {
  const w = new World();
  try {
    const { id, root, current } = await twoResearches(w, (x) => path.join(x.dir, "jinde", "Lhotákovi"));
    const link = `strom-research://sessions?tree=${id}`;
    // before: the link from another folder does not find it; doctor in its folder says so, with what adds it
    const before = await w.run(["link", "open", link], { tty: true, answers: [""], cwd: w.dir });
    assert.match(before.out, NOTREE);
    assert.match(before.out, /strom trees use \./);
    const doc = await w.run(["doctor", "--json"], { cwd: root });
    const trees = (doc.json.checks as { name: string; status: string; detail: string; fix?: string }[]).find((c) => c.name === "trees")!;
    assert.equal(trees.status, "warn", JSON.stringify(trees));
    assert.equal(trees.fix, "strom trees use .");
    assert.match(trees.detail, /Lhotákovi/);
    // the research's bridge started in its folder: remembered among the family trees
    await w.ok(["live", "start", "--json"], { cwd: root });
    try {
      const c = config(w) as { extraTrees?: string[]; currentTree?: string };
      assert.ok((c.extraTrees ?? []).some((r) => path.resolve(r) === path.resolve(root)), JSON.stringify(c.extraTrees));
      // never the tree worked on chosen for the person
      assert.equal(path.resolve(c.currentTree!), path.resolve(current));
      assert.match(fs.readFileSync(path.join(root, ".strom", "live.log"), "utf8"), /remembered among the family trees/);
      // the link from another folder finds it now
      const after = await w.run(["link", "open", link], { tty: true, answers: [""], cwd: w.dir });
      assert.doesNotMatch(after.out, NOTREE);
      const listed = (await w.ok(["trees", "--json"], { cwd: w.dir })).json.trees as { root: string }[];
      assert.equal(listed.filter((t) => path.resolve(t.root) === path.resolve(root)).length, 1);
      // doctor: all well
      const again = await w.run(["doctor", "--json"], { cwd: root });
      assert.equal((again.json.checks as { name: string; status: string }[]).find((x) => x.name === "trees")!.status, "ok");
    } finally {
      await w.run(["live", "stop"], { cwd: root });
    }
  } finally {
    w.cleanup();
  }
});

test("a research in the trees' folder itself: its menu remembers it, once — a link finds it, the tree worked on stays", opts, async () => {
  const w = new World();
  try {
    const { id, root, current } = await twoResearches(w, (x) => x.home);
    assert.equal(treeKnown(new Settings(w.env, {}), root), false);
    await w.ok([], { tty: true, answers: ["0", "0", "0"], cwd: root });
    const c = config(w) as { extraTrees?: string[]; currentTree?: string };
    assert.deepEqual((c.extraTrees ?? []).map((r) => path.resolve(r)), [path.resolve(root)]);
    assert.equal(path.resolve(c.currentTree!), path.resolve(current));
    const after = await w.run(["link", "open", `strom-research://sessions?tree=${id}`], { tty: true, answers: [""], cwd: w.dir });
    assert.doesNotMatch(after.out, NOTREE);
    // known now: nothing written again, never twice (also by another way to its folder)
    assert.equal(rememberTree(new Settings(w.env, {}), root), false);
    if (process.platform !== "win32") {
      const alias = path.join(w.dir, "alias");
      fs.symlinkSync(root, alias);
      assert.equal(rememberTree(new Settings(w.env, {}), alias), false);
    }
    assert.equal((config(w) as { extraTrees?: string[] }).extraTrees!.length, 1);
  } finally {
    w.cleanup();
  }
});

test("a research strom knows already, or strom not set up: nothing remembered", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotovi");
    assert.equal(rememberTree(new Settings(w.env, {}), w.cwd), false);
    assert.equal((config(w) as { extraTrees?: string[] }).extraTrees, undefined);
    const bare = new World();
    try {
      fs.mkdirSync(path.join(bare.dir, "x"));
      assert.equal(rememberTree(new Settings(bare.env, {}), w.cwd), false);
      assert.ok(!fs.existsSync(path.join(bare.env.STROM_CONFIG_DIR!, "config.json")));
    } finally {
      bare.cleanup();
    }
  } finally {
    w.cleanup();
  }
});

test("the console Windows opens for a link: which one it is", () => {
  assert.equal(isLinkWindow(true, {}, "win32"), true);
  // a window strom opened itself: its script waits on an error by itself
  assert.equal(isLinkWindow(true, { STROM_HANDOVER: "1" }, "win32"), false);
  // no terminal (a window of the system says it), another system (its terminal stays)
  assert.equal(isLinkWindow(false, {}, "win32"), false);
  assert.equal(isLinkWindow(true, {}, "darwin"), false);
  assert.equal(isLinkWindow(true, {}, "linux"), false);
});

/** The test as on Windows: process.platform win32 for what it runs, the process's own title kept. */
async function asOnWindows<T>(f: () => Promise<T>): Promise<T> {
  const platform = Object.getOwnPropertyDescriptor(process, "platform")!;
  const title = process.title;
  Object.defineProperty(process, "platform", { ...platform, value: "win32" });
  try {
    return await f();
  } finally {
    Object.defineProperty(process, "platform", platform);
    process.title = title;
  }
}

test("the console Windows opened for a link: what went wrong waits for Enter — a research not found, a bad link, an error", { skip: !hasGit || process.platform === "win32" }, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotovi");
    const id = readJsonFile(path.join(w.cwd, "strom.json")).id as string;
    const other = "0f8c2d4e-1b2a-4c3d-9e8f-7a6b5c4d3e2f";
    // not found: said, then Enter closes the window (the answer taken)
    const notree = await asOnWindows(() => w.run(["link", "open", `strom-research://sessions?tree=${other}`], { tty: true, answers: [""], cwd: w.dir }));
    assert.match(notree.out, NOTREE);
    assert.match(notree.out, /Enter zavře okno\./);
    assert.ok(notree.out.indexOf("Enter zavře okno.") > notree.out.search(NOTREE), notree.out);
    // a link strom cannot read
    const bad = await asOnWindows(() => w.run(["link", "open", "strom-research://nic?tree=x"], { tty: true, answers: [""], cwd: w.dir }));
    assert.match(bad.out, /Enter zavře okno\./);
    // a window strom opened itself (its .cmd pauses on an error): as before
    const handed = await asOnWindows(() => w.run(["link", "open", `strom-research://sessions?tree=${other}`], { tty: true, answers: [""], cwd: w.dir, env: { STROM_HANDOVER: "1" } }));
    assert.match(handed.out, NOTREE);
    assert.doesNotMatch(handed.out, /Enter zavře okno\./);
    // an error of the command (a research of a newer strom): printed, then Enter
    const file = path.join(w.cwd, "strom.json");
    fs.writeFileSync(file, JSON.stringify({ ...readJsonFile(file), schema: 999 }, null, 2));
    const failed = await asOnWindows(() => w.run(["link", "open", `strom-research://sessions?tree=${id}`], { tty: true, answers: [""], cwd: w.dir }));
    assert.notEqual(failed.code, 0);
    assert.ok(failed.err.length > 0, failed.out);
    assert.match(failed.out, /Enter zavře okno\./);
    // elsewhere (macOS, Linux): the terminal's own, nothing waits
    const here = await w.run(["link", "open", `strom-research://sessions?tree=${other}`], { tty: true, answers: [""], cwd: w.dir });
    assert.doesNotMatch(here.out, /Enter zavře okno\./);
  } finally {
    w.cleanup();
  }
});
