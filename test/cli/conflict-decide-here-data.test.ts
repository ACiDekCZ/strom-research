// What a Strom app that decides a conflict itself is told of it (spec 174 U3, the app's
// ZADANI_VYZKUM_rozhodnuti-v-aplikaci.md › Odpověď výzkumu, behind APP_DECIDES_HERE): a child's parents (FAMC) by side
// with the child, each side's family and parents; a person removed on one side with what each side does to them
// (keep|remove) and the send that removed them; /status waiting with take, fact, person (and sides) — an older app sees
// nothing new. The user's parents refused with a code before anything is written (parents.moved,
// family.own-ancestor, parents.person-gone); the terminal reads the conflict again before it writes (V6).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { Settings } from "../../src/core/config.ts";
import { exportGedcom } from "../../src/gedcom/export.ts";
import { validateGedcom } from "../../src/gedcom/validate.ts";
import { appDecidesHere, APP_DECIDES_HERE, APP_DECIDES_HERE_BETA } from "../../src/core/stromapp.ts";
import { appSides, claimOf, conflictForApp, sideEffect, sidesOf } from "../../src/core/conflicts.ts";
import { waitingFor } from "../../src/core/waiting.ts";
import { decideBulk } from "../../src/core/decide.ts";
import { decideConflict } from "../../src/cli/menu-links.ts";
import type { Context } from "../../src/cli/context.ts";
import type { Run } from "../../src/cli/menu-parts.ts";
import type { Conflict } from "../../src/core/model.ts";

const opts = { skip: !hasGit };

const ged = (lines: string[]) => [...lines, "0 TRLR", ""].join("\n");
const head0 = ["0 HEAD", "1 SOUR STROM", "1 GEDC", "2 VERS 5.5.1", "1 CHAR UTF-8"];
const indi = (n: number, name: string, sex: string, more: string[] = []) => [`0 @I${n}@ INDI`, `1 NAME ${name}`, `1 SEX ${sex}`, ...more];
// Karel + Marie Lhotákovi with their son Jan; Petr Lhota with his daughter Eva, her mother unknown
const base = () => [
  ...indi(1, "Karel /Lhoták/", "M", ["1 BIRT", "2 DATE 1870", "1 FAMS @F1@"]),
  ...indi(2, "Marie /Lhotáková/", "F", ["1 FAMS @F1@"]),
  ...indi(3, "Jan /Lhoták/", "M", ["1 BIRT", "2 DATE 1901", "1 FAMC @F1@"]),
  ...indi(4, "Petr /Lhota/", "M", ["1 BIRT", "2 DATE 1875", "1 FAMS @F2@"]),
  ...indi(5, "Eva /Lhotová/", "F", ["1 BIRT", "2 DATE 1903", "1 FAMC @F2@"]),
];
const families = ["0 @F1@ FAM", "1 HUSB @I1@", "1 WIFE @I2@", "1 CHIL @I3@", "0 @F2@ FAM", "1 HUSB @I4@", "1 CHIL @I5@"];
const refn = (lines: string[]) => lines.flatMap((l) => {
  const m = /^0 @I(\d+)@ INDI$/.exec(l);
  return m && Number(m[1]) <= 5 ? [l, `1 REFN P000${m[1]}`, "2 TYPE strom-research"] : [l];
});

const headOf = (w: World) => execFileSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).trim();

/** The tree taken from the app: its HEAD then, the copy every send below starts from. */
async function adopted(): Promise<{ w: World; head: string }> {
  const w = new World();
  await w.ready("adopted", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    const file = path.join(w.dir, "adopt.ged");
    fs.writeFileSync(file, ged([...head0, ...base(), ...families]));
    await w.ok(["sync", file, "--apply", "--force"]);
  });
  return { w, head: headOf(w) };
}

