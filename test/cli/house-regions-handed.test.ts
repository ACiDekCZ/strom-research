// The list of a region's sources with a task handed to another device (spec 209 U1): it goes with the task of the region
// and with a task of a house there, in the record that holds it — nothing else of that municipality —, and what was
// found at the other end comes back into it. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { hasGit } from "../helpers.ts";
import type { House, Task } from "../../src/core/model.ts";
import { raiseHouseTasks } from "../../src/core/houseauto.ts";
import { regionLists } from "../../src/core/regionsources.ts";
import { cutTask } from "../../src/core/taskcut.ts";
import { Tree } from "../../src/core/tree.ts";
import { AT, world, type Raw } from "./task-cut.helpers.ts";
import { two } from "./task-two.helpers.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const tty = { env: { STROM_TTY: "1" } };
const EMPTY = { numbers: [], timeline: [], holders: [], residents: [], maps: [], passed: [], manual: [], unknown: [], archiveOnly: [], notes: [], links: [] };
const KEY = "pl-kraj-lhotsky";

/** Two municipalities of one region of a country strom knows nothing of; the list is kept with the first. */
function homes(r: Record<string, Raw>, origin: string, subject: string[]): void {
  const at = { at: AT, by: "agent" };
  for (const id of ["L0001", "L0002"]) Object.assign(r[id]!, { jurisdictions: [{ kind: "state", name: "Kraj Lhotský", recordsets: [] }, { kind: "state", name: "Polska", recordsets: [] }] });
  r.A0001 = { place: "L0002", house: "5", ...EMPTY };
  r.A0002 = {
    place: "L0001", house: "", town: true, ...EMPTY, text: "Obec o třiceti domech.", unknown: [{ id: "u1", text: "kdy se číslovalo", origin: "research", ...at }],
    regions: [
      { id: "g1", key: KEY, name: "Kraj Lhotský", country: "PL", names: ["Kraj Lhotský"], ...at, origin: "research", sources: [{ id: "s1", kind: "topography", what: "Popis kraje", origin: "research", ...at, by: "hand" }] },
      { id: "g2", key: "at-jiny", name: "Jiný", country: "AT", ...at, origin: "research", sources: [{ id: "s2", kind: "aerial", what: "Cizí snímky", origin: "research", ...at, by: "hand" }] },
    ],
  };
  Object.assign(r.T0001!, { origin, subject, level: "enrich", what: "Prameny", where: ["katalogy"] });
}

test("with a region's task its list goes, and nothing else of the municipality that holds it; with a house's the list of its region", opts, async () => {
  for (const [origin, subject] of [[`house-region:${KEY}`, ["L0001"]], ["house:A0001", ["A0001"]], ["house:town:L0002", ["L0002"]]] as const) {
    const x = await world((r) => homes(r, origin, [...subject]));
    try {
      const c = cutTask(x.tree, "T0001", { audience: "other", shared: x.shared });
      const h = [...c.records.values()].find((y) => y.id === "A0002") as House | undefined;
      assert.ok(h, origin);
      assert.deepEqual(h.regions!.map((g) => [g.key, g.sources.map((s) => s.what)]), [[KEY, ["Popis kraje"]]], origin);
      assert.deepEqual([h.text, h.unknown], [undefined, []], origin);
    } finally {
      x.w.cleanup();
    }
  }
  const plain = await world((r) => {
    homes(r, "x", ["P0001"]);
    delete r.T0001!.origin;
    Object.assign(r.T0001!, { origin: "user" });
  });
  try {
    assert.ok(![...cutTask(plain.tree, "T0001", { audience: "other", shared: plain.shared }).records.values()].some((y) => y.id === "A0002"));
  } finally {
    plain.w.cleanup();
  }
});

