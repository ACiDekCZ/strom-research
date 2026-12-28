// Sends of the Strom app the research could not write in time (answered 202): of those that wait only the newest is
// written, the others it replaces. Each names the one before it as the copy it stands on (_STROM_SINCE) — one that was
// never written; the edits are counted against the last send before it that was. Found 28 Dec 2026: an occupation
// added, sent, taken off and sent again a few times stayed in the research. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { World, hasGit, until } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { exportGedcom } from "../../src/gedcom/export.ts";
import { SYNC_INBOX, receiveTree, receivedAll } from "../../src/core/sync.ts";
import type { Conflict, Family, Person } from "../../src/core/model.ts";
import { get, post } from "./sync.helpers.ts";
import { manyPeople, setUp as lhotak, withWords } from "./sync-deleted.helpers.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const bridged = { ...opts, skip: opts.skip || process.platform === "win32" };
const PERSON = { tty: true };
const FROM_APP = { env: { STROM_FOR_APP: "1" } };

const open = (w: World) => Tree.open(w.cwd, w.env);
const head = (w: World) => execFileSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).trim();
const person = (w: World, id: string) => open(w).get<Person>(id)!;
const occu = (w: World, id = "P0001") => person(w, id).events.filter((e) => e.kind === "OCCU" && !e.retracted).map((e) => e.value);
const children = (w: World) => open(w).get<Family>("F0001")!.children.map((c) => (typeof c === "string" ? c : (c as { person: string }).person)).sort();
const people = (w: World) => open(w).list<Person>("person").filter((p) => !p.retracted).map((p) => p.id).sort();
const waits = (w: World) => open(w).list<Conflict>("conflict").filter((x) => x.state === "open" && !x.retracted);

/** Josef (P1, a weaver) and Anna (P2) with Karel (P3); Jan (P4) and Marie (P5), nobody's. No record of any of it. */
async function setUp(): Promise<World> {
  const w = new World();
  await w.ready("notWritten", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    for (const [n, s] of [["Josef /Lhoták/", "M"], ["Anna /Lhotecká/", "F"], ["Karel /Lhoták/", "M"], ["Jan /Lhotský/", "M"], ["Marie /Lhotská/", "F"]] as const) await w.ok(["person", "add", n, "--sex", s], PERSON);
    await w.ok(["event", "add", "P1", "OCCU", "--value", "tkadlec"], PERSON);
    await w.ok(["family", "add", "--partner", "P1", "--partner", "P2", "--child", "P3"], PERSON);
  });
  return w;
}

const TREE = "treeLhota";
/** The research as the app is given it. */
const given = (w: World) => exportGedcom(open(w), { for: "strom", head: head(w), verify: new Map() }).text.replace("1 SOUR STROM_RESEARCH", "1 SOUR STROM").replace(/^(1 _STROM_HEAD .*\r?\n)/mu, `$11 _STROM_APP_TREE ${TREE}\n`);
const inRecord = (t: string, refn: string, edit: (r: string) => string) => {
  const out = t.split(/\n(?=0 )/u).map((r) => (r.startsWith(`0 @${refn}@ `) ? edit(r) : r)).join("\n");
  assert.ok(out !== t, `an edit of ${refn}`);
  return out;
};
const withoutPerson = (t: string, id: string) => t.split(/\n(?=0 )/u).filter((r) => !r.startsWith(`0 @${id}@ `)).join("\n").split("\n").filter((l) => !new RegExp(`^1 (HUSB|WIFE|CHIL) @${id}@$`, "u").test(l)).join("\n");
const baker = (t: string, id = "P0004") => inRecord(t, id, (r) => r.replace(`\n1 REFN ${id}`, `\n1 OCCU pekař\n1 REFN ${id}`));
const weaver = (t: string, now: string) => inRecord(t, "P0001", (r) => r.replace("\n1 OCCU tkadlec", `\n1 OCCU ${now}`));

