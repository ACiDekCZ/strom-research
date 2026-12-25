// The person's "verify" of a person verifies what is not verified yet (spec 066 P6, K7.1, K7.2, K7.5; ticket K062):
// the name of their identity asked for with them whenever it is neither confirmed nor proven — a verification by an
// older strom notwithstanding (a name kept for a birth surname is offered again) —, read with the entry of their birth
// or baptism, which the agent cites it to first where it does not yet; a birth surname in that entry agrees (the
// brief and the method say so); what is proven, or seen already (verified against the same originals, the value the
// same since), is said in left and queued only with --again; all left: no task, nothing written.
// Made-up people (Lhoták, Lhota), a name typed in NFD as on a Mac.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import type { Person, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit };
const AGENT = { CLAUDECODE: "1" };

const open = (w: World) => Tree.open(w.cwd, w.env);
const nameOf = (w: World, id: string) => open(w).get<Person>(id)!.names[0]!;
const verifyTasks = (w: World) => open(w).list<Task>("task").filter((t) => t.origin?.startsWith("verify:"));
const commits = (w: World) => Number(execFileSync("git", ["rev-list", "--count", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).trim());

const GED = [
  "0 HEAD",
  "1 SOUR MyHeritage",
  "2 VERS 8.0",
  "1 CHAR UTF-8",
  "0 @I1@ INDI",
  "1 NAME Jan /Lhoták/",
  "1 SEX M",
  "1 BIRT",
  "2 DATE 1841",
  "2 PLAC Lhota",
  "0 @I2@ INDI",
  "1 NAME Anna /Lhotáková/",
  "1 SEX F",
  "1 BIRT",
  "2 DATE 1845",
  "2 PLAC Horní Lhota",
  "0 @F1@ FAM",
  "1 HUSB @I1@",
  "1 WIFE @I2@",
  "0 TRLR",
  "",
].join("\n");

interface Dry {
  task: string | null;
  facts: { fact: string; kind: string; how: string; with?: string; record?: { source: string } }[];
  left: { fact: string; kind: string; why: string; seen?: { at: string; result: string; reason?: string } }[];
  estimate: { sessions: number };
}

/**
 * Jan (P0001) and Anna Lhoták (P0002, by her marriage) from the family tree of another program; the registers of Lhota
 * (B0001): Anna's baptism (S… original, primary) her birth proven on, her name citing it too; Jan's baptism his birth
 * cites (not proven), his name citing none of it.
 */
async function lhotakovi() {
  const w = new World();
  const original = async (title: string) => (await w.ok(["source", "add", title, "--kind", "baptism", "--recordset", "B0001", "--locator", "fol. 2", "--information", "primary", "--json"])).json.source.id as string;
  const birthOf = (id: string) => open(w).get<Person>(id)!.events.find((e) => e.kind === "BIRT")!.id;
  const { f } = await w.ready("lhotakovi", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    const file = path.join(w.dir, "lhotakovi.ged");
    fs.writeFileSync(file, GED);
    await w.ok(["intake", file], { env: AGENT });
    await w.ok(["repo", "add", "Archiv Lhota", "--automation", "manual"]);
    await w.ok(["recordset", "add", "Lhota 1, N 1800-1900", "--repo", "R0001", "--kinds", "baptism", "--places", "Lhota", "--years", "1800-1900", "--access", "online-free"]);
    const anna = await original("Křest Anny Lhotákové 1845");
    const jan = await original("Křest Jana Lhotáka 1841");
    const f = { annaBirth: birthOf("P0002"), janBirth: birthOf("P0001"), anna, jan };
    await w.ok(["cite", f.annaBirth, anna, "--locator", "fol. 2", "--status", "proven"], { env: AGENT });
    await w.ok(["cite", "P0002", anna, "--locator", "fol. 2", "--quote", "Anna filia Josephi Lhota".normalize("NFD")], { env: AGENT });
    await w.ok(["cite", f.janBirth, jan, "--locator", "fol. 2"], { env: AGENT });
    return { f };
  });
  return { w, f };
}

const dry = async (w: World, ...args: string[]) => (await w.ok(["verify", "facts", ...args, "--dry-run", "--json"])).json as Dry;

