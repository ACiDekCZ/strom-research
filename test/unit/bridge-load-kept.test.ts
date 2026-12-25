// What the bridge keeps between two /status and two trees for the app (1225, a long research written to by agents all
// day): the finds of each line, the folders looked through for iCloud's placeholders, the logs of closed days, the
// houses, the books of a place. Each kept only while what it was read from is as it was: a file put in, taken away,
// put in place of another or changed is seen — an old answer is worse than a slow one. And the person's write before
// a /status, a /status of a state nobody asks for any more never made.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { Tree, opsLooked, type Op } from "../../src/core/tree.ts";
import { foundByLine, foundCount } from "../../src/core/found.ts";
import { foldersRead, notDownloaded } from "../../src/core/integrity.ts";
import { CLOSED_DAY_MS, closedDay, opsLogs } from "../../src/core/opslog.ts";
import { recordsetsCovering } from "../../src/core/frontier.ts";
import { houseIndex } from "../../src/core/houses.ts";
import { FOLDER_TRUST_MS, folderStamp, keepReads, readsCount } from "../../src/core/json.ts";
import { StatusKeeper, type StatusMade } from "../../src/core/livestatus.ts";
import type { Person, Place, RecordSet, Session } from "../../src/core/model.ts";
import { fixedClock } from "../fixed-clock.ts";

const opts = { skip: !hasGit };
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "strom-kept Lhoták "));
/** A folder last changed long ago (one changed a moment ago is never kept). */
const old = (dir: string, s = 1_700_000_000) => fs.utimesSync(dir, s, s);
const row = (o: Partial<Op>) => JSON.stringify({ by: "N0001", summary: "", ...o }) + "\n";
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

