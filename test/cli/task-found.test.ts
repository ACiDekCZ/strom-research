// The small research of a task handed over put in place (spec 201 U3, core/taskfound.ts): whole and in order, once, with
// numbers of its own; all of it or nothing, whatever ends it in the middle; nothing here before is touched; the word of
// the hand-over in the person's settings alone. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { hasGit, World } from "../helpers.ts";
import { settingsKeptFrom } from "../../src/agents/files.ts";
import { StromError } from "../../src/core/errors.ts";
import { stringifyCanonical } from "../../src/core/json.ts";
import { ALL_PREFIXES, type TreeConfig } from "../../src/core/model.ts";
import { foundCommit, foundName, foundTask, handoverToken, noteFiles, type FoundOptions, type FoundStep } from "../../src/core/taskfound.ts";
import { readTaskPack } from "../../src/core/taskopen.ts";
import { packTask, writeTaskPack } from "../../src/core/taskpack.ts";
import { knownTreesIn, Tree } from "../../src/core/tree.ts";
import { FORMAT_1, changed, filesOf, hash, partsOf, zipped, type Parts } from "./task-open.helpers.ts";
import { image, world, type Raw } from "./task-cut.helpers.ts";

const opts = { skip: !hasGit };
const STEPS: FoundStep[] = ["noted", "image", "created", "written", "committed", "token"];
const sample = (of: "person" | "own") => path.join(FORMAT_1, `${of}.zip`);

interface Place { w: World; o: FoundOptions; trees: string; shared: string; settings: string }

function placeOf(w: World): Place {
  const trees = path.dirname(w.treeDir("x"));
  const shared = path.join(w.home, "shared");
  return { w, trees, shared, settings: w.env.STROM_CONFIG_DIR!, o: { treesDir: trees, shared, env: w.env, known: () => knownTreesIn(trees) } };
}

/** A computer with a research of its own. */
async function computer(): Promise<Place> {
  const w = new World();
  await w.withTree("Zkušební rodina");
  return placeOf(w);
}

/** Everything there: each folder of the images, each file with its content's hash. */
function state(p: Place): string[] {
  const out: string[] = [];
  for (const dir of [p.trees, p.shared, p.settings])
    for (const e of fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true, withFileTypes: true }) : []) {
      const f = path.join(e.parentPath, e.name);
      if (e.isFile()) out.push(`${f} ${hash(fs.readFileSync(f))}`);
      else if (e.isDirectory() && dir !== p.settings) out.push(f);
    }
  return [...new Set(out)].sort();
}

const imagesOf = (p: Place, of: "person" | "own") => partsOf(of).manifest.media.map((m) => {
  const sha = String(m.sha256);
  return path.join(p.shared, "media", sha.slice(0, 2), sha.slice(2, 4), `${sha}${path.extname(String(m.file))}`);
});
const tokenOf = (of: "person" | "own") => String(partsOf(of).manifest.handover.token);
const idOf = (of: "person" | "own") => String(partsOf(of).manifest.handover.id);
const git = (root: string, ...args: string[]) => execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

