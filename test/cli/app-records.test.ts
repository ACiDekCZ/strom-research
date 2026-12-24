// What only the Strom app keeps of its tree — its lists of people, views of the table, the crop of each portrait — carried
// by the research for the app's other devices (spec 168 U2, §10 of the app's ZADANI_VYZKUM_strom-na-zarizeni.md;
// core/apprecords.ts): taken at the takeover and with each send as they came, merged item by item (the later _UPD
// wins, a deletion a mark, a missing item no deletion), a person the send brought referred to by the ID the research
// gave them; given back only to an app that reads them (APP_READS_APP_RECORDS: production from 3.37.0, a beta copy from 3.37.0-beta.5),
// in the research and in an archive; never shown to an agent, never in a file for other programs, a protected file or
// a part of the tree; no change counted, no task made.

import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { parseGedcomText, type GedNode } from "../../src/gedcom/parse.ts";
import { APP_CROPS_FILE, APP_LISTS_FILE, APP_VIEWS_FILE } from "../../src/core/apprecords.ts";
import { STROM_APP_BETA_URL, STROM_APP_URL } from "../../src/core/stromapp.ts";
import { Tree } from "../../src/core/tree.ts";
import { stringifyCanonical } from "../../src/core/json.ts";
import { backupsMade } from "../../src/core/backup.ts";
import { CROPS_BACK_SETTLED, cropsBack, settleCropsBack } from "../../src/core/cropfix.ts";
import { fixedClock } from "../fixed-clock.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const PERSON = { env: { STROM_FOR_APP: "1" } };
const PIXEL = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/";
const SHA = "b".repeat(64);
/** A list's name in two scripts, one of them decomposed (NFD, copied on a Mac): never shown to an agent. */
const LIST = "Lhotákovi – Лхотаки";

const ged = (lines: string[]) => [...lines, "0 TRLR", ""].join("\n");
const head0 = ["0 HEAD", "1 SOUR STROM", "2 VERS 3.50.0", "1 GEDC", "2 VERS 5.5.1", "1 CHAR UTF-8"];
// Kapradin Lhoták and Ostrožka Lhotecká (F1), their son Mlhoslav
const people = [
  "0 @I1@ INDI", "1 NAME Kapradin /Lhoták/", "1 SEX M", "1 BIRT", "2 DATE 1820", "2 PLAC Dolní Lhota", "1 FAMS @F1@",
  "0 @I2@ INDI", "1 NAME Ostrožka /Lhotecká/", "1 SEX F", "1 BIRT", "2 DATE 1825", "1 FAMS @F1@",
  "0 @I3@ INDI", "1 NAME Mlhoslav /Lhoták/", "1 SEX M", "1 BIRT", "2 DATE 1848", "1 FAMC @F1@",
  "0 @F1@ FAM", "1 HUSB @I1@", "1 WIFE @I2@", "1 CHIL @I3@",
];
/** The same people back from the app: the research's IDs on them (the intake made them P0001…P0003). */
const peopleBack = people.flatMap((l) => {
  const m = /^0 @I(\d)@ INDI$/u.exec(l);
  return m ? [l, `1 REFN P000${m[1]}`, "2 TYPE strom-research"] : [l];
});
const list = (xref: string, id: string, upd: string, data: unknown) => [`0 @${xref}@ _STROM_LIST`, `1 _STROM_ID ${id}`, `1 _UPD ${upd}`, ...(data === null ? ["1 _DEL Y"] : [`1 _DATA ${JSON.stringify(data)}`])];
const view = (xref: string, id: string, upd: string, data: unknown) => list(xref, id, upd, data).map((l, i) => (i ? l : `0 @${xref}@ _STROM_VIEW`));

const read = (w: World, rel: string) => JSON.parse(fs.readFileSync(path.join(w.cwd, ...rel.split("/")), "utf8"));
const records = (text: string, tag: string): GedNode[] => parseGedcomText(text).records.filter((r) => r.tag === tag);
const dataOf = (r: GedNode) => {
  const d = r.children.find((c) => c.tag === "_DATA");
  return d ? JSON.parse(d.raw ?? d.value) : null;
};
const tasks = async (w: World): Promise<string[]> => ((await w.ok(["task", "list", "--all", "--json"])).json.tasks as { id: string }[]).map((t) => t.id).sort();