test("found at the other end: into the list at home, what did not go with the task stays", opts, async (t) => {
  const x = await two(t, true, (r) => homes(r, `house-region:${KEY}`, ["L0001", "L0002"]));
  const o = { cwd: x.small };
  const before = x.tree().get<House>("A0002")!;
  await x.there.ok(["session", "start", "T0001"], o);
  await x.there.ok(["house", "sources", "add", "--region", KEY, "--kind", "numbering", "--what", "Číslování po ohních", "--by", "hand"], o);
  await x.there.ok(["house", "sources", "add", "--region", KEY, "--kind", "aerial", "--none", "--what", "katalog snímků"], o);
  assert.equal(regionLists(Tree.open(x.small, x.there.env))[0]!.sources.length, 3);
  await x.there.ok(["session", "close", "--summary", "část", "--next", "dál", "--continue"], o);
  const file = path.join(x.w.dir, "výsledek.zip");
  await x.there.ok(["task", "return", "--left", "zbytek", "--yes", "--out", file], { ...o, ...tty });
  await x.w.ok(["task", "accept", file, "--yes"], tty);
  const now = x.tree().get<House>("A0002")!;
  assert.deepEqual(now.regions!.find((g) => g.key === KEY)!.sources.map((s) => [s.kind, s.what]), [["topography", "Popis kraje"], ["numbering", "Číslování po ohních"], ["aerial", "katalog snímků"]]);
  assert.deepEqual(now.regions!.find((g) => g.key === "at-jiny"), before.regions!.find((g) => g.key === "at-jiny"));
  assert.deepEqual([now.text, now.unknown], [before.text, before.unknown]);
  assert.equal(x.tree().list<House>("house").filter((h) => h.town).length, 1);
});

test("done at the other end, the list is made here (K3.1), a renewal's part too (K4.3): never looked for again for the same", opts, async (t) => {
  const gap = { origin: "research" as const, at: AT, by: "agent" };
  for (const part of [false, true]) {
    const x = await two(t, true, (r) => {
      homes(r, `house-region:${KEY}`, ["L0002"]);
      if (!part) return;
      Object.assign(r.T0001!, { refresh: { gaps: ["e1"] }, why: "Seznam nepokrývá: Lhota, 1650–1700." });
      Object.assign((r.A0002!.regions as Raw[])[0]!, { done: "2026-01-01", gaps: [{ id: "e1", place: "L0002", from: 1650, to: 1700, why: "nic staršího", ...gap }, { id: "e2", from: 1900, ...gap }] });
    });
    const o = { cwd: x.small };
    const lacking = (await x.there.ok(["house", "sources", "--region", KEY, "--json"], o)).json.lacking as string[];
    await x.there.ok(["session", "start", "T0001"], o);
    for (const k of lacking) await x.there.ok(["house", "sources", "add", "--region", KEY, "--kind", k, "--none", "--what", "katalog"], o);
    for (const q of ["pozemkové knihy", "topografie", "číslování"]) await x.there.ok(["search", "add", q, "--method", "web", "--result", "negative"], o);
    await x.there.ok(["session", "close", "--done", "nic staršího není", "--next", "—"], o);
    const file = path.join(x.w.dir, "výsledek.zip");
    await x.there.ok(["task", "return", "--yes", "--out", file], { ...o, ...tty });
    await x.w.ok(["task", "accept", file, "--yes"], tty);
    assert.equal(x.tree().get<Task>("T0001")!.state, "done");
    for (let i = 0; i < 2; i++) raiseHouseTasks(x.tree());
    const home = regionLists(x.tree()).find((l) => l.key === KEY)!;
    assert.ok(home.done! > "2026-01-02", home.done);
    if (part) assert.deepEqual(home.gaps!.map((g) => [g.id, !!g.seen]), [["e1", true], ["e2", false]]);
    assert.equal(x.tree().list<Task>("task").filter((y) => y.origin === `house-region:${KEY}` && y.state !== "done" && !y.refresh).length, 0, "no whole list again");
  }
});
