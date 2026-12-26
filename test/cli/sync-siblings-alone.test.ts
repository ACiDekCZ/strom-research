// Siblings of no known parents (a family of children alone) given parents in the Strom app: each of them moved, the last
// one too — the family left with nobody is retracted, its record keeping that child (a family with no member at all is
// no valid record). Found in a real research (2026-12-26): of two children the second stayed out, "a family needs at
// least one member". What an older strom left out so is written by the next send: of the same copy, and of one that
// loaded the research since (without the parents) alike — the family made once, the children in it once.

import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { appModule, appSrc } from "../strom-app-src.ts";
import { exportGedcom } from "../../src/gedcom/export.ts";
import { Tree } from "../../src/core/tree.ts";
import type { Conflict, Family, Hypothesis } from "../../src/core/model.ts";
import { SYNC_INBOX } from "../../src/core/sync.ts";

const opts = { skip: !hasGit };
const FROM_APP = { env: { STROM_FOR_APP: "1" } };
const NAMES = ["Věra", "Norbert", "Žofie"];
const APP_TREE = "tree_1790000000000_lhota";

const open = (w: World) => Tree.open(w.cwd, w.env);
const head = (w: World) => execFileSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).trim();
/** The families alive: partners, children. */
const alive = (w: World) => open(w).list<Family>("family").filter((f) => !f.retracted).map((f) => [f.id, f.partners.join("+"), f.children.map((c) => c.person).join(" ")]);
const whole = (w: World) => open(w).list<Family>("family").filter((f) => !f.retracted).map(({ updated: _u, ...f }) => f);

/** `n` siblings of no known parents: P0001…, the family F0001. */
async function siblings(n: number): Promise<World> {
  const w = new World();
  await w.withTree("Lhotákovi");
  for (const name of NAMES.slice(0, n)) await w.ok(["person", "add", `${name} /Lhoták/`, "--sex", "U"]);
  await w.ok(["family", "add", ...NAMES.slice(0, n).flatMap((_, i) => ["--child", `P${i + 1}`])]);
  return w;
}

/** The app's file: the siblings, those of `given` (1…) the children of Karel and Louisa, the others as they were. */
function file(w: World, n: number, given: number[], more: { since?: string; parents?: [string, string]; job?: string } = {}): string {
  const id = JSON.parse(fs.readFileSync(path.join(w.cwd, "strom.json"), "utf8")).id as string;
  const own = (ref: string | undefined) => (ref ? [`1 REFN ${ref}`, "2 TYPE strom-research"] : []);
  const left = NAMES.slice(0, n).flatMap((_, i) => (given.includes(i + 1) ? [] : [i + 1]));
  const parents = given.length || more.parents;
  return [
    "0 HEAD", "1 SOUR STROM", "2 VERS 3.42.0", "1 GEDC", "2 VERS 5.5.1", "1 CHAR UTF-8", `1 _STROM_TREE ${id}`, `1 _STROM_HEAD ${head(w)}`, `1 _STROM_APP_TREE ${APP_TREE}`,
    ...(more.since ? [`1 _STROM_SINCE ${more.since}`] : []),
    ...NAMES.slice(0, n).flatMap((name, i) => [`0 @I${i + 1}@ INDI`, `1 NAME ${name} /Lhoták/`, "1 SEX U", ...own(`P000${i + 1}`), ...(i === 0 && more.job ? ["1 OCCU " + more.job] : []), `1 FAMC @${given.includes(i + 1) ? "F2" : "F1"}@`]),
    ...(parents ? ["0 @I8@ INDI", "1 NAME Karel /Lhoták/", "1 SEX M", ...own(more.parents?.[0]), "1 FAMS @F2@", "0 @I9@ INDI", "1 NAME Louisa /Lhotová/", "1 SEX F", ...own(more.parents?.[1]), "1 FAMS @F2@"] : []),
    ...(left.length ? ["0 @F1@ FAM", ...left.map((i) => `1 CHIL @I${i}@`)] : []),
    ...(parents ? ["0 @F2@ FAM", "1 HUSB @I8@", "1 WIFE @I9@", ...given.map((i) => `1 CHIL @I${i}@`)] : []),
    "0 TRLR", "",
  ].join("\n");
}

/** Sent as the bridge keeps it, written. */
async function send(w: World, intake: string, text: string): Promise<Record<string, any>> {
  const dir = path.join(w.cwd, SYNC_INBOX);
  fs.mkdirSync(dir, { recursive: true });
  const ged = path.join(dir, `${intake}.ged`);
  fs.writeFileSync(ged, text);
  fs.writeFileSync(path.join(dir, `received-${intake}.json`), JSON.stringify({ intake, at: `2026-12-26T10:0${intake.at(-1)}:00.000Z`, file: `${intake}.ged`, tree: APP_TREE, state: "pending", transcripts: "lead", changes: 0 }));
  return (await w.ok(["sync", ged, "--apply", "--json"], FROM_APP)).json;
}
const record = (w: World, intake: string) => path.join(w.cwd, SYNC_INBOX, `received-${intake}.json`);