/** The research's commit now: the `_STROM_HEAD` of a file the app was given now. */
const headOf = (w: World) => execFileSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).trim();
/** A person's portrait as the app sends it, its crop's lines (if any) after it. */
const portraitOf = (crop: string[]) => ["1 OBJE", "2 FORM jpg", "2 TITL Kapradin", "2 _STROM_KIND photo", `2 FILE ${PIXEL.slice(0, 60)}`, `3 CONC ${PIXEL.slice(60)}`, ...crop];
/** The couple's photo of F1: the source of a crop `3 _FAM @F1@` (the app ties a crop only to a source in its tree). */
const couplePhoto = ["1 OBJE", "2 FORM jpg", "2 TITL Svatba", `2 FILE ${PIXEL.slice(0, 60)}`, `3 CONC ${PIXEL.slice(60)}`, "2 _PRIM Y"];
/**
 * A send of the app: these people's portraits (by the research's ID, each with its crop's lines, [] none), the couple's
 * photo of F1, the header's mark of the crops and the research's commit it was given (`_STROM_HEAD`) as asked.
 */
const appSend = (id: string, portraits: Record<string, string[]>, o: { mark?: boolean; head?: string } = {}) =>
  ged([
    ...head0, `1 _STROM_TREE ${id}`, ...(o.head ? [`1 _STROM_HEAD ${o.head}`] : []), ...(o.mark === false ? [] : ["1 _STROM_CROPS Y"]),
    ...peopleBack.flatMap((l) => {
      const p = /^1 REFN (P\d+)$/u.exec(l)?.[1];
      return p && portraits[p] ? [l, ...portraitOf(portraits[p])] : l === "1 CHIL @I3@" ? [l, ...couplePhoto] : [l];
    }),
  ]);
/** The summaries of the research's operations `app.records`, the oldest first. */
const appOps = (w: World): string[] => {
  const dir = path.join(w.cwd, "data", "ops");
  return (fs.readdirSync(dir, { recursive: true }) as string[]).map((f) => path.join(dir, f)).filter((f) => fs.statSync(f).isFile()).sort()
    .flatMap((f) => fs.readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)))
    .filter((o) => o.op === "app.records").map((o) => o.summary as string);
};

/** The file for the app of this version: a beta copy (APP_READS_APP_RECORDS_BETA: today's), or production. */
async function forApp(w: World, version: string | undefined, url = STROM_APP_BETA_URL, more: string[] = []): Promise<string> {
  const out = path.join(w.dir, `for-app-${version ?? "none"}-${url.length}-${more.join("")}.ged`);
  await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--out", out, ...more], { env: { ...(version ? { STROM_APP_VERSION: version } : {}), STROM_APP_URL: url } });
  return fs.readFileSync(out, "utf8");
}

/** The research with the app's tree taken over: its lists, a view, a built-in list deleted. */
async function takeover(w: World, headMore: string[] = []): Promise<string> {
  await w.withTree("Lhotákovi");
  const file = path.join(w.dir, "Lhotákovi.ged");
  fs.writeFileSync(
    file,
    ged([
      ...head0, "1 _STROM_LISTS Y", "2 _DROP favorites", "1 _STROM_VIEWS Y", ...headMore,
      ...people,
      ...list("L1", "l-1", "2026-11-20T10:00:00Z", { name: LIST.normalize("NFD"), persons: ["@I1@", "@I3@"], family: "@F1@", note: "@nikdo@" }),
      ...list("L2", "l-2", "2026-11-20T10:00:00Z", { name: "Druhý", persons: ["@I2@"] }),
      ...view("V1", "v-1", "2026-11-20T10:00:00Z", { columns: ["name", "birth"], sort: "birth" }),
    ]),
  );
  await w.ok(["intake", file]);
  return JSON.parse(fs.readFileSync(path.join(w.cwd, "strom.json"), "utf8")).id as string;
}