let n = 0;
interface Window {
  /** What its data hold (_STROM_BASE); none said: an app that does not say it. */
  holds?: string;
}
/** The sends of one tree of the app: the send its copy stands on is the tree's, whichever window sent it. */
class App {
  last: string | undefined;
  readonly w: World;
  constructor(w: World) {
    this.w = w;
  }
  marked(text: string, win?: Window): string {
    const on = [...(this.last ? [`1 _STROM_SINCE ${this.last}`] : []), ...(this.last && win ? [`1 _STROM_BASE ${win.holds ?? "unsure"}`] : []), `1 _STROM_SENT s${++n}`];
    return text.replace(/^(1 _STROM_APP_TREE .*\r?\n)/mu, `$1${on.join("\n")}\n`);
  }
  took(intake: string, win?: Window): void {
    this.last = intake;
    if (win) win.holds = intake;
  }
  /** A send the research has no time for: kept in the inbox, answered 202 — the app has its mark. */
  waits(text: string, win?: Window): { file: string; intake: string } {
    const r = receiveTree(this.w.cwd, this.w.env, this.marked(text, win), { plan: false });
    this.took(r.intake, win);
    return r;
  }
  /** …and written, as the bridge's writer does. */
  async write(sent: { file: string; intake: string }): Promise<any> {
    return { ...(await this.w.ok(["sync", sent.file, "--apply", "--json"], FROM_APP)).json, intake: sent.intake };
  }
}
const stateOf = (w: World, intake: string) => receivedAll(w.cwd).find((r) => r.intake === intake)?.state;

/** What the user does, what of it the research has once the first send is written, and that it is as it was after the last. */
const CASES: { what: string; first: (t: string) => string; written: (w: World) => unknown; had: unknown; now: unknown }[] = [
  { what: "an occupation added and taken off", first: (t) => baker(t), written: (w) => occu(w, "P0004"), had: ["pekař"], now: [] },
  { what: "an occupation changed and set back", first: (t) => weaver(t, "kovář"), written: (w) => occu(w), had: ["kovář v Lhotě"], now: ["tkadlec v Lhotě"] },
  { what: "a child given parents and taken from them", first: (t) => inRecord(t, "F0001", (r) => `${r}\n1 CHIL @P0004@`), written: children, had: ["P0003", "P0004"], now: ["P0003"] },
  { what: "a child taken from its parents and put back", first: (t) => inRecord(t, "F0001", (r) => r.replace("\n1 CHIL @P0003@", "")), written: children, had: [], now: ["P0003"] },
  { what: "a person added and removed", first: (t) => t.replace(/\n0 TRLR/u, "\n0 @X1@ INDI\n1 NAME Vít /Lhotský/\n1 SEX M\n0 TRLR"), written: (w) => people(w).length, had: 6, now: 5 },
  { what: "a person removed and put back", first: (t) => withoutPerson(t, "P0005"), written: (w) => people(w).length, had: 4, now: 5 },
];

for (const c of CASES)
  test(`${c.what} while the research is busy: as the app has it, nothing asked`, opts, async () => {
    const w = await setUp();
    try {
      const app = new App(w);
      const win: Window = {};
      // (a send of the window written before: from then on strom knows what its data hold)
      const text = weaver(baker(given(w), "P0005"), "tkadlec v Lhotě");
      await app.write(app.waits(text, win));
      const a = await app.write(app.waits(c.first(text), win));
      assert.deepEqual(c.written(w), c.had, JSON.stringify(a.changes));
      // taken back in the app; that send and the ones after it wait, the newest alone is written
      const lost = [app.waits(text, win), app.waits(text, win)];
      const r = await app.write(app.waits(text, win));
      assert.deepEqual(lost.map((x) => stateOf(w, x.intake)), ["replaced", "replaced"]);
      assert.deepEqual(c.written(w), c.now, JSON.stringify(r.changes));
      assert.deepEqual(waits(w).map((x) => x.id), []);
      // the next one brings nothing
      const again = await app.write(app.waits(text, win));
      assert.deepEqual(again.changes, []);
      assert.equal((await w.run(["check"])).code, 0);
    } finally {
      w.cleanup();
    }
  });

for (const c of CASES)
  test(`${c.what}, by an app that does not say what its window holds: the same with sends never written between as without them`, opts, async () => {
    const ran = async (between: number) => {
      const w = await setUp();
      try {
        const app = new App(w);
        const text = weaver(baker(given(w), "P0005"), "tkadlec v Lhotě");
        await app.write(app.waits(text));
        await app.write(app.waits(c.first(text)));
        for (let i = 0; i < between; i++) app.waits(text);
        const r = await app.write(app.waits(text));
        return { now: c.written(w), asked: waits(w).length, changes: r.changes.map((x: { kind: string; action: string }) => [x.kind, x.action]) };
      } finally {
        w.cleanup();
      }
    };
    assert.deepEqual(await ran(3), await ran(0));
  });