/** A send of the Strom app from a copy of `head`. */
async function send(w: World, head: string, lines: string[], name = "send.ged") {
  const tree = JSON.parse(fs.readFileSync(path.join(w.cwd, "strom.json"), "utf8")).id as string;
  const file = path.join(w.dir, name);
  fs.writeFileSync(file, ged([...head0, `1 _STROM_TREE ${tree}`, `1 _STROM_HEAD ${head}`, ...refn(lines)]));
  return (await w.ok(["sync", file, "--apply", "--json"])).json;
}

/** The tree taken from the app, then a send making Jan the son of Petr alone: a conflict of his parents (X0001). */
async function parentsConflict(): Promise<World> {
  const { w, head } = await adopted();
  const lines = [...base(), "0 @F1@ FAM", "1 HUSB @I1@", "1 WIFE @I2@", "0 @F2@ FAM", "1 HUSB @I4@", "1 CHIL @I5@", "0 @F3@ FAM", "1 HUSB @I4@", "1 CHIL @I3@"];
  const r = await send(w, head, lines);
  assert.deepEqual(r.conflicts.map((c: { id: string; fact: string; take?: true }) => [c.id, c.fact, c.take]), [["X0001", "FAMC", undefined]], "an older app is told no sides of it in the sync's answer");
  return w;
}

/** The block of a conflict under its person in a Strom file. */
function conflictOf(text: string, person: string, id: string): string {
  const indi = new RegExp(`0 @${person}@ INDI\\n((?:[1-9].*\\n)*)`).exec(text)?.[1] ?? "";
  return new RegExp(`1 _STROM_CONFLICT ${id}\\n((?:[2-9].*\\n)*)`).exec(indi)?.[1] ?? "";
}

test("the gate: stromapp.info from 3.37.0; a beta or development copy from its beta gate; unknown version never", opts, async () => {
  const w = new World();
  await w.withTree();
  const prod = new Settings({ ...w.env, STROM_APP_URL: "https://stromapp.info/run/" }, {});
  const beta = new Settings({ ...w.env, STROM_APP_URL: "https://beta.stromapp.info/run/" }, {});
  assert.equal(APP_DECIDES_HERE, "3.37.0", "set by strom:je-venku-brany when the app was out");
  assert.equal(APP_DECIDES_HERE_BETA, "3.37.0-beta.6");
  assert.equal(appDecidesHere(prod, "3.37.0"), true);
  assert.equal(appDecidesHere(prod, "3.36.0"), false);
  assert.equal(appDecidesHere(beta, "3.37.0-beta.6"), true, "a beta copy from its beta gate");
  assert.equal(appDecidesHere(beta, "3.37.0-beta.5"), false);
  assert.equal(appDecidesHere(prod, undefined), false);
  assert.equal(appDecidesHere(beta, undefined), false, "an app of no version: not");
  assert.deepEqual([appDecidesHere(prod, "3.40.0", "3.40.0"), appDecidesHere(prod, "3.39.9", "3.40.0"), appDecidesHere(beta, "3.40.0-beta.1", undefined, "3.40.0-beta.2")], [true, false, false]);
  w.cleanup();
});