test("a package becomes a research of its own: whole, checked without a mistake, its commit the base of the way back", opts, async () => {
  for (const which of ["person", "own"] as const) {
    const p = await computer();
    const before = new Set(state(p));
    const pack = readTaskPack(sample(which));
    const r = foundTask(pack, p.o);
    const parts = partsOf(which);
    const task = String(parts.manifest.task);
    assert.deepEqual([r.already, r.task, r.images, r.imagesHad, r.leftOut], [false, parts.manifest.task, new Set(imagesOf(p, which)).size, 0, []]);
    assert.equal(path.dirname(r.root), p.trees);
    assert.ok(path.basename(r.root).startsWith(`${task} `));

    const tree = Tree.open(r.root, p.w.env);
    assert.equal(tree.lang, parts.manifest.lang);
    // every record as it was read, no other
    assert.deepEqual(pack.records.map((x) => stringifyCanonical(tree.get(x.id))), pack.records.map((x) => stringifyCanonical(x)));
    assert.equal(git(r.root, "ls-files", "data").split("\n").filter((f) => /\/[A-Z]\d+\.json$/u.test(f)).length, pack.records.length);
    for (const f of imagesOf(p, which)) assert.equal(hash(fs.readFileSync(f)), path.basename(f, path.extname(f)));
    for (const n of pack.notes) assert.equal(fs.readFileSync(path.join(r.root, "notes", ...n.name.split("/")), "utf8"), n.text);

    const h = tree.config.handover!;
    assert.deepEqual([h.id, h.task, h.for, h.protected, h.pack], [idOf(which), task, which, parts.manifest.handover.protected, parts.manifest.records.sha256]);
    assert.deepEqual([h.stubs, h.hidden, h.accepts], [parts.manifest.stubs, parts.manifest.hidden, parts.manifest.accepts]);
    // read as they were sent: nothing to say of any
    assert.deepEqual([h.sent, h.leftOut], [undefined, undefined]);

    // strom's own checks, those a person runs
    for (const cmd of ["check", "verify"]) {
      const said = await p.w.ok([cmd, "--json"], { cwd: r.root });
      assert.equal((JSON.parse(said.out) as { ok: boolean }).ok, true, `${cmd}: ${said.out}`);
    }
    assert.equal(git(r.root, "status", "--porcelain").trim(), "");

    // the numbers of what is found here
    tree.withTreeLock(() => {
      for (const prefix of Object.values(ALL_PREFIXES)) assert.equal(tree.allocate(prefix), `${prefix}900001`);
    });

    // the commit it came in with, whatever is committed later
    const base = foundCommit(tree)!;
    assert.equal(base, git(r.root, "rev-parse", "HEAD").trim());
    tree.withTreeLock(() => tree.put({ ...tree.get(task)!, updated: "2026-03-01T00:00:00.000Z" }, { op: "task.edit", targets: [task], summary: task }));
    tree.commit("later");
    assert.equal(foundCommit(tree), base);

    // what was here is as it was
    const now = new Set(state(p));
    for (const line of before) assert.ok(now.has(line), line);
    assert.deepEqual(fs.readdirSync(p.trees).filter((n) => n.startsWith(".strom")), []);
    assert.deepEqual(fs.readdirSync(path.join(p.settings, "handovers")), [`${idOf(which)}.json`]);
  }
});

test("the word of the hand-over: in the person's settings alone, read by nobody else, kept from every agent", opts, async () => {
  const p = await computer();
  const said = JSON.stringify(foundTask(readTaskPack(sample("own")), p.o));
  const token = tokenOf("own");
  assert.equal(handoverToken(p.w.env, idOf("own")), token);
  const file = path.join(p.settings, "handovers", `${idOf("own")}.json`);
  if (process.platform !== "win32") {
    assert.equal(fs.statSync(file).mode & 0o777, 0o600);
    assert.equal(fs.statSync(path.dirname(file)).mode & 0o777, 0o700);
  }
  assert.ok(!said.includes(token));
  const root = (JSON.parse(said) as { root: string }).root;
  const with_ = [p.trees, p.shared, p.settings].flatMap((d) => fs.readdirSync(d, { recursive: true, withFileTypes: true })).filter((e) => e.isFile()).map((e) => path.join(e.parentPath, e.name)).filter((f) => fs.readFileSync(f).includes(token));
  assert.deepEqual(with_, [file]);
  // git keeps its files packed: the whole history as text
  assert.ok(!git(root, "log", "--all", "-p", "--format=%B").includes(token));
  for (const cmd of [["log"], ["status"], ["task", "show", "T0004", "--json"], ["config", "--json"]]) {
    const r = await p.w.run(cmd, { cwd: root });
    assert.ok(!`${r.out}${r.err}`.includes(token), cmd.join(" "));
  }
  // an isolated installation, the research inside the settings' folder: the words are still kept from its agent
  const inside = settingsKeptFrom(path.join(p.w.dir, "none"), [path.join(p.w.dir, "none", "research")]);
  assert.deepEqual(inside.find((x) => path.basename(x.path) === "handovers")?.folder, true);
});

test("the same package again: the research it became, nothing written", opts, async () => {
  const p = await computer();
  const first = foundTask(readTaskPack(sample("person")), p.o);
  const was = state(p);
  // renamed and moved by the person meanwhile, too
  const again = foundTask(readTaskPack(sample("person")), p.o);
  assert.deepEqual([again.already, again.root, again.name], [true, first.root, first.name]);
  assert.deepEqual(state(p), was);
  const other = path.join(p.trees, "Jinak");
  fs.renameSync(first.root, other);
  assert.equal(foundTask(readTaskPack(sample("person")), p.o).root, other);
});

test("a package of a research of this computer is not opened beside it", opts, async () => {
  const x = await world();
  const p = placeOf(x.w);
  const file = path.join(x.w.home, "úkol.zip");
  writeTaskPack(x.tree, packTask(x.tree, "T0001", { audience: "other", shared: x.shared }), file, { to: "Žofie Lhotáková", readme: "x", commit: () => void x.tree.commit("handed over") });
  const was = state(p);
  assert.throws(() => foundTask(readTaskPack(file), p.o), (e: StromError) => e.code === "taskpack.own" && e.params?.task === "T0001" && e.params?.name === "Lhotákovi");
  assert.deepEqual(state(p), was);
  // on another computer it opens
  const q = await computer();
  assert.equal(foundTask(readTaskPack(file), q.o).already, false);
});