test("the first send of all waits and is replaced: the ones after it stand on the research as the app loaded it", opts, async () => {
  const w = await setUp();
  try {
    const app = new App(w);
    const win: Window = {};
    const text = given(w);
    app.waits(baker(text), win);
    app.waits(weaver(baker(text), "kovář"), win);
    const r = await app.write(app.waits(weaver(text, "kovář"), win));
    assert.deepEqual([occu(w, "P0004"), occu(w)], [[], ["kovář"]], JSON.stringify(r.changes));
    assert.deepEqual(waits(w), []);
  } finally {
    w.cleanup();
  }
});

test("what the research wrote meanwhile stays: an agent's fact, a person's fact, a person — neither seen in the app nor of it", opts, async () => {
  const w = await setUp();
  try {
    const app = new App(w);
    const win: Window = {};
    const text = given(w);
    await app.write(app.waits(baker(text), win));
    app.waits(text, win);
    await w.ok(["event", "add", "P4", "RESI", "--place", "Lhota"]);
    await w.ok(["event", "add", "P4", "OCCU", "--value", "hajný"], PERSON);
    await w.ok(["person", "add", "Vít /Lhotský/", "--sex", "M"]);
    app.waits(text, win);
    const r = await app.write(app.waits(text, win));
    assert.deepEqual(occu(w, "P0004"), ["hajný"], JSON.stringify(r.changes));
    assert.ok(person(w, "P0004").events.some((e) => e.kind === "RESI" && !e.retracted));
    assert.equal(people(w).length, 6);
  } finally {
    w.cleanup();
  }
});

test("a value the research changed after the app sent its own: setting the app's back never writes over it in silence", opts, async () => {
  const w = await setUp();
  try {
    const app = new App(w);
    const win: Window = {};
    const text = given(w);
    await app.write(app.waits(weaver(text, "kovář"), win));
    const e = person(w, "P0001").events.find((x) => x.kind === "OCCU" && !x.retracted)!;
    await w.ok(["event", "edit", e.id, "--value", "kovář a hajný", "--reason", "řekl to vnuk"], PERSON);
    app.waits(text, win);
    const r = await app.write(app.waits(text, win));
    assert.ok(occu(w).includes("kovář a hajný") || waits(w).length > 0, JSON.stringify([occu(w), r.changes]));
  } finally {
    w.cleanup();
  }
});

/** The app as it was before a send whose answer never came: it names none, its window holds what it held. */
const unanswered = (app: App, win: Window, before: { last: string | undefined; holds: string | undefined }) => {
  app.last = before.last;
  if (before.holds) win.holds = before.holds;
  else delete win.holds;
};
/** What a window that never got an answer says: no _STROM_BASE at all. */
const said = (win: Window) => (win.holds ? win : undefined);

for (const known of [false, true])
  // (what is missing in the first send of all is asked about, never taken off: nothing to put back)
  for (const c of CASES.filter((x) => known || /added|given/u.test(x.what)))
    test(`${c.what}, the answer to the first send lost${known ? "" : " (the first of all)"}: sent again, then as the app has it, nothing asked`, opts, async () => {
      const w = await setUp();
      try {
        const app = new App(w);
        const win: Window = {};
        let text = given(w);
        if (known) await app.write(app.waits((text = weaver(baker(text, "P0005"), "tkadlec v Lhotě")), win));
        const before = { last: app.last, holds: win.holds };
        await app.write(app.waits(c.first(text), said(win)));
        assert.deepEqual(c.written(w), c.had);
        // written, the app never heard: the same again, which waits — and what the user took back replaces it
        unanswered(app, win, before);
        const again = app.waits(c.first(text), said(win));
        win.holds = again.intake;
        const r = await app.write(app.waits(text, win));
        assert.equal(stateOf(w, again.intake), "replaced");
        assert.deepEqual(c.written(w), c.now, JSON.stringify(r.changes));
        assert.deepEqual(waits(w).map((x) => x.id), []);
        assert.deepEqual((await app.write(app.waits(text, win))).changes, []);
        assert.equal((await w.run(["check"])).code, 0);
      } finally {
        w.cleanup();
      }
    });