test("a child's parents: sides, the child, each side's family and parents only with the gate — an older app sees nothing new", opts, async () => {
  const w = await parentsConflict();
  const tree = Tree.open(w.cwd, w.env);
  const x = tree.get<Conflict>("X0001")!;
  assert.deepEqual(x.parents, { child: "P0003", from: "F0001", partners: ["P0004"] }, JSON.stringify(x.parents));
  assert.ok(sidesOf(x), "decided by side");
  assert.equal(appSides(tree, x), undefined, "the bridge's answer to an older app: nothing new");
  assert.equal(appSides(tree, x, true)?.take, true);
  assert.match(appSides(tree, x, true)!.sides.user, /Petr Lhota/);

  const old = exportGedcom(tree, { for: "strom", research: true, conflictSides: true }).text;
  assert.doesNotMatch(conflictOf(old, "P0003", "X0001"), /_STROM_TAKE|_STROM_SIDE|_STROM_CHILD|_STROM_FAM|_STROM_PARENT/);
  assert.doesNotMatch(old, /_STROM_CHILD|_STROM_PARENT|_STROM_EFFECT/);

  const here = exportGedcom(tree, { for: "strom", research: true, conflictSides: true, decideHere: true }).text;
  const block = conflictOf(here, "P0003", "X0001");
  assert.match(block, /^2 TYPE FAMC\n2 TITL .*\n2 STAT open\n2 _STROM_TAKE Y\n2 _STROM_CHILD @P0003@\n/, block);
  assert.match(block, /\n2 VAL Karel Lhoták & Marie Lhotáková\n3 _STROM_SIDE research\n3 _STROM_FAM @F0001@\n3 _STROM_PARENT @P0001@\n3 _STROM_PARENT @P0002@\n/, block);
  assert.match(block, /\n2 VAL Petr Lhota\n(?:3 SOUR .*\n)?3 _STROM_SIDE user\n3 _STROM_PARENT @P0004@\n/, block);
  assert.doesNotMatch(block, /3 _STROM_SIDE user\n3 _STROM_FAM/, "the user's parents have no family in the research yet");
  assert.deepEqual(validateGedcom(here).filter((i) => i.level === "error"), []);
  // never to another program
  assert.doesNotMatch(exportGedcom(tree, { for: "standard", research: true, conflictSides: true, decideHere: true }).text, /_STROM_CHILD|_STROM_PARENT/);
  // the person's export for the app: by its version and copy (production from 3.37.0, a beta copy from 3.37.0-beta.6)
  const out = path.join(w.dir, "for-app.ged");
  await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", out], { env: { STROM_APP_URL: "https://beta.stromapp.info/run/", STROM_APP_VERSION: "3.40.0" } });
  assert.match(fs.readFileSync(out, "utf8"), /\n2 _STROM_CHILD @P0003@\n/);
  await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", out], { env: { STROM_APP_URL: "https://stromapp.info/run/", STROM_APP_VERSION: "3.37.0" } });
  assert.match(fs.readFileSync(out, "utf8"), /\n2 _STROM_CHILD @P0003@\n/);
  await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", out], { env: { STROM_APP_URL: "https://stromapp.info/run/", STROM_APP_VERSION: "3.36.0" } });
  assert.doesNotMatch(fs.readFileSync(out, "utf8"), /_STROM_CHILD/);

  // decided: nothing to take, nothing of its sides' families
  await w.ok(["conflict", "resolve", "X0001", "--take", "research", "--reasoning", "matrika je jasná"]);
  const decided = exportGedcom(Tree.open(w.cwd, w.env), { for: "strom", research: true, conflictSides: true, decideHere: true }).text;
  assert.doesNotMatch(conflictOf(decided, "P0003", "X0001"), /_STROM_TAKE|_STROM_CHILD|_STROM_FAM|_STROM_PARENT/);
  w.cleanup();
});

test("waiting: a conflict decided by side shown in the app that decides it (take, fact, person); the terminal's otherwise", opts, async () => {
  const w = await parentsConflict();
  const tree = Tree.open(w.cwd, w.env);
  assert.deepEqual(waitingFor(tree, {}).filter((x) => x.item.kind === "conflict"), [], "the bridge of an older app: none");
  const terminal = waitingFor(tree, { conflicts: true }).filter((x) => x.item.kind === "conflict");
  assert.deepEqual(terminal.map((x) => [x.item.id, x.terminalOnly, x.item.take]), [["X0001", true, undefined]]);
  const app = waitingFor(tree, { conflictsApp: true }).filter((x) => x.item.kind === "conflict");
  assert.deepEqual(app.map((x) => [x.item.id, x.terminalOnly, x.item.take, x.item.fact, x.item.person, x.item.sides]), [["X0001", undefined, true, "FAMC", "P0003", undefined]]);
  // a conflict of sources (no side the user's): never in the app
  await w.ok(["conflict", "add", "Rok narození Jana Lhotáka", "--about", "P3", "--fact", "BIRT", "--claim", "1901", "--claim", "1902"]);
  const both = waitingFor(Tree.open(w.cwd, w.env), { conflicts: true, conflictsApp: true }).filter((x) => x.item.kind === "conflict");
  assert.deepEqual(both.map((x) => [x.item.id, x.terminalOnly ?? false]), [["X0001", false]], "a conflict of the sources is the agent's here, not the person's");
  w.cleanup();
});

