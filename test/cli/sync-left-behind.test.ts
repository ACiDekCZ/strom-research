// What was added in the Strom app and taken back there while the research was busy, as a strom before 1.47 left it (B095):
// the first send written, the ones after it never, the last taken for another window's — what was taken back stayed in
// the research and nobody knew. Looked for once in the sends that strom took, before any of them is tidied away, and
// asked with the deletions noted earlier (W-D): taken away with its history, or kept, never by itself. Not asked: given
// by a record, changed or asked about since, put back in the app, whatever is not sure. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { Tree } from "../../src/core/tree.ts";
import { exportGedcom } from "../../src/gedcom/export.ts";
import { LEFT_FILE, SYNC_INBOX, notLookedThrough, receiveTree, type Received } from "../../src/core/sync.ts";
import { deletionsNoted } from "../../src/core/deletions.ts";
import { tidyPlan } from "../../src/core/tidy.ts";
import { waitingFor } from "../../src/core/waiting.ts";
import type { Family, Person } from "../../src/core/model.ts";
import { manyPeople, setUp as lhotak, withWords } from "./sync-deleted.helpers.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const PERSON = { tty: true };
const FROM_APP = { env: { STROM_FOR_APP: "1" } };
const TREE = "treeLhota";
const DAY = 24 * 60 * 60_000;

const open = (w: World) => Tree.open(w.cwd, w.env);
const head = (w: World) => execFileSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).trim();
const person = (w: World, id: string) => open(w).get<Person>(id)!;
const occu = (w: World, id: string) => person(w, id).events.filter((e) => e.kind === "OCCU" && !e.retracted).map((e) => e.value);
const whats = (w: World) => deletionsNoted(open(w)).map((d) => `${d.what} ${d.event ?? d.child ?? d.person ?? d.family}`);
const item = (w: World) => waitingFor(open(w)).filter((x) => x.item.kind === "deleted").map((x) => x.item);

/** Josef (P1, a weaver) and Anna (P2) with Karel (P3); Jan (P4) and Marie (P5), nobody's. */
async function setUp(): Promise<World> {
  const w = new World();
  await w.ready("leftBehind", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    for (const [n, s] of [["Josef /Lhoták/", "M"], ["Anna /Lhotecká/", "F"], ["Karel /Lhoták/", "M"], ["Jan /Lhotský/", "M"], ["Marie /Lhotská/", "F"]] as const) await w.ok(["person", "add", n, "--sex", s], PERSON);
    await w.ok(["event", "add", "P1", "OCCU", "--value", "tkadlec"], PERSON);
    await w.ok(["family", "add", "--partner", "P1", "--partner", "P2", "--child", "P3"], PERSON);
  });
  return w;
}
const given = (w: World) => exportGedcom(open(w), { for: "strom", head: head(w), verify: new Map() }).text.replace("1 SOUR STROM_RESEARCH", "1 SOUR STROM").replace(/^(1 _STROM_HEAD .*\r?\n)/mu, `$11 _STROM_APP_TREE ${TREE}\n`);
const inRecord = (t: string, refn: string, edit: (r: string) => string) => {
  const out = t.split(/\n(?=0 )/u).map((r) => (r.startsWith(`0 @${refn}@ `) ? edit(r) : r)).join("\n");
  assert.ok(out !== t, `an edit of ${refn}`);
  return out;
};
const works = (t: string, id: string, as: string) => inRecord(t, id, (r) => r.replace(`\n1 REFN ${id}`, `\n1 OCCU ${as}\n1 REFN ${id}`));

let n = 0;
interface Says {
  since?: string | undefined;
  /** What the window says its data hold; undefined: an app that does not say it. */
  base?: string | undefined;
  device?: string;
}
const receive = (w: World, text: string, s: Says) =>
  receiveTree(w.cwd, w.env, text.replace(/^(1 _STROM_APP_TREE .*\r?\n)/mu, `$1${[...(s.since ? [`1 _STROM_SINCE ${s.since}`] : []), ...(s.base ? [`1 _STROM_BASE ${s.base}`] : []), ...(s.device ? [`1 _STROM_CLIENT ${s.device}`] : []), `1 _STROM_SENT s${++n}`].join("\n")}\n`), { plan: false });