test("the answer to a send lost, what is sent next is not surely that copy: what it wrote stays", opts, async () => {
  // the window that sends next never had it; one on another device; one that has something else in its place
  const others: { what: string; again: (t: string) => string; client?: string }[] = [
    { what: "without it", again: (t) => weaver(t, "kovář") },
    { what: "another device", again: (t) => baker(t), client: "dev-other" },
    { what: "another value", again: (t) => inRecord(t, "P0004", (r) => r.replace("\n1 REFN P0004", "\n1 OCCU hajný\n1 REFN P0004")) },
  ];
  for (const o of others) {
    const w = await setUp();
    try {
      const app = new App(w);
      const win: Window = {};
      const text = given(w);
      const on = (t: string, client = "dev-one") => t.replace(/^(1 _STROM_APP_TREE .*\r?\n)/mu, `$11 _STROM_CLIENT ${client}\n`);
      await app.write(app.waits(on(baker(text))));
      unanswered(app, win, { last: undefined, holds: undefined });
      const again = app.waits(on(o.again(text), o.client));
      win.holds = again.intake;
      const r = await app.write(app.waits(on(text, o.client), win));
      assert.ok(occu(w, "P0004").includes("pekař"), `${o.what}: ${JSON.stringify(r.changes)}`);
    } finally {
      w.cleanup();
    }
  }
});

test("the answer lost, the research changed the value since: never written over in silence", opts, async () => {
  const w = await setUp();
  try {
    const app = new App(w);
    const win: Window = {};
    const text = given(w);
    await app.write(app.waits(baker(text)));
    const e = person(w, "P0004").events.find((x) => x.kind === "OCCU" && !x.retracted)!;
    await w.ok(["event", "edit", e.id, "--value", "pekař a hajný", "--reason", "řekl to vnuk"], PERSON);
    app.last = undefined;
    const again = app.waits(baker(text));
    win.holds = again.intake;
    const r = await app.write(app.waits(text, win));
    assert.ok(occu(w, "P0004").includes("pekař a hajný") || waits(w).length > 0, JSON.stringify([occu(w, "P0004"), r.changes]));
  } finally {
    w.cleanup();
  }
});

test("two windows: the one that never saw the other's occupation takes nothing off; each send as if none had waited before it", opts, async () => {
  const ran = async (busy: boolean) => {
    const w = await setUp();
    try {
      const app = new App(w);
      const [a, b]: [Window, Window] = [{}, {}];
      const both = baker(given(w), "P0005");
      const send = async (text: string, win: Window) => {
        if (busy) app.waits(text, win);
        const r = await app.write(app.waits(text, win));
        return { P4: occu(w, "P0004"), P1: occu(w), asked: waits(w).length, changes: r.changes.map((x: { kind: string; action: string }) => [x.kind, x.action]) };
      };
      // both known to strom; an occupation from the first; the other, without it, with an edit of its own; the first takes its own off
      return [await send(both, a), await send(both, b), await send(baker(both), a), await send(weaver(both, "kovář"), b), await send(both, a)];
    } finally {
      w.cleanup();
    }
  };
  const [busy, free] = [await ran(true), await ran(false)];
  assert.deepEqual([busy[3]!.P4, busy[3]!.P1], [["pekař"], ["kovář"]], "the other window takes nothing off");
  assert.deepEqual(busy[4]!.P1, ["kovář"], "nor does the first the other's edit");
  assert.deepEqual(busy, free);
});

test("more sends replaced than are kept: the last one written stays, the next is counted against it", opts, async () => {
  const w = await setUp();
  try {
    const app = new App(w);
    const win: Window = {};
    const text = given(w);
    await app.write(app.waits(baker(text), win));
    for (let i = 0; i < 40; i++) app.waits(text, win);
    await app.write(app.waits(text, win));
    assert.deepEqual(occu(w, "P0004"), []);
    // (each kept: the newest thirty, and the last written of the tree)
    assert.ok(fs.readdirSync(path.join(w.cwd, SYNC_INBOX, "kept")).length <= 31);
  } finally {
    w.cleanup();
  }
});

test("a send written whose writer ended before it said so (the computer went off): the ones after it stand on it", opts, async () => {
  const w = await setUp();
  try {
    const app = new App(w);
    const win: Window = {};
    const text = given(w);
    const first = app.waits(baker(text), win);
    const record = path.join(w.cwd, SYNC_INBOX, `received-${first.intake}.json`);
    const [was, sent] = [fs.readFileSync(record), fs.readFileSync(first.file)];
    await app.write(first);
    fs.writeFileSync(record, was);
    fs.writeFileSync(first.file, sent);
    app.waits(text, win);
    const r = await app.write(app.waits(text, win));
    assert.deepEqual(occu(w, "P0004"), [], JSON.stringify(r.changes));
  } finally {
    w.cleanup();
  }
});