/**
 * Eva Lhotová removed on one side, as core/sync.ts asks it: removed by an earlier send and edited by a later one from an
 * older copy (the user's side "edited"), or edited here and removed by a send from an older copy (the user's "removed").
 */
async function personConflict(user: "edited" | "removed"): Promise<{ w: World; x: Conflict }> {
  const { w, head } = await adopted();
  // no agent on this computer: the research mirrors what the app sends — a person it no longer has goes
  w.env.PATH = [path.dirname(process.execPath), "/usr/bin", "/bin"].join(path.delimiter);
  const without = [...base().slice(0, -6), ...families.slice(0, -1)];
  if (user === "edited") {
    await send(w, head, without, "a.ged");
    await send(w, head, base().map((l) => l.replace("2 DATE 1903", "2 DATE 1904")).concat(families), "b.ged");
  } else {
    await w.ok(["event", "add", "P5", "OCCU", "--value", "švadlena"]);
    await send(w, head, without, "a.ged");
  }
  const x = Tree.open(w.cwd, w.env).list<Conflict>("conflict").find((c) => c.fact === "PERSON" && c.state === "open");
  assert.ok(x, `a conflict of whether Eva stays: ${JSON.stringify(Tree.open(w.cwd, w.env).list<Conflict>("conflict"))}`);
  return { w, x };
}

test("a person removed on one side: each side's effect for both shapes, the send that removed them; waiting sides", opts, async () => {
  const one = await personConflict("edited");
  const two = await personConflict("removed");
  assert.deepEqual([sideEffect(one.x, "user"), sideEffect(one.x, "research")], ["keep", "remove"]);
  assert.deepEqual([sideEffect(two.x, "user"), sideEffect(two.x, "research")], ["remove", "keep"]);
  assert.equal(sideEffect({ ...one.x, fact: "BIRT" } as Conflict, "user"), undefined);
  const sent = /^removed (I\d+)$/u.exec(claimOf(one.x, "research")!.value)?.[1];
  assert.ok(sent, claimOf(one.x, "research")!.value);
  for (const [{ w, x }, sides] of [[one, { user: "keep", research: "remove" }], [two, { user: "remove", research: "keep" }]] as const) {
    const tree = Tree.open(w.cwd, w.env);
    // spec 175 N4: whom it is about where the app's file has her no more, the send that removed her, the sides' texts
    const gone = sides.research === "remove";
    assert.deepEqual(conflictForApp(tree, x), {
      take: true,
      fact: "PERSON",
      person: "P0005",
      sides,
      values: appSides(tree, x, true)!.sides,
      name: "Eva Lhotová",
      born: gone ? 1904 : 1903,
      ...(gone ? { sent } : {}),
    });
    assert.match(conflictForApp(tree, x)!.values!.research, /\p{L}/u);
    const items = waitingFor(tree, { conflictsApp: true }).filter((i) => i.item.kind === "conflict");
    assert.deepEqual(items.map((i) => [i.item.id, i.item.fact, i.item.person, i.item.sides]), [[x.id, "PERSON", "P0005", sides]]);
    // removed by an earlier send: not in the file the app is given (only a sync's file of the removed has her)
    if (gone) assert.doesNotMatch(exportGedcom(tree, { for: "strom", research: true, conflictSides: true, decideHere: true }).text, /0 @P0005@ INDI/);
    const removedToo = gone ? { removed: new Set(["P0005"]) } : {};
    const here = exportGedcom(tree, { for: "strom", research: true, conflictSides: true, decideHere: true, ...removedToo }).text;
    const block = conflictOf(here, "P0005", x.id);
    const research = `3 _STROM_SIDE research\n3 _STROM_EFFECT ${sides.research}\n${sides.research === "remove" ? `3 _STROM_SENT ${sent}\n` : ""}`;
    assert.ok(block.includes(research), `${research}\nin\n${block}`);
    assert.ok(block.includes(`3 _STROM_SIDE user\n3 _STROM_EFFECT ${sides.user}\n`), block);
    if (sides.user === "remove") assert.doesNotMatch(block, /_STROM_SENT/, "the user's removal names no earlier send");
    assert.deepEqual(validateGedcom(here).filter((i) => i.level === "error"), []);
    // an older app: its sides as before, no effect
    const old = exportGedcom(tree, { for: "strom", research: true, conflictSides: true, ...removedToo }).text;
    assert.match(conflictOf(old, "P0005", x.id), /2 _STROM_TAKE Y\n/);
    assert.doesNotMatch(old, /_STROM_EFFECT|_STROM_SENT/);
    w.cleanup();
  }
});