test("a failure at any step leaves nothing of it; an image that was here stays as it is", opts, async () => {
  const p = await computer();
  const had = imagesOf(p, "person")[0]!;
  fs.mkdirSync(path.dirname(had), { recursive: true });
  fs.writeFileSync(had, "what the person has here");
  const old = path.join(p.w.dir, "staré nastavení"); // where an older strom of Windows looks for the keys
  p.w.env.STROM_TEST_OLD_SETTINGS = old;
  const was = state(p);
  for (const step of STEPS) {
    assert.throws(() => foundTask(readTaskPack(sample("person")), { ...p.o, at: (s) => { if (s === step) throw new Error(`ended at ${step}`); } }), new RegExp(`ended at ${step}`, "u"));
    assert.deepEqual(state(p), was, step);
    assert.deepEqual(fs.existsSync(path.join(old, "keys")) ? fs.readdirSync(path.join(old, "keys")) : [], [], step);
  }
  // an image exchanged in the file between its check and its use
  const pack = readTaskPack(sample("person"));
  assert.throws(() => foundTask({ ...pack, read: () => { throw new Error("no longer there"); } }, p.o), /no longer there/u);
  assert.deepEqual(state(p), was);
  const r = foundTask(pack, p.o);
  assert.equal(r.imagesHad, 1);
  assert.equal(fs.readFileSync(had, "utf8"), "what the person has here");
});

/** An opening in a process of its own, `then` done to it at a step. */
function elsewhere(p: Place, file: string, step: FoundStep, then: string): ReturnType<typeof spawnSync> {
  const src = (f: string) => JSON.stringify(pathToFileURL(path.join(import.meta.dirname, "..", "..", "src", "core", f)).href);
  const script = path.join(p.w.dir, "open.mjs");
  fs.writeFileSync(script, `
import { foundTask } from ${src("taskfound.ts")};
import { readTaskPack } from ${src("taskopen.ts")};
import { knownTreesIn } from ${src("tree.ts")};
const [file, treesDir, shared, step] = process.argv.slice(2);
const r = foundTask(readTaskPack(file), { treesDir, shared, env: process.env, known: () => knownTreesIn(treesDir), at: (s) => { if (s === step) { ${then} } } });
process.stdout.write(r.root);
`);
  return spawnSync(process.execPath, [script, file, p.trees, p.shared, step], { encoding: "utf8", env: { ...process.env, ...p.w.env } });
}

test("ended by force at any step: no research is seen, and the next opening takes back the rest", opts, async () => {
  const p = await computer();
  const had = imagesOf(p, "person")[0]!;
  fs.mkdirSync(path.dirname(had), { recursive: true });
  fs.writeFileSync(had, "what the person has here");
  const trees = knownTreesIn(p.trees).map((t) => t.root);
  const was = state(p);
  for (const step of STEPS) {
    const r = elsewhere(p, sample("person"), step, `process.kill(process.pid, "SIGKILL");`);
    assert.notEqual(r.status, 0, step);
    assert.notDeepEqual(state(p), was, `${step}: something was there to be taken back`);
    assert.deepEqual(knownTreesIn(p.trees).map((t) => t.root), trees, step);
    // the next opening, of whatever package: here one that fails at its first step
    assert.throws(() => foundTask(readTaskPack(sample("own")), { ...p.o, at: () => { throw new Error("enough"); } }), /enough/u);
    assert.deepEqual(state(p), was, step);
  }
  // after its last step it is whole: only its note was left
  const r = elsewhere(p, sample("person"), "moved", `process.kill(process.pid, "SIGKILL");`);
  assert.notEqual(r.status, 0);
  const again = foundTask(readTaskPack(sample("person")), p.o);
  assert.equal(again.already, true);
  assert.equal(handoverToken(p.w.env, idOf("person")), tokenOf("person"));
  assert.deepEqual(fs.readdirSync(path.join(p.settings, "handovers")), [`${idOf("person")}.json`]);
  await p.w.ok(["check"], { cwd: again.root });
});

test("Ctrl+C in the middle: the research is whole", { skip: !hasGit || process.platform === "win32" }, async () => {
  const p = await computer();
  const r = elsewhere(p, sample("own"), "created", `process.kill(process.pid, "SIGINT");`);
  assert.equal(r.status, 0, String(r.stderr));
  await p.w.ok(["check"], { cwd: String(r.stdout) });
});