test("sends an older strom took into the inbox (their records do not say what they stand on): read from their files", opts, async () => {
  const w = await setUp();
  try {
    const app = new App(w);
    const win: Window = {};
    const text = given(w);
    await app.write(app.waits(baker(text), win));
    for (let i = 0; i < 2; i++) {
      const record = path.join(w.cwd, SYNC_INBOX, `received-${app.waits(text, win).intake}.json`);
      const { stands, ...old } = JSON.parse(fs.readFileSync(record, "utf8"));
      assert.ok(stands.since);
      fs.writeFileSync(record, JSON.stringify(old));
    }
    await app.write(app.waits(text, win));
    assert.deepEqual(occu(w, "P0004"), []);
  } finally {
    w.cleanup();
  }
});

test("the file the app itself wrote (test/fixtures/app-deleted), an occupation added in it and taken off: gone, the rest as without the sends that waited", opts, async () => {
  const ran = async (between: number) => {
    const w = await lhotak();
    try {
      await withWords(w);
      const app = new App(w);
      const win: Window = {};
      await app.write(app.waits(given(w).replace(/\n(?=0 TRLR)/u, `\n${manyPeople()}\n`), win));
      const text = fs
        .readFileSync(path.join(import.meta.dirname, "..", "fixtures", "app-deleted", "3.40.0.ged"), "utf8")
        .replace(/\r\n/gu, "\n")
        .replaceAll("@TREE@", open(w).config.id)
        .replaceAll("@HEAD@", head(w))
        .replace("_STROM_APP_TREE treeA\n1 _STROM_SENT s1\n", `_STROM_APP_TREE ${TREE}\n`);
      const miller = text.replace("\n1 REFN P0006\n", "\n1 OCCU mlynář\n1 REFN P0006\n");
      assert.notEqual(miller, text);
      await app.write(app.waits(miller, win));
      assert.deepEqual(occu(w, "P0006"), ["mlynář"]);
      for (let i = 0; i < between; i++) app.waits(text, win);
      const r = await app.write(app.waits(text, win));
      assert.deepEqual(occu(w, "P0006"), [], JSON.stringify(r.changes).slice(0, 2000));
      return { people: people(w), asked: waits(w).length, changes: r.changes.map((x: { kind: string; action: string; person?: string }) => [x.kind, x.action, x.person]) };
    } finally {
      w.cleanup();
    }
  };
  assert.deepEqual(await ran(2), await ran(0));
});

test("through the bridge, started again between the sends: an occupation added and taken off while a send is written is gone", bridged, async () => {
  const w = await setUp();
  Object.assign(w.env, { STROM_TEST_PLAN_MS: "2500", STROM_LIVE_POLL_MS: "100" });
  const headers = { Origin: "https://beta.stromapp.info" };
  const start = async () => ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
  try {
    let url = await start();
    const app = new App(w);
    const win: Window = {};
    const text = given(w);
    const send = async (t: string) => {
      const r = await post(`${url}/sync`, app.marked(t, win), headers);
      assert.ok([200, 202].includes(r.status), r.body);
      const said = JSON.parse(r.body);
      app.took(said.intake, win);
      return { status: r.status, intake: said.intake as string };
    };
    const settled = () =>
      until("the sends settled", async () => {
        const { sends } = JSON.parse((await get(`${url}/status`)).body);
        return sends.length > 0 && sends.every((s: { state: string }) => s.state !== "pending");
      }, { ms: 120_000, every: 200 });
    const first = await send(baker(text));
    // one written, the others come meanwhile
    const busy = post(`${url}/sync`, app.marked(weaver(baker(text), "kovář"), win), headers).catch(() => undefined);
    await until("a send is being written", async () => receivedAll(w.cwd).some((r) => r.state === "pending"), { ms: 60_000 });
    app.took(receivedAll(w.cwd).find((r) => r.state === "pending")!.intake, win);
    const off = weaver(text, "kovář");
    const second = await send(off);
    assert.equal(second.status, 202);
    assert.equal((await send(off)).status, 202);
    await w.ok(["live", "stop"]);
    await busy;
    // (the connections kept open to the one that ended)
    http.globalAgent.destroy();
    url = await start();
    await send(off);
    await settled();
    assert.ok(stateOf(w, second.intake) === "replaced", "never written itself");
    assert.equal(stateOf(w, first.intake), "written");
    assert.deepEqual([occu(w, "P0004"), occu(w)], [[], ["kovář"]], JSON.stringify(receivedAll(w.cwd).map((r) => [r.intake, r.state, r.input])));
  } finally {
    await w.ok(["live", "stop"]);
    w.cleanup();
  }
});