const write = async (w: World, r: { file: string }) => (await w.ok(["sync", r.file, "--apply", "--json"], FROM_APP)).json;

const recordFile = (w: World, intake: string) => path.join(w.cwd, SYNC_INBOX, `received-${intake}.json`);
const edit = (w: World, intake: string, to: (r: Received) => Received) => fs.writeFileSync(recordFile(w, intake), JSON.stringify(to(JSON.parse(fs.readFileSync(recordFile(w, intake), "utf8")))));
/** A send as a strom before 1.47 left it: decided, its file aside, its record not saying what it stands on. */
function asOlder(w: World, r: { file: string; intake: string }, state: Received["state"]) {
  edit(w, r.intake, ({ stands: _s, counting: _c, ...x }) => {
    if (x.state !== "pending") return x;
    const dir = path.join(w.cwd, SYNC_INBOX);
    fs.mkdirSync(path.join(dir, "kept"), { recursive: true });
    fs.renameSync(path.join(dir, x.file), path.join(dir, "kept", x.file));
    return { ...x, state, keptAs: `kept/${x.file}`, decided: x.at };
  });
}
interface Sent {
  intake: string;
  file: string;
}
/** `first` written, then the app sends `then`: `between` sends never written and the last one taken, nothing of it said — as strom 1.46 did it. */
async function busy(w: World, first: string, then: string, o: { between?: number; says?: (last: string, first: string) => Says; device?: string } = {}): Promise<{ first: Sent; last: Sent; all: Sent[] }> {
  const device = o.device === undefined ? {} : { device: o.device };
  const a = receive(w, first, { base: "unsure", ...device });
  await write(w, a);
  asOlder(w, a, "written");
  const all: Sent[] = [a];
  for (let i = o.between ?? 2; i >= 0; i--) {
    const last = all.at(-1)!.intake;
    const r = receive(w, then, i === 0 && o.says ? o.says(last, a.intake) : { since: last, base: last, ...device });
    asOlder(w, r, i === 0 ? "nothing" : "replaced");
    all.push(r);
  }
  return { first: a, last: all.at(-1)!, all };
}
const lost = async (w: World, id = "P0004", as = "pekař") => {
  const text = given(w);
  return { text, ...(await busy(w, works(text, id, as), text)) };
};

/** One of everything a send brings: Jan a baker with another name, a note and a story, a child of Josef and Anna; Vít, new, with his birth. */
const everything = (t: string) =>
  inRecord(
    inRecord(t, "P0004", (r) => r.replace("\n1 REFN P0004", "\n1 OCCU pekař\n2 DATE 1850\n1 NOTE Vyučil se ve Lhotě.\n1 REFN P0004").replace("\n1 SEX", "\n1 NAME Johann /Lhotsky/\n1 SEX")),
    "F0001",
    (r) => `${r}\n1 CHIL @P0004@`,
  ).replace(/\n0 TRLR/u, "\n0 @X1@ INDI\n1 NAME Vít /Lhotský/\n1 SEX M\n1 BIRT\n2 DATE 1801\n0 TRLR");