for (const n of [1, 2, 3])
  test(`${n} of no known parents given parents in the app: all of them theirs, the old family retracted, nothing left out; undone back as it was`, opts, async () => {
    const w = await siblings(n);
    try {
      const before = whole(w);
      const all = NAMES.slice(0, n).map((_, i) => i + 1);
      const r = await send(w, "R1", file(w, n, all));
      assert.deepEqual(r.skipped ?? [], [], JSON.stringify(r.skipped));
      assert.equal(r.conflicts?.length ?? 0, 0);
      const [k, l] = [`P000${n + 1}`, `P000${n + 2}`];
      assert.deepEqual(alive(w), [["F0002", `${k}+${l}`, all.map((i) => `P000${i}`).join(" ")]]);
      const old = open(w).get<Family>("F0001")!;
      assert.ok(old.retracted, "nobody left in it");
      assert.deepEqual(old.children.map((c) => c.person), [`P000${n}`], "its record keeps the last one: valid for every strom");
      await w.ok(["check"]);
      // the same tree again: nothing more
      assert.deepEqual((await w.ok(["sync", path.join(w.cwd, SYNC_INBOX, "kept", "R1.ged"), "--json"], FROM_APP)).json.changes.filter((c: any) => c.kind.startsWith("child.")), []);
      await w.ok(["sync", "undo", r.input]);
      assert.deepEqual(whole(w), before);
      await w.ok(["check"]);
    } finally {
      w.cleanup();
    }
  });

test("a family of no known parents with a note of its own: the last one moved too, the note kept in its record", opts, async () => {
  const w = await siblings(2);
  try {
    await w.ok(["note", "add", "F1", "sourozenci podle soupisu"]);
    const r = await send(w, "R1", file(w, 2, [1, 2]));
    assert.deepEqual(r.skipped ?? [], []);
    const old = open(w).get<Family>("F0001")!;
    assert.ok(old.retracted);
    assert.equal(old.notes.length, 1);
    await w.ok(["sync", "undo", r.input]);
    assert.deepEqual(alive(w), [["F0001", "", "P0001 P0002"]]);
  } finally {
    w.cleanup();
  }
});

/** The research as an older strom left it: the first child moved, the second left out — its send kept, what it left said. */
async function leftOut(): Promise<World> {
  const w = await siblings(2);
  const full = file(w, 2, [1, 2]);
  const r = await send(w, "R1", file(w, 2, [1]));
  assert.deepEqual(r.skipped ?? [], []);
  assert.deepEqual(alive(w), [["F0001", "", "P0002"], ["F0002", "P0003+P0004", "P0001"]]);
  fs.writeFileSync(path.join(w.cwd, SYNC_INBOX, "kept", "R1.ged"), full);
  // (its key as that strom wrote it: the new family by its people alone, no ID of it)
  const key = JSON.stringify(["child.moved", "P0002", "F0001", ["P0003", "P0004"], "P0002", null, "", "", "", null, "", [], "", ""]);
  const was = JSON.parse(fs.readFileSync(record(w, "R1"), "utf8"));
  fs.writeFileSync(record(w, "R1"), JSON.stringify({ ...was, skipped: [{ n: 5, kind: "child.moved", why: "invalid family F0001: partners a family needs at least one member" }], unwritten: [createHash("sha256").update(key).digest("hex").slice(0, 16)] }));
  return w;
}
const DONE = [["F0002", "P0003+P0004", "P0001 P0002"]];

test("left out by an older strom, the same tree sent again: written, the family once", opts, async () => {
  const w = await leftOut();
  try {
    const r = await send(w, "R2", file(w, 2, [1, 2], { since: "R1", parents: ["P0003", "P0004"] }));
    assert.deepEqual(r.changes.map((c: any) => [c.kind, c.action, c.child]), [["child.moved", "add", "P0002"]], JSON.stringify(r.changes));
    assert.deepEqual(alive(w), DONE);
    await w.ok(["check"]);
    assert.deepEqual((await send(w, "R3", file(w, 2, [1, 2], { since: "R2", parents: ["P0003", "P0004"] }))).changes, [], "once");
  } finally {
    w.cleanup();
  }
});