/** conflict resolve X0001 --take user, refused: its code and params, nothing written. */
async function refused(w: World): Promise<{ code: string; params?: Record<string, string> }> {
  const before = execFileSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).trim();
  const families = fs.readdirSync(path.join(w.cwd, "data", "families")).length;
  const r = await w.run(["conflict", "resolve", "X0001", "--take", "user", "--reasoning", "tak to říká aplikace", "--json"]);
  assert.notEqual(r.code, 0, r.out);
  assert.equal(execFileSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).trim(), before, "nothing written");
  assert.equal(fs.readdirSync(path.join(w.cwd, "data", "families")).length, families, "no family made");
  assert.equal((await w.ok(["conflict", "show", "X0001", "--json"])).json.conflict.state, "open");
  return JSON.parse(r.out);
}

test("the user's parents refused before anything is written: the child moved meanwhile (parents.moved)", opts, async () => {
  const w = await parentsConflict();
  await w.ok(["family", "edit", "F1", "--remove", "P3", "--reason", "zapsán omylem"]);
  const e = await refused(w);
  assert.equal(e.code, "parents.moved", JSON.stringify(e));
  w.cleanup();
});

test("the user's parents refused before anything is written: a parent who is the child's descendant (family.own-ancestor)", opts, async () => {
  const w = await parentsConflict();
  // Petr made Jan's son meanwhile: as Jan's father he would be his own ancestor
  await w.ok(["family", "add", "--partner", "P3", "--child", "P4"]);
  const e = await refused(w);
  assert.equal(e.code, "family.own-ancestor", JSON.stringify(e));
  w.cleanup();
});

test("the user's parents refused before anything is written: a parent no longer in the research (parents.person-gone)", opts, async () => {
  const w = await parentsConflict();
  await w.ok(["person", "retract", "P4", "--reason", "špatně přečtený zápis"]);
  const e = await refused(w);
  assert.equal(e.code, "parents.person-gone", JSON.stringify(e));
  w.cleanup();
});

/** A terminal of the app's link (decideConflict), its questions answered; `meanwhile` runs while it asks why. */
function terminal(w: World, meanwhile?: () => Promise<void>): { ctx: Context; run: Run; said: string[]; ran: string[][] } {
  const said: string[] = [];
  const ran: string[][] = [];
  const ctx = {
    env: w.env,
    io: { stdout: (s: string) => void said.push(s) },
    confirm: async () => true,
    ask: async () => {
      await meanwhile?.();
      return "";
    },
  } as unknown as Context;
  const run: Run = async (argv) => {
    ran.push(argv);
    return 0;
  };
  return { ctx, run, said, ran };
}