test("added in the app and taken back while the research was busy, left there by an older strom: asked in one item, nothing goes by itself; taken away with its history, put back, kept and never asked again", opts, async () => {
  const w = await setUp();
  try {
    const text = given(w);
    await busy(w, everything(text), text);
    const [was, commit] = [JSON.stringify([open(w).list<Person>("person"), open(w).list<Family>("family")]), head(w)];
    const ALL = ["child P0004", `fact ${person(w, "P0004").events[0]!.id}`, "name P0004", "note P0004", "person P0006"];
    assert.deepEqual(whats(w).sort(), ALL);
    const [it, ...more] = item(w);
    assert.deepEqual([more.length, it!.id, it!.section, it!.actions, it!.count], [0, "W-D", "decide", ["answer"], 5]);
    const list = (await w.ok(["sync", "deleted", "--json"])).json;
    assert.deepEqual([list.count, list.items.map((d: any) => d.name).sort()], [5, ["Jan Lhotský", "Jan Lhotský", "Jan Lhotský", "Jan Lhotský", "Vít Lhotský"]]);
    // looked for once: the same again, nothing of the research written
    assert.deepEqual(notLookedThrough(w.cwd), []);
    const kept = fs.readFileSync(path.join(w.cwd, LEFT_FILE), "utf8");
    assert.deepEqual(whats(w).sort(), ALL);
    assert.equal(fs.readFileSync(path.join(w.cwd, LEFT_FILE), "utf8"), kept);
    assert.deepEqual([JSON.stringify([open(w).list<Person>("person"), open(w).list<Family>("family")]), head(w)], [was, commit]);

    // an agent decides nothing
    assert.notEqual((await w.run(["sync", "deleted", "--keep"], { env: { CLAUDECODE: "1" } })).code, 0);
    const keys = deletionsNoted(open(w)).map((d) => d.key);
    assert.deepEqual((await w.ok(["sync", "deleted", ...keys.flatMap((k) => ["--take", k]), "--json"], PERSON)).json, { answer: "take", taken: 5, kept: 0 });
    assert.deepEqual([occu(w, "P0004"), person(w, "P0004").notes.length, person(w, "P0004").names.length, open(w).get<Family>("F0001")!.children.map((c) => c.person)], [[], 0, 1, ["P0003"]]);
    assert.ok(person(w, "P0004").events[0]!.retracted!.reason && person(w, "P0006").retracted!.reason, "its history is kept, with the reason");
    assert.deepEqual([whats(w), item(w)], [[], []]);
    assert.equal((await w.run(["check"])).code, 0);
    assert.equal((await w.run(["guard"])).code, 0);

    assert.deepEqual((await w.ok(["sync", "deleted", "--undo", "--json"], PERSON)).json, { answer: "undo", restored: 5 });
    assert.deepEqual(whats(w).sort(), ALL);
    assert.deepEqual((await w.ok(["sync", "deleted", "--keep", "--json"], PERSON)).json, { answer: "keep", taken: 0, kept: 5 });
    assert.deepEqual([whats(w), item(w), occu(w, "P0004")], [[], [], ["pekař"]]);
    // looked through anew (the note of it lost): what was kept is not asked again
    fs.rmSync(path.join(w.cwd, LEFT_FILE));
    assert.deepEqual(whats(w), []);
  } finally {
    w.cleanup();
  }
});

/** What somebody did with Jan's occupation (E…) since the app sent it. */
const TOUCHED: { what: string; did: (w: World, e: string) => Promise<unknown> }[] = [
  {
    what: "a record gives it",
    did: async (w, e) => {
      await w.ok(["source", "add", "Matrika Lhota 1850", "--kind", "baptism", "--url", "https://example.org/1"], PERSON);
      await w.ok(["cite", e, "S1"], PERSON);
    },
  },
  { what: "its value was corrected", did: (w, e) => w.ok(["event", "edit", e, "--value", "pekař a mlynář", "--reason", "podle vyprávění"], PERSON) },
  { what: "its status was decided", did: (w, e) => w.ok(["event", "edit", e, "--status", "possible", "--reason", "podle vyprávění"], PERSON) },
  { what: "it was taken away", did: (w, e) => w.ok(["event", "retract", e, "--reason", "omyl"], PERSON) },
];
for (const c of TOUCHED)
  for (const when of ["before", "after"] as const)
    test(`not asked: ${c.what} ${when} it was looked for`, opts, async () => {
      const w = await setUp();
      try {
        await lost(w);
        if (when === "after") assert.equal(whats(w).length, 1);
        await c.did(w, person(w, "P0004").events[0]!.id);
        assert.deepEqual([whats(w), item(w)], [[], []]);
        assert.deepEqual(notLookedThrough(w.cwd), []);
      } finally {
        w.cleanup();
      }
    });