test("an image another research took up meanwhile is not taken away with the rest", opts, async () => {
  const p = await computer();
  const file = imagesOf(p, "person")[0]!;
  const sha = path.basename(file, path.extname(file));
  const mine = Tree.open(p.w.cwd, p.w.env);
  const at = (s: FoundStep) => {
    if (s !== "committed") return;
    const m = { id: "M0001", type: "media", created: "2026-01-02T03:04:05.000Z", updated: "2026-01-02T03:04:05.000Z", ...image("jedna"), sha, file: path.relative(p.shared, file).split(path.sep).join("/") };
    mine.withTreeLock(() => mine.put(m as never, { op: "import", targets: ["M0001"], summary: "M0001" }));
    throw new Error("ended");
  };
  assert.throws(() => foundTask(readTaskPack(sample("person")), { ...p.o, at }), /ended/u);
  assert.ok(fs.existsSync(file));
  assert.deepEqual(imagesOf(p, "person").slice(1).filter((f) => f !== file && fs.existsSync(f)), []);
});

test("another word under a number opened here before is no package of it", opts, async () => {
  const p = await computer();
  const first = foundTask(readTaskPack(sample("person")), p.o);
  fs.rmSync(first.root, { recursive: true });
  const was = state(p);
  const forged = changed(path.join(p.w.dir, "podvrh.zip"), "person", (x) => void (x.manifest.handover.token = "A".repeat(43)));
  assert.throws(() => foundTask(readTaskPack(forged), p.o), (e: StromError) => e.code === "taskpack.bad");
  assert.deepEqual(state(p), was);
  // the package itself opens once more, a failure on the way keeps the word that was here
  assert.throws(() => foundTask(readTaskPack(sample("person")), { ...p.o, at: (s) => { if (s === "token") throw new Error("ended"); } }), /ended/u);
  assert.deepEqual(state(p), was);
  assert.equal(foundTask(readTaskPack(sample("person")), p.o).already, false);
});

test("a record taken in another shape: the hash it was sent with is kept, for it alone", opts, async () => {
  const p = await computer();
  let raw: Raw[] = [];
  const file = changed(path.join(p.w.dir, "jiný tvar.zip"), "person", (x: Parts) => {
    x.of("M0001").mime = "image/png"; // its content says otherwise, or nothing
    x.of("P0002").colour = "of a strom to come";
    (x.of("S0001") as Raw).title = "Křest\u0007 1850";
    raw = x.records;
  });
  const pack = readTaskPack(file);
  const r = foundTask(pack, p.o);
  const tree = Tree.open(r.root, p.w.env);
  const h = tree.config.handover!;
  const sha = (id: string) => hash(stringifyCanonical(raw.find((x) => x.id === id)));
  const differ = raw.filter((x) => hash(fs.readFileSync(path.join(r.root, git(r.root, "ls-files", `data/*/${String(x.id)}.json`).trim()))) !== sha(String(x.id))).map((x) => String(x.id)).sort();
  assert.ok(differ.includes("P0002") && differ.includes("S0001"));
  assert.deepEqual(h.sent, Object.fromEntries(differ.map((id) => [id, sha(id)])));
  assert.deepEqual(h.leftOut, ["person.colour"]);
});

test("what this strom did not take is said in lines fit to be shown", () => {
  const w = new World();
  const pack = readTaskPack(changed(path.join(w.dir, "neznámé.zip"), "person", (x) => {
    x.of("P0002")[`\u001b[2J${"dlouhé ".repeat(40)}`] = 1;
    for (let i = 0; i < 300; i++) x.of("P0003")[`pole${i}`] = i;
  }));
  assert.equal(pack.leftOut.length, 100);
  for (const s of pack.leftOut) assert.ok(s.length <= 80 && !/\p{Cc}/u.test(s), JSON.stringify(s));
});

test("the hooks of the person hear nothing of a founding", opts, async () => {
  const p = await computer();
  const was = Tree.onCommit;
  const heard: string[] = [];
  Tree.onCommit = (t) => void heard.push(t.root);
  try {
    foundTask(readTaskPack(sample("person")), p.o);
    assert.deepEqual(heard, []);
    assert.ok(Tree.onCommit);
  } finally {
    Tree.onCommit = was;
  }
});