for (const mode of ["research", "archive"] as const)
  test(`spec 168 U2 (${mode}): taken over and with each send, merged item by item, a new person by their new ID, given back to an app that reads them only`, opts, async () => {
    const w = new World();
    const id = await takeover(w);
    if (mode === "archive") await w.ok(["mode", "archive"], { tty: true, answers: ["a"] });
    // the takeover: as they came, the references the research's
    assert.deepEqual(read(w, APP_LISTS_FILE), {
      drop: ["favorites"],
      items: [
        { id: "l-1", upd: "2026-11-20T10:00:00Z", data: { name: LIST, persons: ["@P0001@", "@P0003@"], family: "@F0001@", note: "@nikdo@" } },
        { id: "l-2", upd: "2026-11-20T10:00:00Z", data: { name: "Druhý", persons: ["@P0002@"] } },
      ],
    });
    assert.deepEqual(read(w, APP_VIEWS_FILE).items, [{ id: "v-1", upd: "2026-11-20T10:00:00Z", data: { columns: ["name", "birth"], sort: "birth" } }]);
    const before = await tasks(w);

    // a send: a new person (@I7@) in a list changed later; l-2 not in it (no deletion); v-1 older (nothing); one unreadable
    const send = path.join(w.dir, "send.ged");
    fs.writeFileSync(
      send,
      ged([
        ...head0, `1 _STROM_TREE ${id}`, "1 _STROM_LISTS Y", "2 _DROP recent", "1 _STROM_VIEWS Y",
        ...peopleBack.flatMap((l) => (l === "1 CHIL @I3@" ? [l, "1 CHIL @I7@"] : [l])), "0 @I7@ INDI", "1 NAME Bohumil /Lhoták/", "1 SEX M", "1 BIRT", "2 DATE 1850", "1 FAMC @F1@",
        ...list("L1", "l-1", "2026-11-21T09:00:00+01:00", { name: LIST, persons: ["@I1@", "@I7@", "@I99@"], family: "@F1@" }),
        ...view("V1", "v-1", "2026-11-19T10:00:00Z", { columns: ["older"] }),
        ...list("L3", "l-3", "2026-11-21T10:00:00Z", "[1]").map((l) => l.replace('1 _DATA "[1]"', "1 _DATA [1")),
        "0 @N1@ _STROM_NOTERR", "1 _STROM_KIND houseNoLocation", "1 _STROM_KEY lhota|9",
      ]),
    );
    // the plan shows no change of a list (never a change counted, shown or numbered)
    const plan = (await w.ok(["sync", send, "--json"])).json.changes as { kind: string }[];
    assert.ok(plan.every((c) => !/list|view|app/iu.test(c.kind)), JSON.stringify(plan));
    const r = (await w.ok(["sync", send, "--apply", "--json"], PERSON)).json;
    const bohumila = ((r.applied ?? []) as { do: string; id: string }[]).find((a) => a.do === "person.add")?.id;
    assert.ok(bohumila, JSON.stringify(r.applied));
    assert.deepEqual(r.appNotWritten, [{ kind: "app.record", why: "report", code: "app.unreadable", params: { kind: "list", id: "l-3" } }]);
    const lists = read(w, APP_LISTS_FILE);
    assert.deepEqual(lists.drop, ["favorites", "recent"]);
    assert.deepEqual(lists.items, [
      // @I99@: no person of the file, text as it came
      { id: "l-1", upd: "2026-11-21T09:00:00+01:00", data: { name: LIST, persons: ["@P0001@", `@${bohumila}@`, "@I99@"], family: "@F0001@" } },
      { id: "l-2", upd: "2026-11-20T10:00:00Z", data: { name: "Druhý", persons: ["@P0002@"] } },
    ]);
    assert.deepEqual(read(w, APP_VIEWS_FILE).items[0].data, { columns: ["name", "birth"], sort: "birth" }, "an older _UPD changes nothing");
    assert.deepEqual(await tasks(w), before, "no task of a list");

    // a deletion later than the item: a mark; the same time again: nothing
    const del = path.join(w.dir, "del.ged");
    fs.writeFileSync(del, ged([...head0, `1 _STROM_TREE ${id}`, "1 _STROM_LISTS Y", ...peopleBack, ...list("L1", "l-2", "2026-11-22T10:00:00Z", null), ...list("L2", "l-1", "2026-11-21T08:00:00Z", { name: "same time" })]));
    await w.ok(["sync", del, "--apply"], PERSON);
    assert.deepEqual(read(w, APP_LISTS_FILE).items.map((x: { id: string; del?: boolean; data?: { name: string } }) => [x.id, x.del ?? x.data?.name]), [["l-1", LIST], ["l-2", true]]);

    // merged since: the one kept; given back to a beta copy (the gate open there)
    await w.ok(["person", "merge", "P0003", bohumila, "--reason", "the same child"]);
    const text = await forApp(w, "3.50.0");
    assert.match(text, /^1 _STROM_LISTS Y\n2 _DROP favorites\n2 _DROP recent\n1 _STROM_VIEWS Y$/mu);
    const [l1, l2] = records(text, "_STROM_LIST");
    assert.deepEqual(dataOf(l1!), { name: LIST, persons: ["@P0001@", "@P0003@", "@I99@"], family: "@F0001@" });
    assert.deepEqual(l2!.children.map((c) => `${c.tag} ${c.value}`), ["_STROM_ID l-2", "_UPD 2026-11-22T10:00:00Z", "_DEL Y"]);
    assert.deepEqual(dataOf(records(text, "_STROM_VIEW")[0]!), { columns: ["name", "birth"], sort: "birth" });
    assert.doesNotMatch(text, /_STROM_NOTERR/u);
    // read back by the research: nothing to change, nothing to keep
    const back = path.join(w.dir, "back.ged");
    fs.writeFileSync(back, text.replace(/^1 SOUR STROM_RESEARCH$/mu, "1 SOUR STROM\n2 VERS 3.50.0"));
    const again = (await w.ok(["sync", back, "--json"])).json.changes as unknown[];
    assert.deepEqual(again, []);
    const listsBefore = fs.readFileSync(path.join(w.cwd, APP_LISTS_FILE), "utf8");
    await w.ok(["sync", back, "--apply"], PERSON);
    assert.equal(fs.readFileSync(path.join(w.cwd, APP_LISTS_FILE), "utf8"), listsBefore);

    // production from its 3.37.0: the same
    assert.match(await forApp(w, "3.37.0", STROM_APP_URL), /^1 _STROM_LISTS Y$/mu);
    // production before it, an app of no version, other programs, a protected file, a person's tree: none
    for (const t of [await forApp(w, "3.36.0", STROM_APP_URL), await forApp(w, undefined), await forApp(w, "3.50.0", STROM_APP_BETA_URL, ["--living", "initials"])])
      assert.doesNotMatch(t, /_STROM_LIST|_STROM_VIEW|_STROM_CROP/u);
    for (const args of [["--for", "standard"], ["--for", "strom", "--person", "P0002"]]) {
      const out = path.join(w.dir, `other-${args.join("")}.ged`);
      await w.ok(["export", "gedcom", "--living", "full", ...args, "--out", out], { env: { STROM_APP_VERSION: "3.50.0", STROM_APP_URL: STROM_APP_BETA_URL } });
      assert.doesNotMatch(fs.readFileSync(out, "utf8"), /_STROM_LIST|_STROM_VIEW|Лхотаки/u, args.join(" "));
    }
    w.cleanup();
  });