test("left out by an older strom, the research loaded in the app since (the child there with no parents): the next send writes it all the same, once", opts, async () => {
  const w = await leftOut();
  try {
    const loaded = (job: string) => file(w, 2, [1], { parents: ["P0003", "P0004"], job });
    // looked at only: nothing is tried
    const look = path.join(w.dir, "look.ged");
    fs.writeFileSync(look, loaded("mlynář"));
    assert.deepEqual((await w.ok(["sync", look, "--json"], FROM_APP)).json.changes.map((c: any) => c.kind), ["fact.new", "child.moved"]);
    assert.equal(JSON.parse(fs.readFileSync(record(w, "R1"), "utf8")).retried, undefined);
    const r = await send(w, "R2", loaded("mlynář"));
    assert.deepEqual(r.skipped ?? [], []);
    assert.deepEqual(alive(w), DONE);
    await w.ok(["check"]);
    assert.equal(JSON.parse(fs.readFileSync(record(w, "R1"), "utf8")).retried, true);
    // the same window, its copy still without them: nothing taken away from the research
    await send(w, "R3", loaded("mlynář").replace(/1 _STROM_APP_TREE [^\n]*\n/, "$&1 _STROM_SINCE R2\n").replace("mlynář", "sedlák"));
    assert.deepEqual(alive(w), DONE);
  } finally {
    w.cleanup();
  }
});

test("left out by an older strom, given other parents in the app since: theirs, never the earlier send's", opts, async () => {
  const w = await leftOut();
  try {
    const text = file(w, 2, [1], { parents: ["P0003", "P0004"] }).replace("0 @F1@ FAM\n1 CHIL @I2@\n", "0 @I7@ INDI\n1 NAME Jakub /Lhoták/\n1 SEX M\n1 FAMS @F3@\n0 @I6@ INDI\n1 NAME Rozálie /Lhotová/\n1 SEX F\n1 FAMS @F3@\n0 @F3@ FAM\n1 HUSB @I7@\n1 WIFE @I6@\n1 CHIL @I2@\n").replace(/(1 NAME Norbert[\s\S]*?1 FAMC @)F1@/, "$1F3@");
    await send(w, "R2", text);
    assert.deepEqual(alive(w).map(([, , c]) => c), ["P0001", "P0002"]);
    assert.ok(!alive(w).some(([id, , c]) => id === "F0002" && c!.includes("P0002")));
  } finally {
    w.cleanup();
  }
});

test("a decision that moves the last of them: a conflict's (the user's parents), a hypothesis's — and back", opts, async () => {
  const w = await siblings(1);
  try {
    // a conflict of parents (an agent's sync): the user's side
    const from = path.join(w.dir, "agent.ged");
    fs.writeFileSync(from, file(w, 1, [1]));
    await w.ok(["sync", from, "--apply"], { env: { CLAUDECODE: "1" } });
    const x = open(w).list<Conflict>("conflict").find((c) => c.parents);
    assert.ok(x, "asked, the person decides");
    await w.ok(["conflict", "resolve", x.id, "--take", "user", "--reasoning", "matrika"]);
    assert.deepEqual(alive(w).map(([, p, c]) => [p, c]), [["P0002+P0003", "P0001"]]);
    await w.ok(["check"]);
  } finally {
    w.cleanup();
  }
  const h = await siblings(1);
  try {
    await h.ok(["person", "add", "Karel /Lhoták/", "--sex", "M"]);
    await h.ok(["person", "add", "Louisa /Lhotová/", "--sex", "F"]);
    await h.ok(["family", "add", "--partner", "P2", "--partner", "P3"]);
    const before = whole(h);
    await h.ok(["hypothesis", "add", "Čí dítě?", "--about", "P1", "--variant", "A: Karla a Louisy", "--variant", "B: neznámých"]);
    await h.ok(["hypothesis", "link", "H1", "A", "--child", "P1", "--of", "F2"]);
    await h.ok(["hypothesis", "argue", "H1", "A", "--for", "matrika jmenuje rodiče"]);
    await h.ok(["hypothesis", "decide", "H1", "--variant", "A", "--decision", "matrika"]);
    await h.ok(["hypothesis", "move", "H1", "--person", "P1", "--to", "F2"]);
    assert.deepEqual(alive(h), [["F0002", "P0002+P0003", "P0001"]]);
    assert.deepEqual(open(h).get<Hypothesis>("H0001")!.wrote![0]!.moved!.retracted, true);
    await h.ok(["check"]);
    await h.ok(["hypothesis", "move", "H1", "--person", "P1", "--to", "F2", "--undo"]);
    assert.deepEqual(whole(h), before);
    await h.ok(["check"]);
  } finally {
    h.cleanup();
  }
});

/** The app's file with the siblings of `left` (1…) still in their family, the others theirs no longer. */
const without = (w: World, n: number, left: number[]) =>
  file(w, n, [])
    .replace(/^1 CHIL @I(\d)@\n/gmu, (l, i) => (left.includes(Number(i)) ? l : ""))
    .replace(/(@I(\d)@ INDI\n(?:[1-9] .*\n)*?)1 FAMC @F1@\n/gu, (l, rec, i) => (left.includes(Number(i)) ? l : rec));