test("its folder: a name every system takes, short, a free one", opts, async () => {
  assert.equal(foundName({ task: "T0042", title: "  Křest\nVojtěcha\u202e Lhotáka " }), "T0042 Křest Vojtěcha Lhotáka");
  const long = foundName({ task: "T0042", title: "Najít křest ".repeat(50) });
  assert.ok([...long].length <= 48 && long.endsWith("…"), long);
  assert.equal(foundName({ task: "T0042", title: "" }), "T0042");
  assert.ok(Buffer.byteLength(foundName({ task: "T0042", title: "山田太郎の洗礼".repeat(50) })) < 200);

  const p = await computer();
  const make = (n: number, title: string) => changed(path.join(p.w.dir, `ú ${n}.zip`), "person", (x) => {
    x.manifest.title = title;
    x.manifest.handover.id = `00000000-0000-4000-8000-00000000000${n}`;
  });
  const names = [[1, "../../CON: Křest? <Lhota> \\ konec. . "], [2, "../../CON: Křest? <Lhota> \\ konec. . "]].map(([n, title]) => {
    const r = foundTask(readTaskPack(make(n as number, title as string)), p.o);
    assert.equal(path.dirname(r.root), p.trees);
    return path.basename(r.root);
  });
  assert.doesNotMatch(names[0]!, /[<>:"/\\|?*]|[. ]$/u);
  assert.equal(names[1], `${names[0]} (2)`);
});

test("the notes: under names every disk takes, none an agent reads as its instructions", () => {
  const files = (...names: string[]) => noteFiles(names.map((name) => ({ name, text: name }))).map((n) => n.name);
  assert.deepEqual(files("Paměti.md", "Rodina/dopis.txt"), ["Paměti.md", "Rodina/dopis.txt"]);
  assert.deepEqual(files("CLAUDE.md", "a/AGENTS.md", "a/claude.local.md", "Claudie.md"), ["note CLAUDE.md", "a/note AGENTS.md", "a/note claude.local.md", "Claudie.md"]);
  assert.deepEqual(files("a.md", "A.md", "a (2).md"), ["a.md", "A (2).md", "a (2) (2).md"]);
  // a file and a folder of one name
  const both = files("a.md", "a.md/b.md");
  assert.equal(both[0], "a.md");
  assert.ok(!both[1]!.startsWith("a.md/"), both[1]);
  for (const name of [`${"dlouhá poznámka ".repeat(12)}.md`, `${"složka/".repeat(20)}x.md`, `${"記".repeat(180)}.md`, `${"👩‍👩‍👧".repeat(30)}.txt`]) {
    const got = files(name, name);
    assert.equal(new Set(got).size, 2);
    for (const g of got) assert.ok(g.length <= 90 && g.split("/").every((x) => Buffer.byteLength(x) <= 240) && [".md", ".txt"].includes(path.extname(g)), g);
  }
});

test("a file made to harm, or damaged, leaves nothing on the disk", opts, async () => {
  const p = await computer();
  const parts = filesOf(partsOf("own"));
  const at = (n: number) => path.join(p.w.dir, `vadný ${n}.zip`);
  const whole = fs.readFileSync(sample("own"));
  fs.writeFileSync(at(1), whole.subarray(0, whole.length / 2));
  const files = [
    at(1),
    zipped(at(2), [...parts, ["../venku.md", Buffer.from("x")]]),
    zipped(at(3), [...parts, ["texts/../../venku.md", Buffer.from("x")]]),
    zipped(at(4), [...parts, parts[0]!]),
    changed(at(5), "own", (x) => void (x.manifest.minFormat = 99)),
    changed(at(6), "own", (x) => void (x.manifest.handover.id = "../../venku")),
  ];
  const was = state(p);
  for (const f of files) {
    assert.throws(() => foundTask(readTaskPack(f), p.o), (e: StromError) => String(e.code).startsWith("taskpack."), path.basename(f));
    assert.deepEqual(state(p), was, path.basename(f));
  }
});

test("the longest names there can be stay within the 260 characters of a path on Windows", opts, async () => {
  const p = await computer();
  const file = changed(path.join(p.w.dir, "dlouhý.zip"), "person", (x) => void (x.manifest.title = "Nejdelší zadání úkolu ".repeat(40)));
  const note = { name: `${"velmi dlouhá složka/".repeat(6)}${"poznámka ".repeat(15)}.md`, text: "x" };
  const pack = readTaskPack(file);
  const r = foundTask({ ...pack, notes: [note] }, p.o);
  const longest = Math.max(...fs.readdirSync(r.root, { recursive: true }).map((f) => path.join(r.root, String(f)).length - p.trees.length));
  // C:\\Users\\<a name of twenty>\\OneDrive\\Documents\\Strom, with room to spare
  assert.ok(longest + 90 < 260, String(longest));
});