test("not asked: a question about it, a person the research put into a family", opts, async () => {
  const w = await setUp();
  try {
    const text = given(w);
    await busy(w, works(text, "P0004", "pekař").replace(/\n0 TRLR/u, "\n0 @X1@ INDI\n1 NAME Vít /Lhotský/\n1 SEX M\n0 TRLR"), text);
    assert.equal(whats(w).length, 2);
    await w.ok(["family", "add", "--partner", "P4", "--child", "P6"], PERSON);
    assert.deepEqual(whats(w), [`fact ${person(w, "P0004").events[0]!.id}`]);
    const e = person(w, "P0004").events[0]!.id;
    const t = open(w);
    t.withTreeLock(() => {
      t.put({ type: "conflict", id: "X0001", title: "Povolání", subject: ["P0004"], fact: "OCCU", claims: [{ value: "pekař" }, { value: "mlynář" }], notes: [], state: "resolved", edit: { event: e }, created: "2026-12-01T12:00:00.000Z", updated: "2026-12-01T12:00:00.000Z" } as any, { op: "conflict.add", targets: ["X0001"], summary: "a question of it" });
      t.commit("A question of it");
    });
    assert.deepEqual(whats(w), []);
  } finally {
    w.cleanup();
  }
});

/** What is not sure: the sends say no more than that a file has it not. */
const UNSURE: { what: string; made: (w: World) => Promise<unknown> }[] = [
  { what: "a window that says its data are older", made: (w) => busy(w, works(given(w), "P0004", "pekař"), given(w), { says: (last) => ({ since: last, base: "unsure" }) }) },
  { what: "another device, of an app that does not say what its window holds", made: (w) => busy(w, works(given(w), "P0004", "pekař"), given(w), { device: "dev1", says: (last) => ({ since: last, device: "dev2" }) }) },
  { what: "no device said and not what the window holds", made: (w) => busy(w, works(given(w), "P0004", "pekař"), given(w), { says: (last) => ({ since: last }) }) },
  { what: "no send left unwritten between them: an older strom saw that one", made: (w) => busy(w, works(given(w), "P0004", "pekař"), given(w), { between: 0 }) },
  { what: "changed in the app, not taken back", made: (w) => busy(w, works(given(w), "P0004", "pekař"), works(given(w), "P0004", "mlynář")) },
  {
    what: "a file of the chain is gone",
    made: async (w) => {
      const { all } = await lost(w);
      fs.rmSync(path.join(w.cwd, SYNC_INBOX, "kept", path.basename(all[1]!.file)));
    },
  },
  {
    what: "a record of the chain is gone (tidied after 30 days)",
    made: async (w) => {
      const { all } = await lost(w);
      fs.rmSync(recordFile(w, all[0]!.intake));
    },
  },
  {
    what: "put back in the app since",
    made: async (w) => {
      const { text, last } = await lost(w);
      const again = receive(w, works(text, "P0004", "pekař"), { since: last.intake, base: last.intake });
      asOlder(w, again, "nothing");
    },
  },
];
for (const c of UNSURE)
  test(`not asked, not sure: ${c.what}`, opts, async () => {
    const w = await setUp();
    try {
      await c.made(w);
      assert.deepEqual([whats(w), occu(w, "P0004")], [[], ["pekař"]]);
      assert.deepEqual(notLookedThrough(w.cwd), []);
    } finally {
      w.cleanup();
    }
  });

test("an app that does not say what its window holds, on one device: found", opts, async () => {
  const w = await setUp();
  try {
    const text = given(w);
    await busy(w, works(text, "P0004", "pekař"), text, { device: "dev1", says: (last) => ({ since: last, device: "dev1" }) });
    assert.equal(whats(w).length, 1);
  } finally {
    w.cleanup();
  }
});