test("spec 168 U2: a portrait's crop with its file kept and given back with the app's files; a send with the header's mark that the crop was given to and its portrait without one takes it off", opts, async () => {
  const w = new World();
  const id = await takeover(w);
  const send = path.join(w.dir, "portrait.ged");
  fs.writeFileSync(send, appSend(id, { P0001: ["2 _STROM_CROP 0.1,0.2,0.5,0.6", `3 _STROM_SHA ${SHA}`, "3 _FAM @F1@", "3 _FAM @F9@", "3 _TURN 1", "3 _MIRROR Y"] }));
  const r = (await w.ok(["sync", send, "--apply", "--json"], PERSON)).json;
  assert.deepEqual(r.appNotWritten, undefined);
  const crops = read(w, APP_CROPS_FILE).crops;
  assert.deepEqual(Object.keys(crops), ["P0001"]);
  assert.deepEqual({ box: crops.P0001.box, lines: crops.P0001.lines }, { box: "0.1,0.2,0.5,0.6", lines: [["_STROM_SHA", SHA], ["_FAM", "@F0001@"], ["_TURN", "1"], ["_MIRROR", "Y"]] });
  assert.match(appOps(w).at(-1)!, /: 1 crop\(s\) set, the crops of the portraits received$/u);
  // given back under the portrait with the app's files, its family the research's; the header says crops
  const text = await forApp(w, "3.50.0");
  assert.match(text, /^1 _STROM_CROPS Y$/mu);
  assert.match(text, /^2 _STROM_KIND photo\n(?:2 .*\n)*?2 _STROM_CROP 0\.1,0\.2,0\.5,0\.6\n3 _STROM_SHA b{64}\n3 _FAM @F0001@\n3 _TURN 1\n3 _MIRROR Y$/mu, text);
  assert.doesNotMatch(await forApp(w, "3.36.0", STROM_APP_URL), /_STROM_CROP/u);
  // a send without the header's mark and without a crop: kept
  fs.writeFileSync(send, appSend(id, { P0001: [] }, { mark: false, head: headOf(w) }));
  await w.ok(["sync", send, "--apply"], PERSON);
  assert.ok(read(w, APP_CROPS_FILE).crops.P0001);
  // with the mark but no _STROM_HEAD: what the app was given unknown, kept
  fs.writeFileSync(send, appSend(id, { P0001: [] }));
  await w.ok(["sync", send, "--apply"], PERSON);
  assert.ok(read(w, APP_CROPS_FILE).crops.P0001);
  // with the mark, given the crop at its head with its source (the couple's photo of F1): taken off, said so
  fs.writeFileSync(send, appSend(id, { P0001: [] }, { head: headOf(w) }));
  await w.ok(["sync", send, "--apply"], PERSON);
  assert.deepEqual(read(w, APP_CROPS_FILE).crops, {});
  assert.match(appOps(w).at(-1)!, /: 1 crop\(s\) taken off$/u);
  assert.doesNotMatch(await forApp(w, "3.50.0"), /_STROM_CROP /u);
  w.cleanup();
});