test("a closed day: another stamp once a log is put in, taken away or put in place of one, and after a while whatever happened; none for the last days", () => {
  const clock = fixedClock();
  const dir = tmp();
  try {
    const now = Date.now();
    const dayOf = (ms: number) => new Date(ms).toISOString();
    const folder = (ms: number) => path.join(dir, "ops", dayOf(ms).slice(0, 7), dayOf(ms).slice(8, 10));
    const closed = folder(now - 5 * 86_400_000);
    for (const d of [closed, folder(now), folder(now - 86_400_000)]) {
      fs.mkdirSync(d, { recursive: true });
      fs.writeFileSync(path.join(d, "N0001.080000000-aaaaaa.jsonl"), "{}\n");
      old(d);
    }
    const first = closedDay(closed, now);
    assert.ok(first);
    assert.equal(closedDay(closed, now), first);
    assert.equal(closedDay(folder(now), now), undefined, "today's logs grow");
    assert.equal(closedDay(folder(now - 86_400_000), now), undefined, "yesterday's may");
    assert.equal(closedDay(path.join(dir, "ops"), now), undefined, "no day's folder");
    assert.notEqual(closedDay(closed, now + CLOSED_DAY_MS), first, "looked at again after a while");

    const before = opsLogs(dir);
    assert.equal(before.length, 3);
    // one more, earlier in its day (a git pull): listed, in its place
    fs.writeFileSync(path.join(closed, "N0002.070000000-bbbbbb.jsonl"), "{}\n");
    old(closed, 1_700_000_100);
    assert.notEqual(closedDay(closed, now), first);
    assert.deepEqual(opsLogs(dir).map((f) => path.basename(f)).slice(0, 2), ["N0002.070000000-bbbbbb.jsonl", "N0001.080000000-aaaaaa.jsonl"]);
    // taken away
    fs.rmSync(path.join(closed, "N0002.070000000-bbbbbb.jsonl"));
    old(closed, 1_700_000_200);
    assert.deepEqual(opsLogs(dir), before);
  } finally {
    clock.stop();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("operations kept of closed days: not looked at one by one again, a log put in place of one read", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    const day = path.join(w.cwd, "data", "ops", "2024-03", "05");
    fs.mkdirSync(day, { recursive: true });
    const log = (n: number) => path.join(day, `N000${n}.08000000${n}-aaaaa${n}.jsonl`);
    for (const n of [1, 2, 3]) fs.writeFileSync(log(n), row({ op: "source.add", targets: [`S000${n}`], at: `2024-03-05T08:00:00.00${n}Z` }));
    old(day);
    const kept = () => {
      const from = opsLooked.count;
      const ids = Tree.open(w.cwd, w.env).opsKept("test-days", (o) => o.op === "source.add").flatMap((o) => o.targets);
      return { ids, looked: opsLooked.count - from };
    };
    const first = kept();
    assert.deepEqual(first.ids, ["S0001", "S0002", "S0003"]);
    kept();
    const again = kept();
    assert.deepEqual(again.ids, first.ids);
    assert.equal(first.looked - again.looked, 3, "the closed day's three not looked at");
    // put in place of one (as git and strom write): seen at once
    fs.writeFileSync(`${log(2)}.tmp`, row({ op: "source.add", targets: ["S0022"], at: "2024-03-05T08:00:00.002Z" }) + row({ op: "source.add", targets: ["S0023"], at: "2024-03-05T08:00:00.003Z" }));
    fs.renameSync(`${log(2)}.tmp`, log(2));
    assert.deepEqual(kept().ids, ["S0001", "S0022", "S0023", "S0003"]);
  } finally {
    w.cleanup();
  }
});

test("each line's finds: a log read once, one that grew or came read again, the same finds as read anew", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    const now = Date.now();
    const at = new Date(now - 3_600_000).toISOString();
    const people = ["P0001", "P0002", "P0003"].map((id) => ({ id, type: "person" }) as Person);
    const session = { id: "N0001", type: "session", started: at, ended: at } as Session;
    const tree = { root: w.cwd, list: () => [session], get: (id: string) => people.find((p) => p.id === id) } as unknown as Tree;
    const day = path.join(w.cwd, "data", "ops", at.slice(0, 7), at.slice(8, 10));
    fs.mkdirSync(day, { recursive: true });
    const log = path.join(day, "N0001.080000000-aaaaaa.jsonl");
    fs.writeFileSync(log, row({ op: "person.add", targets: ["P0001"] }));
    const found = () => foundByLine(tree, () => "G0001", now).get("G0001")?.people;
    const from = foundCount.read;
    assert.deepEqual(found(), ["P0001"]);
    assert.deepEqual(found(), ["P0001"]);
    assert.equal(foundCount.read - from, 1, "read once");
    fs.appendFileSync(log, row({ op: "person.add", targets: ["P0002"] }));
    assert.deepEqual(found(), ["P0001", "P0002"], "it grew");
    fs.writeFileSync(path.join(day, "N0001.090000000-bbbbbb.jsonl"), row({ op: "person.add", targets: ["P0003"] }));
    assert.deepEqual(found(), ["P0001", "P0002", "P0003"], "one more");
    assert.equal(foundCount.read - from, 3);
    fs.rmSync(log);
    assert.deepEqual(found(), ["P0003"], "taken away");
  } finally {
    clock.stop();
    w.cleanup();
  }
});