test("the terminal of the app's link: a child's parents confirmed by side; decided meanwhile in the app — said, nothing written (V6)", opts, async () => {
  const w = await parentsConflict();
  const a = terminal(w);
  assert.equal(await decideConflict(a.ctx, a.run, "cs", w.cwd, "X0001", "user"), true);
  assert.equal(a.ran.length, 1);
  assert.deepEqual(a.ran[0]!.slice(0, 5), ["conflict", "resolve", "X0001", "--take=user", "--from-app"], "the side taken, as the other kinds");
  assert.match(a.said.join(""), /Petr Lhota/, a.said.join(""));

  const b = terminal(w, async () => void (await w.ok(["conflict", "resolve", "X0001", "--take", "research", "--reasoning", "rozhodnuto v aplikaci Strom"])));
  assert.equal(await decideConflict(b.ctx, b.run, "cs", w.cwd, "X0001", "user"), false);
  assert.deepEqual(b.ran, [], "nothing written");
  assert.match(b.said.join(""), /Tento rozpor už je rozhodnutý: Karel Lhoták & Marie Lhotáková/, b.said.join(""));
  w.cleanup();
});

test("several at once (decideBulk, as the app here and a device send them): a person removed only with confirm remove; a child's parents by side, the child and the family in the answer", opts, async () => {
  const decide = async (w: World, items: Record<string, unknown>[]) => {
    const ran: string[][] = [];
    const run = (argv: string[], reply: (status: number, said: Record<string, unknown>) => void) => {
      ran.push(argv);
      void w.run([...argv, "--json"], { env: { STROM_FOR_APP: "1" } }).then((r) => reply(r.code === 0 ? 200 : 400, r.json ?? {}));
    };
    const defaults = { conflict: (why: string | undefined) => why ?? "rozhodnuto v aplikaci", hypothesis: () => "rozhodnuto v aplikaci" };
    const [status, said] = await decideBulk(() => Tree.open(w.cwd, w.env), run, { items }, defaults, () => headOf(w));
    return { status, said: said as { results: Record<string, any>[]; decided: number; refused: number; head: string }, ran };
  };
  const { w, x } = await personConflict("removed");
  assert.equal(sideEffect(x, "user"), "remove");
  const asked = await decide(w, [{ conflict: x.id, take: "user", reasoning: "Lhotáková se odstěhovala" }]);
  assert.equal(asked.status, 200);
  assert.deepEqual([asked.said.decided, asked.said.refused, asked.ran.length], [0, 1, 0], "nothing run");
  assert.deepEqual([asked.said.results[0]!.status, asked.said.results[0]!.code], [409, "conflict.removes"]);
  assert.equal(Tree.open(w.cwd, w.env).get<Conflict>(x.id)?.state, "open");
  const confirmed = await decide(w, [{ conflict: x.id, take: "user", confirm: "remove" }]);
  assert.deepEqual([confirmed.said.decided, confirmed.said.refused], [1, 0], JSON.stringify(confirmed.said));
  assert.ok(confirmed.ran[0]!.includes("--take=user") && confirmed.ran[0]!.includes("--from-app"), confirmed.ran[0]!.join(" "));
  const decided = Tree.open(w.cwd, w.env).get<Conflict>(x.id)!;
  assert.deepEqual([decided.state, decided.decidedIn, decided.reasoning], ["resolved", "app", "rozhodnuto v aplikaci"]);
  assert.equal(confirmed.said.head, headOf(w));
  w.cleanup();

  const p = await parentsConflict();
  const parents = await decide(p, [{ conflict: "X1", take: "user" }]);
  assert.deepEqual([parents.said.decided, parents.said.refused], [1, 0], JSON.stringify(parents.said));
  const r = parents.said.results[0]!;
  assert.equal(r.id, "X0001");
  assert.equal(r.take, "user");
  assert.match(String(r.child), /^P\d+$/u);
  assert.match(String(r.family), /^F\d+$/u);
  const again = await decide(p, [{ conflict: "X0001", take: "research" }]);
  assert.deepEqual([again.said.results[0]!.status, again.said.results[0]!.code, again.said.results[0]!.decided?.by, again.ran.length], [409, "conflict.decided", "app", 0]);
  p.cleanup();
});