test("1215: a send with the header's mark takes off no crop the app could not hold — its source not given as a file, not the research's at its head — and never all of them from a file that carries none", opts, async () => {
  const w = new World();
  const id = await takeover(w);
  const send = path.join(w.dir, "portrait.ged");
  const FAM = (box: string) => [`2 _STROM_CROP ${box}`, "3 _FAM @F1@"];
  const old = headOf(w);
  // a crop of an original the research has no file of (found 15. 12.: its working copy not on the computer, the
  // original given by its name alone — the app ties the crop to nothing and sends the portrait without it)
  fs.writeFileSync(send, appSend(id, { P0001: [`2 _STROM_CROP 0.1,0.2,0.5,0.6`, `3 _STROM_SHA ${"c".repeat(64)}`], P0002: FAM("0.3,0.3,0.4,0.4") }));
  await w.ok(["sync", send, "--apply"], PERSON);
  assert.deepEqual(Object.keys(read(w, APP_CROPS_FILE).crops).sort(), ["P0001", "P0002"]);
  fs.writeFileSync(send, appSend(id, { P0001: [], P0002: FAM("0.3,0.3,0.4,0.4") }, { head: headOf(w) }));
  await w.ok(["sync", send, "--apply"], PERSON);
  assert.deepEqual(Object.keys(read(w, APP_CROPS_FILE).crops).sort(), ["P0001", "P0002"], "its source not in the app's tree: kept");
  // a crop the research had not at the head the app stands on (set since by another window or device): not taken off
  fs.writeFileSync(send, appSend(id, { P0001: FAM("0.1,0.1,0.5,0.5"), P0002: [] }, { head: old }));
  await w.ok(["sync", send, "--apply"], PERSON);
  assert.equal(read(w, APP_CROPS_FILE).crops.P0002?.box, "0.3,0.3,0.4,0.4", "not the research's at the head: kept");
  assert.equal(read(w, APP_CROPS_FILE).crops.P0001.box, "0.1,0.1,0.5,0.5");
  // two crops the app was given with their sources, a file that carries not one: an app that kept none, all kept
  const before = read(w, APP_CROPS_FILE);
  const ops = appOps(w).length;
  fs.writeFileSync(send, appSend(id, { P0001: [], P0002: [] }, { head: headOf(w) }));
  await w.ok(["sync", send, "--apply"], PERSON);
  assert.deepEqual(read(w, APP_CROPS_FILE), before, "none carried: none taken off");
  assert.equal(appOps(w).length, ops, "nothing written, nothing said");
  // one of them taken off by a file that carries the other: taken off, said as taken off (never as kept)
  fs.writeFileSync(send, appSend(id, { P0001: FAM("0.1,0.1,0.5,0.5"), P0002: [] }, { head: headOf(w) }));
  await w.ok(["sync", send, "--apply"], PERSON);
  assert.deepEqual(Object.keys(read(w, APP_CROPS_FILE).crops), ["P0001"]);
  assert.match(appOps(w).at(-1)!, /^the Strom app's own data: 1 crop\(s\) taken off$/u);
  w.cleanup();
});

/** The crops as a strom before 1215 wrote them (a send's app.records): one operation, one commit. */
function oldCrops(w: World, crops: Record<string, unknown>, said: string): void {
  const tree = Tree.open(w.cwd, w.env);
  tree.withTreeLock(() => {
    tree.putMany([], [{ rel: APP_CROPS_FILE, content: stringifyCanonical({ crops, received: true }) }], { op: "app.records", targets: [], summary: said });
    tree.commit(said);
  });
}

test("1215 fix crops-back: the crops an older strom took off two or more at once put back once, backed up — never one taken off alone, one of another portrait, nor over a crop set since", opts, async () => {
  const c = fixedClock();
  const w = new World();
  try {
    const id = await takeover(w);
    const open = () => Tree.open(w.cwd, w.env);
    assert.equal(settleCropsBack(open()), undefined, "no crops in its history: nothing");
    const send = path.join(w.dir, "portrait.ged");
    const crop = (box: string) => [`2 _STROM_CROP ${box}`, "3 _FAM @F1@"];
    fs.writeFileSync(send, appSend(id, { P0001: crop("0.1,0.2,0.5,0.6"), P0002: crop("0.3,0.3,0.4,0.4"), P0003: crop("0.2,0.1,0.6,0.7") }, { head: headOf(w) }));
    await w.ok(["sync", send, "--apply"], PERSON);
    const first = read(w, APP_CROPS_FILE).crops;
    assert.deepEqual(Object.keys(first).sort(), ["P0001", "P0002", "P0003"]);
    // P0003's crop of another portrait (one it had before), then a send of an older strom that took them all off
    oldCrops(w, { ...first, P0003: { ...first.P0003, file: "d".repeat(64) } }, "the Strom app's own data kept: 3 crop(s)");
    oldCrops(w, {}, "the Strom app's own data kept: 3 crop(s)");
    // the person crops P0002 again in the app: theirs, never overwritten
    fs.writeFileSync(send, appSend(id, { P0001: [], P0002: crop("0.25,0.25,0.5,0.5"), P0003: [] }, { head: headOf(w) }));
    await w.ok(["sync", send, "--apply"], PERSON);
    assert.deepEqual(cropsBack(open()).map((b) => b.person), ["P0001"]);
    const commits = () => Number(execFileSync("git", ["rev-list", "--count", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).trim());
    const n = commits();
    const done = settleCropsBack(open(), { from: "1.43.0" });
    assert.ok(done, "put back");
    assert.deepEqual(done.persons, ["P0001"]);
    assert.ok(done.backup, "backed up first");
    assert.match(fs.readFileSync(path.join(done.backup.path, "README.txt"), "utf8"), /ořezy portrétů|crops of the portraits/u);
    assert.equal(commits(), n + 1, "one commit");
    const now = read(w, APP_CROPS_FILE).crops;
    assert.deepEqual(now.P0001, first.P0001, "as it was before it was taken off");
    assert.equal(now.P0002.box, "0.25,0.25,0.5,0.5", "the person's crop since as it is");
    assert.equal(now.P0003, undefined, "a crop of another portrait than the person's now: not put back");
    assert.match(appOps(w).at(-1)!, /^the Strom app's own data: 1 crop\(s\) put back \(fix crops-back\)$/u);
    assert.ok(open().config.settled?.includes(CROPS_BACK_SETTLED));
    // given back to the app under its portrait
    assert.match(await forApp(w, "3.50.0"), /^2 _STROM_CROP 0\.1,0\.2,0\.5,0\.6$/mu);
    // once: never again, nothing more backed up
    assert.equal(settleCropsBack(open()), undefined);
    assert.equal(backupsMade(w.env).length, 1);
    // a crop taken off alone is the person's removal, also of one put back: none to put back
    oldCrops(w, { P0002: now.P0002 }, "the Strom app's own data kept: 1 crop(s)");
    assert.deepEqual(cropsBack(open()), []);
  } finally {
    c.stop();
    w.cleanup();
  }
});

test("spec 168 D1: the header's _STROM_CROPS Y given back only once a send of the app said it carries its crops — not after the takeover, not for a crop sent without it; then for good", opts, async () => {
  const w = new World();
  // the takeover's file says crops, but the research takes none of them there (they come with the app's files)
  const id = await takeover(w, ["1 _STROM_CROPS Y"]);
  const withPortrait = (crop: string[], cropsMark: boolean) => appSend(id, { P0001: crop }, { mark: cropsMark, head: headOf(w) });
  const send = path.join(w.dir, "portrait.ged");
  const CROP = ["2 _STROM_CROP 0.1,0.2,0.5,0.6", "3 _FAM @F1@"];
  // a send with a crop but without the mark: the crop kept and given back under its portrait, the header says no crops
  // (the app keeps every crop of its own the file lacks)
  fs.writeFileSync(send, withPortrait(CROP, false));
  await w.ok(["sync", send, "--apply"], PERSON);
  assert.equal(read(w, APP_CROPS_FILE).received, undefined);
  let text = await forApp(w, "3.50.0");
  assert.match(text, /^2 _STROM_CROP 0\.1,0\.2,0\.5,0\.6$/mu, text);
  assert.doesNotMatch(text, /_STROM_CROPS/u);
  // the first send with the mark: from now on the header says crops
  fs.writeFileSync(send, withPortrait(CROP, true));
  await w.ok(["sync", send, "--apply"], PERSON);
  assert.equal(read(w, APP_CROPS_FILE).received, true);
  text = await forApp(w, "3.50.0");
  assert.match(text, /^1 _STROM_CROPS Y$/mu);
  // …also after a send without it, and with no crop left at all (the app then takes its last one off too)
  fs.writeFileSync(send, withPortrait([], true));
  await w.ok(["sync", send, "--apply"], PERSON);
  fs.writeFileSync(send, withPortrait([], false));
  await w.ok(["sync", send, "--apply"], PERSON);
  assert.deepEqual(read(w, APP_CROPS_FILE), { crops: {}, received: true });
  text = await forApp(w, "3.50.0");
  assert.match(text, /^1 _STROM_CROPS Y$/mu);
  assert.doesNotMatch(text, /_STROM_CROP /u);
  // never to production nor to other programs
  assert.doesNotMatch(await forApp(w, "3.36.0", STROM_APP_URL), /_STROM_CROP/u);
  w.cleanup();
});

test("spec 168 U2: an agent sees none of it — no find, grep, person, recent or history line names a list, its operation counts only", opts, async () => {
  const w = new World();
  await takeover(w);
  const agent = { env: { CLAUDECODE: "1", STROM_LANG: "en" } };
  const said = [
    (await w.ok(["find", "Лхотаки"], agent)).out,
    (await w.ok(["find", "Druhý"], agent)).out,
    (await w.ok(["grep", "Druhý"], agent)).out,
    (await w.ok(["grep", "Лхотаки"], agent)).out,
    (await w.ok(["person", "show", "P0001"], agent)).out,
    (await w.ok(["recent"], agent)).out,
    (await w.ok(["diary"], agent)).out,
    (await w.ok(["stats", "--json"], agent)).out,
  ];
  const t = (await w.ok(["task", "list", "--json"], agent)).json.tasks as { id: string }[];
  if (t[0]) said.push((await w.ok(["brief", t[0].id], agent)).out);
  // (the query itself said back: "nothing found for: …")
  for (const s of said) assert.doesNotMatch(s, /Lhotákovi – Лхотаки|_STROM_LIST|_DATA|lists\.json|"l-1"|"persons":\[/u, s);
  const dir = path.join(w.cwd, "data", "ops");
  const ops = (fs.readdirSync(dir, { recursive: true }) as string[]).map((f) => path.join(dir, f)).filter((f) => fs.statSync(f).isFile()).map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const op = ops.split("\n").filter(Boolean).map((l) => JSON.parse(l)).find((o) => o.op === "app.records");
  assert.ok(op, ops);
  assert.doesNotMatch(op.summary, /Лхотаки|Druhý/u);
  // the research's check finds nothing wrong with the files
  const check = await w.run(["check", "--json"]);
  assert.doesNotMatch(check.out, /data\/app/u, check.out);
  w.cleanup();
});

type Got = { status: number; text: string };
function ask(url: string, method = "GET", body?: string, version?: string): Promise<Got> {
  return new Promise((resolve, reject) => {
    const headers: Record<string, string> = { Origin: new URL(STROM_APP_BETA_URL).origin, ...(version ? { "X-Strom-App-Version": version } : {}), ...(body ? { "Content-Type": "text/plain;charset=UTF-8" } : {}) };
    const req = http.request(url, { agent: false, method, headers }, (res) => {
      const chunks: Buffer[] = [];
      res.on("data", (d: Buffer) => chunks.push(d));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, text: Buffer.concat(chunks).toString("utf8") }));
    });
    req.on("error", reject);
    req.end(body);
  });
}

test("spec 168 U2, the bridge: GET /tree.ged gives them back to an app that reads them only; POST /sync takes a newer list and says one unreadable", { ...opts, skip: !hasGit || process.platform === "win32" }, async () => {
  const w = new World();
  await takeover(w);
  w.env.STROM_APP_URL = STROM_APP_BETA_URL;
  const { url } = (await w.ok(["live", "start", "--json"])).json as { url: string };
  try {
    const open = await ask(`${url}/tree.ged`, "GET", undefined, "3.50.0");
    assert.equal(open.status, 200, open.text);
    assert.deepEqual(records(open.text, "_STROM_LIST").map((r) => dataOf(r)?.name), [LIST, "Druhý"]);
    const closed = await ask(`${url}/tree.ged`);
    assert.equal(closed.status, 200, closed.text);
    assert.doesNotMatch(closed.text, /_STROM_(?:LISTS?|VIEWS?)/u, "an app of no version said: none");
    const sent = ged([
      ...head0, "1 _STROM_LISTS Y", "1 _STROM_VIEWS Y",
      ...peopleBack,
      ...list("L1", "l-2", "2026-11-25T10:00:00Z", { name: "Druhý – Второй", persons: ["@I2@", "@I3@"] }),
      ...list("L2", "l-9", "2026-11-25T10:00:00Z", [1]),
    ]);
    const got = await ask(`${url}/sync`, "POST", sent, "3.50.0");
    assert.equal(got.status, 200, got.text);
    const said = JSON.parse(got.text);
    assert.deepEqual((said.notWritten ?? []).filter((n: any) => n.kind === "app.record").map((n: any) => [n.code, n.params?.id]), [["app.unreadable", "l-9"]], got.text);
    const kept = read(w, APP_LISTS_FILE).items.find((i: any) => i.id === "l-2");
    assert.deepEqual([kept.upd, kept.data], ["2026-11-25T10:00:00Z", { name: "Druhý – Второй", persons: ["@P0002@", "@P0003@"] }]);
    const back = await ask(`${url}/tree.ged`, "GET", undefined, "3.50.0");
    assert.deepEqual(dataOf(records(back.text, "_STROM_LIST").find((r) => r.children.some((c) => c.tag === "_STROM_ID" && c.value === "l-2"))!), { name: "Druhý – Второй", persons: ["@P0002@", "@P0003@"] });
  } finally {
    await w.ok(["live", "stop"]);
  }
  w.cleanup();
});

test("1224: a list and a view deleted, sent, the research loaded again and the deletion undone in the app (their old time): back in the research; from a window that had not loaded it, still deleted", opts, async () => {
  const w = new World();
  const id = await takeover(w);
  const loaded0 = headOf(w);
  const [T1, T2] = ["2026-11-20T10:00:00Z", "2026-11-22T10:00:00Z"];
  const send = async (head: string, upd: string, gone: boolean) => {
    const file = path.join(w.dir, "send.ged");
    fs.writeFileSync(file, ged([
      ...head0, `1 _STROM_TREE ${id}`, `1 _STROM_HEAD ${head}`, ...peopleBack,
      ...list("L1", "l-1", upd, gone ? null : { name: LIST, persons: ["@I1@"] }),
      ...view("V1", "v-1", upd, gone ? null : { columns: ["name"], sort: "name" }),
    ]));
    await w.ok(["sync", file, "--apply"], PERSON);
  };
  const deleted = () => [read(w, "data/app/lists.json").items.find((x: { id: string }) => x.id === "l-1").del === true, read(w, "data/app/views.json").items.find((x: { id: string }) => x.id === "v-1").del === true];
  await send(loaded0, T2, true);
  assert.deepEqual(deleted(), [true, true]);
  const loaded1 = headOf(w);
  await send(loaded0, T1, false);
  assert.deepEqual(deleted(), [true, true], "a window that has them from before the deletion sets nothing back");
  await send(loaded1, T1, false);
  assert.deepEqual(deleted(), [false, false], "the undo is taken");
  const kept = read(w, "data/app/lists.json").items.find((x: { id: string }) => x.id === "l-1");
  assert.ok(Date.parse(kept.upd) > Date.parse(T2), "later than the deletion: every other window takes it over");
  const now = headOf(w);
  await send(now, kept.upd, false);
  assert.equal(headOf(w), now, "the same sent again: nothing written");
  w.cleanup();
});