test("files iCloud took away: a folder not read again while it is as it was, a placeholder put in or gone seen", () => {
  const root = tmp();
  try {
    const persons = path.join(root, "data", "persons");
    fs.mkdirSync(persons, { recursive: true });
    fs.writeFileSync(path.join(persons, "P0001.json"), "{}");
    for (const d of [persons, path.dirname(persons), root]) old(d);
    assert.deepEqual(notDownloaded(root), []);
    const from = foldersRead.count;
    assert.deepEqual(notDownloaded(root), []);
    assert.equal(foldersRead.count, from, "no folder read again");
    fs.renameSync(path.join(persons, "P0001.json"), path.join(persons, ".P0001.json.icloud"));
    const gone = notDownloaded(root);
    assert.equal(gone.length, 1);
    assert.match(gone[0]!, /persons\/P0001\.json$/u);
    old(persons, 1_700_000_100);
    assert.equal(notDownloaded(root).length, 1);
    fs.renameSync(path.join(persons, ".P0001.json.icloud"), path.join(persons, "P0001.json"));
    assert.deepEqual(notDownloaded(root), [], "back again");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("houses and the books of a place: worked out again once a record changes, any script and accent", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M", "--born", "1850", "--born-place", "Lhota"]);
    const tree = Tree.open(w.cwd, w.env);
    const index = houseIndex(tree);
    assert.equal(houseIndex(tree), index, "one version of the tree: once");
    const put = (r: object) => tree.put({ created: "2026-01-01T00:00:00.000Z", updated: "2026-01-01T00:00:00.000Z", ...r } as never, { op: "test", targets: [], summary: "a test" });
    const books = (place: string, year?: number) => recordsetsCovering(tree, place, year, ["baptism"]).map((b) => b.id);
    assert.deepEqual(books("Lhota čp. 13", 1850), []);
    const book = (id: string, places: string[], years: string) => put({ id, type: "recordset", title: id, access: "online-free", calibration: [], notes: [], kinds: ["baptism"], places, years } as unknown as RecordSet);
    book("B0002", ["Lhota"], "1840-1860");
    book("B0001", ["Farní Újezd".normalize("NFD"), "Лгота"], "1800-1900");
    assert.notEqual(houseIndex(tree), index, "a write: worked out again");
    assert.deepEqual(books("Lhota čp. 13", 1850), ["B0002"]);
    assert.deepEqual(books("LHOTA, okres Lhotákov", 1850), ["B0002"]);
    assert.deepEqual(books("Lhotákov", 1850), [], "a longer name is another place");
    assert.deepEqual(books("Лгота", 1850), ["B0001"]);
    // the parish it belonged to then: its book too
    put({ id: "L0001", type: "place", names: [{ name: "Lhota" }], jurisdictions: [{ kind: "parish", name: "Farní Újezd", to: 1870, recordsets: [] }], notes: [] } as unknown as Place);
    assert.deepEqual(books("Lhota čp. 13", 1850), tree.list<RecordSet>("recordset").map((b) => b.id), "in the order of the books");
    assert.deepEqual(books("Lhota čp. 13", 1880), [], "no parish of it then, its own book over");
  } finally {
    w.cleanup();
  }
});

test("records of a folder that did not change: not looked at one by one; put in place of one, new, gone seen at once, one written where it lies after a while", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  const real = Date.now;
  try {
    await w.withTree("Lhotákovi");
    for (const n of ["Jan /Lhoták/", "Marie /Lhotová/", "Анна /Лгота/"]) await w.ok(["person", "add", n]);
    const dir = path.join(w.cwd, "data", "persons");
    const file = (id: string) => path.join(dir, `${id}.json`);
    const settle = (s: number) => {
      for (const f of fs.readdirSync(dir)) old(path.join(dir, f), 1_700_000_000);
      old(dir, s);
    };
    settle(1_700_000_000);
    keepReads(undefined, { byFolder: true });
    const names = () => {
      const from = readsCount.unlooked;
      const all = Tree.open(w.cwd, w.env).list<Person>("person").map((p) => JSON.stringify(p.names));
      return { all, unlooked: readsCount.unlooked - from };
    };
    const renamed = (id: string, from: string, to: string) => fs.readFileSync(file(id), "utf8").replaceAll(from, to);
    assert.equal(names().unlooked, 0, "read");
    const again = names();
    assert.equal(again.unlooked, 3, "none looked at");
    assert.match(again.all[2]!, /Лгота/u);
    // put in place of the one before, as strom, git and iCloud do: at once
    fs.writeFileSync(path.join(dir, ".P0001.tmp"), renamed("P0001", "Jan", "Jiří"));
    fs.renameSync(path.join(dir, ".P0001.tmp"), file("P0001"));
    assert.equal(folderStamp(dir), undefined, "changed a moment ago: each looked at");
    assert.match(names().all[0]!, /Jiří/u);
    old(file("P0001"), 1_700_000_050);
    old(dir, 1_700_000_100);
    assert.match(names().all[0]!, /Jiří/u);
    assert.equal(names().unlooked, 3);
    // one record alone: the same way
    const from = readsCount.unlooked;
    assert.match(JSON.stringify(Tree.open(w.cwd, w.env).get<Person>("P0001")!.names), /Jiří/u);
    assert.equal(readsCount.unlooked - from, 1);
    // gone
    fs.renameSync(file("P0002"), path.join(w.cwd, "away.json"));
    old(dir, 1_700_000_200);
    assert.equal(names().all.length, 2);
    assert.equal(Tree.open(w.cwd, w.env).get("P0002"), undefined);
    fs.renameSync(path.join(w.cwd, "away.json"), file("P0002"));
    old(dir, 1_700_000_300);
    assert.equal(names().all.length, 3);
    // written where it lies, by something else than strom (the folder says nothing of it): seen by its own stat, in time
    names();
    fs.writeFileSync(file("P0001"), renamed("P0001", "Jiří", "Josef"));
    const now = Date.now();
    Date.now = () => now + FOLDER_TRUST_MS;
    assert.match(names().all[0]!, /Josef/u);
  } finally {
    Date.now = real;
    keepReads();
    clock.stop();
    w.cleanup();
  }
});