for (const n of [1, 2])
  test(`an archive: ${n} of no known parents taken out of their family in the app, the last one too — the family retracted; undone back as it was`, opts, async () => {
    const w = await siblings(n);
    try {
      await w.ok(["mode", "archive"], { tty: true, answers: ["a"] });
      const before = whole(w);
      const r = await send(w, "R1", without(w, n, []));
      assert.deepEqual(r.skipped ?? [], [], JSON.stringify(r.skipped));
      assert.equal(r.changes.filter((c: any) => c.kind === "child.gone").length, n);
      assert.deepEqual(alive(w), []);
      assert.deepEqual(open(w).get<Family>("F0001")!.children.map((c) => c.person), [`P000${n}`]);
      await w.ok(["check"]);
      assert.deepEqual((await send(w, "R2", without(w, n, []))).changes, [], "the same tree again: nothing more");
      await w.ok(["sync", "undo", r.input]);
      assert.deepEqual(whole(w), before);
      await w.ok(["check"]);
    } finally {
      w.cleanup();
    }
  });

test("a research: the siblings taken out of their family in the app, each decided by the person, the last one too", opts, async () => {
  const w = await siblings(2);
  try {
    const r = await send(w, "R1", without(w, 2, []));
    assert.deepEqual(r.conflicts.map((c: any) => [c.id, c.gone]), [["X0001", "child"], ["X0002", "child"]]);
    await w.ok(["conflict", "resolve", "X1", "--take", "user", "--reasoning", "matrika"]);
    assert.deepEqual(alive(w), [["F0001", "", "P0002"]]);
    await w.ok(["conflict", "resolve", "X2", "--take", "user", "--reasoning", "matrika"]);
    assert.deepEqual(alive(w), []);
    await w.ok(["check"]);
  } finally {
    w.cleanup();
  }
});

test("through the app itself: both given parents there, sent as it sends them; the same tree sent again brings nothing", { skip: opts.skip || !appSrc() }, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    // (a decomposed accent, a script of its own: names as people write them)
    await w.ok(["person", "add", `${"Žofie".normalize("NFD")} /Lhotáková/`, "--sex", "F"]);
    await w.ok(["person", "add", "Борис /Лхотак/", "--sex", "M"]);
    await w.ok(["family", "add", "--child", "P1", "--child", "P2"]);
    const parser: any = await appModule("ged-parser.ts");
    const exporter: any = await appModule("ged-exporter.ts");
    const given = exportGedcom(open(w), { for: "strom", head: head(w), verify: new Map() }).text;
    const data = parser.convertToStrom(parser.parseGedcom(given)).data;
    const research = { id: /^1 _STROM_TREE (.+)$/mu.exec(given)![1]!.trim(), head: head(w), appTree: APP_TREE };
    const out = (d: any, since?: string): string => {
      const text = exporter.exportToGedcom(d, "Lhotákovi", { research, titles: "tags", readings: true, sourceFields: true, citationMain: true }).content as string;
      return since ? text.replace(/^(1 _STROM_APP_TREE .*\r?\n)/mu, `$11 _STROM_SINCE ${since}\n`) : text;
    };
    const kids = (Object.values(data.persons) as any[]).filter((p) => !p.isPlaceholder).map((p) => p.id);
    assert.equal(kids.length, 2);
    // nothing changed: nothing of the siblings touched
    const same = path.join(w.dir, "same.ged");
    fs.writeFileSync(same, out(data));
    assert.deepEqual((await w.ok(["sync", same, "--json"], FROM_APP)).json.changes, []);
    // the app draws them the parents "?" and "?": both named there
    const unknown = (Object.values(data.persons) as any[]).filter((p) => p.isPlaceholder);
    assert.deepEqual(unknown.map((p) => p.gender), ["male", "female"]);
    for (const [i, name] of [["Karel", "Lhoták"], ["Louisa", "Lhotová"]].entries()) Object.assign(unknown[i], { firstName: name[0], lastName: name[1], isPlaceholder: false });
    const r = await send(w, "R1", out(data));
    assert.deepEqual(r.skipped ?? [], []);
    assert.deepEqual(alive(w), [["F0002", "P0003+P0004", "P0001 P0002"]]);
    await w.ok(["check"]);
    // (the numbers the bridge gave the two, taken in as the app takes them)
    for (const [i, id] of ["P0003", "P0004"].entries()) Object.assign(unknown[i], { refn: id, refnType: "strom-research" });
    assert.deepEqual((await send(w, "R2", out(data, "R1"))).changes, []);
  } finally {
    w.cleanup();
  }
});