test("nothing of the sends is tidied away before they are looked through; what was found is asked still when they are gone", opts, async () => {
  const clock = fixedClock(undefined, { commits: true });
  const w = await setUp();
  Object.assign(w.env, clock.env);
  try {
    const { text, all } = await lost(w);
    const old = Date.now() - 40 * DAY;
    // more files than are kept, and records older than are remembered
    const dir = path.join(w.cwd, SYNC_INBOX, "kept");
    for (let i = 0; i < 40; i++) fs.writeFileSync(path.join(dir, `strom-app-x${i}.ged`), "0 HEAD\n0 TRLR\n");
    for (const r of all) {
      edit(w, r.intake, (x) => ({ ...x, at: new Date(old + Date.parse(x.at) - Date.now()).toISOString(), decided: new Date(old).toISOString() }));
      fs.utimesSync(path.join(dir, path.basename(r.file)), old / 1000, old / 1000);
    }
    const there = () => [all.filter((r) => fs.existsSync(recordFile(w, r.intake))).length, all.filter((r) => fs.existsSync(path.join(dir, path.basename(r.file)))).length];
    const swept = () => tidyPlan(open(w)).items.filter((x) => x.kind === "kept" || x.kind === "inbox").length;
    // a send comes and is decided: the inbox would tidy itself
    const next = async () => write(w, receive(w, works(text, "P0005", `kuchařka ${++n}`), { base: "unsure" }));
    await next();
    await next();
    assert.deepEqual([there(), notLookedThrough(w.cwd).length], [[4, 4], 2]);
    // (a dry run says what would go, and keeps nothing)
    const dry = open(w);
    dry.dryRun = true;
    assert.ok(tidyPlan(dry).items.some((x) => x.kind === "kept"));
    assert.equal(notLookedThrough(w.cwd).length, 2);
    // strom tidy looks them through itself, first
    assert.ok(swept() > 0);
    assert.deepEqual(notLookedThrough(w.cwd), []);
    assert.equal(whats(w).length, 1);
    await next();
    await next();
    assert.deepEqual(there(), [0, 0], "looked through: tidied as ever");
    assert.equal(whats(w).length, 1, "asked still");
  } finally {
    w.cleanup();
    clock.stop();
  }
});

test("a send this strom takes is none of an older one's: nothing is looked for, nothing asked", opts, async () => {
  const w = await setUp();
  try {
    const text = given(w);
    const a = receive(w, works(text, "P0004", "pekař"), { base: "unsure" });
    await write(w, a);
    const b = receive(w, text, { since: a.intake, base: a.intake });
    await write(w, receive(w, text, { since: b.intake, base: b.intake }));
    assert.deepEqual([occu(w, "P0004"), whats(w), fs.existsSync(path.join(w.cwd, LEFT_FILE))], [[], [], false]);
  } finally {
    w.cleanup();
  }
});

test("an archive: looked through with its next send, so its sends are tidied; nothing asked there", opts, async () => {
  const w = await setUp();
  try {
    const { text } = await lost(w);
    const t = open(w);
    t.withTreeLock(() => {
      t.updateConfig((c) => void (c.mode = "archive"), { op: "config.set", summary: "the research is an archive" });
      t.commit("The research is an archive");
    });
    await write(w, receive(w, works(text, "P0005", "kuchařka"), { base: "unsure" }));
    assert.deepEqual(notLookedThrough(w.cwd), []);
    assert.equal(JSON.parse(fs.readFileSync(path.join(w.cwd, LEFT_FILE), "utf8")).found.length, 1);
    assert.deepEqual(whats(w), []);
  } finally {
    w.cleanup();
  }
});

test("the file the app itself wrote (test/fixtures/app-deleted), an occupation added in it and taken back: that alone is asked", opts, async () => {
  const w = await lhotak();
  try {
    await withWords(w);
    await write(w, receive(w, given(w).replace(/\n(?=0 TRLR)/u, `\n${manyPeople()}\n`), { base: "unsure" }));
    const text = fs
      .readFileSync(path.join(import.meta.dirname, "..", "fixtures", "app-deleted", "3.40.0.ged"), "utf8")
      .replace(/\r\n/gu, "\n")
      .replaceAll("@TREE@", open(w).config.id)
      .replaceAll("@HEAD@", head(w))
      .replace("_STROM_APP_TREE treeA\n1 _STROM_SENT s1\n", `_STROM_APP_TREE ${TREE}\n`);
    await busy(w, inRecord(text, "I5", (r) => r.replace("\n1 REFN P0006", "\n1 OCCU mlynář\n1 REFN P0006")), text);
    assert.deepEqual(occu(w, "P0006"), ["mlynář"]);
    assert.deepEqual(whats(w), [`fact ${person(w, "P0006").events.find((e) => e.value === "mlynář")!.id}`]);
  } finally {
    w.cleanup();
  }
});