test("K062: a person's verify takes the name kept by an older strom again, leaves the proven birth; the agent's kept seen the next time — no task, nothing written; --again and a changed name read it again", opts, async () => {
  const { w, f } = await lhotakovi();
  try {
    // the name kept once by a strom before (a birth surname taken for another name): no mark of its value
    const tree = open(w);
    tree.withTreeLock(() => {
      const p = structuredClone(tree.get<Person>("P0002")!);
      p.names[0]!.verified = { at: "2026-11-20T10:00:00.000Z", by: "agent", result: "kept", reason: "v zápisu jiné příjmení", cites: [f.anna] };
      tree.put(p, { op: "person.update", targets: ["P0002"], summary: "P0002: as an older strom wrote it" });
      tree.commit("As an older strom wrote it");
    });

    const first = await dry(w, "P0002");
    assert.deepEqual(
      first.facts.map((x) => [x.fact, x.how, x.record?.source]),
      [["P0002.N", "read", f.anna]],
      "the name offered again: a verification of an older strom is never seen",
    );
    assert.deepEqual(first.left.map((x) => [x.fact, x.why]), [[f.annaBirth, "proven"]], "the proven birth said, not read again");
    assert.equal(first.estimate.sessions, 1);

    const asked = (await w.ok(["verify", "facts", "P0002", "--json"])).json as Dry;
    const task = open(w).get<Task>(asked.task!)!;
    assert.deepEqual(task.where, ["P0002.N"], "only the name");
    const brief = (await w.ok(["brief", task.id], { env: AGENT })).out;
    assert.match(brief, /A birth surname in the entry of a birth or baptism/u, brief);
    assert.match(brief, /a birth surname alone is never a reason for --kept/u);
    assert.match(brief, /strom name add P0002 "… \/…\/" --kind birth/u);

    // the agent keeps it once more (now with the mark of the name)
    const s = (await w.ok(["session", "start", task.id, "--json"], { env: { STROM_MODEL: "claude-opus-x" } })).json.session.id as string;
    const inSession = { STROM_SESSION: s, STROM_MODEL: "claude-opus-x" };
    await w.ok(["verify", "done", "P0002.N", "--kept", "--reason", "zápis nečitelný"], { env: inSession });
    await w.ok(["session", "close", "--summary", "jméno", "--next", "nic", "--continue"], { env: inSession });
    assert.equal(open(w).get<Task>(task.id)!.state, "done");
    const verified = nameOf(w, "P0002").verified!;
    assert.match(verified.mark ?? "", /^[0-9a-f]{16}$/u);

    // asked for again, nothing new: seen — no task, no session, nothing written
    const second = await dry(w, "P0002");
    assert.deepEqual(second.facts, []);
    assert.deepEqual(
      second.left.map((x) => [x.fact, x.why, x.seen?.result, x.seen?.reason, x.seen?.at]),
      [
        ["P0002.N", "seen", "kept", "zápis nečitelný", verified.at.slice(0, 10)],
        [f.annaBirth, "proven", undefined, undefined, undefined],
      ],
    );
    assert.equal(second.estimate.sessions, 0);
    const tasks = verifyTasks(w).length;
    const at = commits(w);
    const none = await w.ok(["verify", "facts", "P0002", "--json"]);
    assert.equal(none.json.task, null);
    assert.equal(verifyTasks(w).length, tasks, "no task");
    assert.equal(commits(w), at, "nothing written");
    const text = (await w.ok(["verify", "facts", "P0002", "--dry-run"])).out;
    assert.match(text, /P0002\.N NAME · ověřeno \d{4}-\d{2}-\d{2}: zůstává, jak bylo — zápis nečitelný/u, text);
    assert.match(text, /strom verify facts P0002 --again/u);

    // the person's explicit "read again": both
    assert.deepEqual((await dry(w, "P0002", "--again")).facts.map((x) => x.fact), ["P0002.N", f.annaBirth]);
    assert.deepEqual((await dry(w, "P0002", "--again")).left, []);
    // one fact named: read as asked
    assert.deepEqual((await dry(w, "--fact", f.annaBirth)).facts.map((x) => x.fact), [f.annaBirth]);

    // the name changed since: not seen, read again
    await w.ok(["person", "edit", "P0002", "--name", "Anna Marie /Lhotáková/", "--reason", "druhé jméno"], { env: AGENT });
    assert.deepEqual((await dry(w, "P0002")).facts.map((x) => x.fact), ["P0002.N"]);
  } finally {
    w.cleanup();
  }
});

test("K062: a name citing no original of the birth is read with the baptism asked for, the brief says to cite it first; a new original makes a kept birth unseen", opts, async () => {
  const { w, f } = await lhotakovi();
  try {
    const first = await dry(w, "P0001");
    assert.deepEqual(
      first.facts.map((x) => [x.fact, x.how, x.with, x.record?.source]),
      [
        ["P0001.N", "read", f.janBirth, f.jan],
        [f.janBirth, "read", "P0001.N", f.jan],
      ],
    );
    const asked = (await w.ok(["verify", "facts", "P0001", "--json"])).json as Dry;
    const task = open(w).get<Task>(asked.task!)!;
    assert.deepEqual(task.where, ["P0001.N", f.janBirth], "one task, one entry");
    const brief = (await w.ok(["brief", task.id], { env: AGENT })).out;
    assert.match(brief, new RegExp(`cites no original of the birth or baptism: read the name in its entry, cite it first — strom cite P0001 ${f.jan}`, "u"), brief);

    // the birth kept: seen; a second original cited since: read again
    const s = (await w.ok(["session", "start", task.id, "--json"], { env: { STROM_MODEL: "claude-opus-x" } })).json.session.id as string;
    const inSession = { STROM_SESSION: s, STROM_MODEL: "claude-opus-x" };
    await w.ok(["verify", "done", f.janBirth, "--kept", "--reason", "datum nečitelné"], { env: inSession });
    await w.ok(["cite", "P0001", f.jan, "--locator", "fol. 2", "--quote", "Joannes"], { env: inSession });
    await w.ok(["verify", "done", "P0001.N", "--proven", "--image", "B0001:2"], { env: inSession });
    await w.ok(["session", "close", "--summary", "křest", "--next", "nic", "--continue"], { env: inSession });
    const seen = await dry(w, "P0001");
    assert.deepEqual(seen.facts, []);
    assert.deepEqual(seen.left.map((x) => [x.fact, x.why, x.seen?.result]), [["P0001.N", "proven", "proven"], [f.janBirth, "seen", "kept"]]);
    const more = (await w.ok(["source", "add", "Matrika Lhota, opis", "--kind", "baptism", "--recordset", "B0001", "--locator", "fol. 9", "--information", "primary", "--json"])).json.source.id as string;
    await w.ok(["cite", f.janBirth, more, "--locator", "fol. 9"], { env: AGENT });
    assert.deepEqual((await dry(w, "P0001")).facts.map((x) => x.fact), [f.janBirth], "a new original: read again");
  } finally {
    w.cleanup();
  }
});