/** A keeper whose thread is a list of what it was sent: each answered by the test. */
function keeperOf(o: { holds?: () => boolean; env?: Record<string, string> }) {
  const sent: { id: number; key?: string }[] = [];
  const keeper = new StatusKeeper({
    root: "/none",
    env: { STROM_LIVE_STATUS_WAIT_MS: "50", ...o.env },
    atWork: () => "[]",
    stateNow: () => "s",
    head: async () => "c",
    inline: () => assert.fail("never here"),
    note: () => undefined,
    ...(o.holds ? { holds: o.holds } : {}),
  });
  const inside = keeper as unknown as { thread: () => unknown; onThread: (v: string | undefined, key: string) => Promise<StatusMade>; done: (d: unknown) => void };
  inside.thread = () => ({ postMessage: (m: { id: number; key?: string }) => sent.push(m), terminate: async () => 0 });
  const answer = (i: number) => inside.done({ id: sent[i]!.id, ok: true, made: { key: sent[i]!.key } });
  return { keeper, sent, ask: (key: string, v = "3.42.0") => inside.onThread(v, key), answer };
}

test("a /status not begun yet is made once, for the newest state; another version of the app its own", async () => {
  const { keeper, sent, ask, answer } = keeperOf({});
  try {
    const first = ask("c1");
    const second = ask("c2");
    const third = ask("c3");
    const other = ask("c3", "3.41.0");
    assert.deepEqual(sent.map((m) => m.key), ["c1"], "one at a time");
    answer(0);
    assert.equal((await first).key, "c1");
    assert.deepEqual(sent.map((m) => m.key), ["c1", "c3"], "c2 never made");
    answer(1);
    assert.equal((await second).key, "c3");
    assert.equal((await third).key, "c3");
    answer(2);
    assert.equal((await other).key, "c3");
    assert.equal(sent.length, 3);
  } finally {
    keeper.end();
  }
});

test("the person's write first: no /status begun while it is written, begun once it is in — or after a while all the same", async () => {
  let writing = true;
  const a = keeperOf({ holds: () => writing, env: { STROM_LIVE_STATUS_HOLD_MS: "600000" } });
  const b = keeperOf({ holds: () => true, env: { STROM_LIVE_STATUS_HOLD_MS: "1" } });
  // the look again never holds a process: held here while the test waits for it
  const until = async (ok: () => boolean) => {
    for (let i = 0; i < 3000 && !ok(); i++) await wait(10);
  };
  try {
    const made = a.ask("c1");
    await wait(250);
    assert.equal(a.sent.length, 0, "held");
    writing = false;
    await until(() => a.sent.length > 0);
    a.answer(0);
    assert.equal((await made).key, "c1");
    const late = b.ask("c1");
    await until(() => b.sent.length > 0);
    b.answer(0);
    assert.equal((await late).key, "c1", "a write that takes long never holds it for good");
  } finally {
    a.keeper.end();
    b.keeper.end();
  }
});
