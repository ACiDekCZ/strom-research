// strom fixes run fact-numbers ended in the middle of its writes (K079): whichever file it was at, what comes next is
// clean — the fix done whole or not begun, no reference on the fact of another, check and verify without an error, and the
// list of what was renumbered there. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import type { Family, Person, Story } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 180_000 };
const SRC = path.resolve(import.meta.dirname, "../../src");
const read = <T>(w: World, dir: string, id: string) => JSON.parse(fs.readFileSync(path.join(w.cwd, "data", dir, `${id}.json`), "utf8")) as T;

/** The birth of Josef and the marriage of his with one number, his story meaning the marriage; another person beside. */
async function research(w: World): Promise<void> {
  await w.withTree("Lhotákovi");
  await w.ok(["source", "add", "Narození 1812", "--kind", "birth", "--transcript", "Josef."]);
  await w.ok(["source", "add", "Sňatek 1835", "--kind", "marriage", "--transcript", "Josef a Anna."]);
  await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M"]);
  await w.ok(["person", "add", "Anna /Lhotáková/", "--sex", "F"]);
  await w.ok(["person", "add", "Karel /Lhoták/", "--sex", "M"]);
  await w.ok(["event", "add", "P1", "BIRT", "--date", "1812", "--cite", "S1"]);
  await w.ok(["event", "add", "P2", "BIRT", "--date", "1815", "--cite", "S1"]);
  await w.ok(["family", "add", "--partner", "P1", "--partner", "P2"]);
  const tree = Tree.open(w.cwd, w.env);
  (tree as unknown as { refuseSecondFact: () => void }).refuseSecondFact = () => {};
  tree.withTreeLock(() => {
    const f = structuredClone(tree.get<Family>("F0001")!);
    f.events.push({ id: "E0001", kind: "MARR", date: "1835", status: "probable", citations: [{ source: "S0002" }] } as never);
    tree.put(f, { op: "event.add", targets: ["F0001", "E0001"], summary: "+E0001 MARR F0001 1835 [probable]" });
    const p = structuredClone(tree.get<Person>("P0001")!);
    p.story = { status: "draft", text: "Oženil se ve Lhotě.", facts: ["E0001"], at: "2026-01-01T00:00:00.000Z", by: "user" } as Story;
    tree.put(p, { op: "story.set", targets: ["P0001"], summary: "P0001 story" });
    tree.commit("an older strom");
  });
}

/** The fix in a process of its own, killed before its `at`-th file is put in place (0: never); the story means the marriage. */
function fix(w: World, at: number): { killed: boolean; file: string } {
  const code = `
    import fs from "node:fs";
    import { syncBuiltinESMExports } from "node:module";
    const { Tree } = await import(${JSON.stringify(path.join(SRC, "core/tree.ts"))});
    const { applyFactNumbers, factNumberFixes } = await import(${JSON.stringify(path.join(SRC, "core/factnumberfix.ts"))});
    const real = fs.renameSync;
    let n = 0;
    fs.renameSync = (a, b) => {
      if (++n === ${at}) { fs.writeSync(1, String(b)); process.kill(process.pid, "SIGKILL"); }
      return real(a, b);
    };
    syncBuiltinESMExports();
    const tree = Tree.open(process.cwd(), process.env);
    tree.withTreeLock(() => {
      const { fixes } = factNumberFixes(tree);
      applyFactNumbers(tree, fixes, "1.46.0", undefined, { "E0001 P0001": 1 });
      tree.commit("fix");
    });`;
  const r = spawnSync(process.execPath, ["--input-type=module", "-e", code], { cwd: w.cwd, env: { ...process.env, ...w.env } as NodeJS.ProcessEnv, encoding: "utf8" });
  assert.ok(r.signal === "SIGKILL" || r.status === 0, r.stderr);
  return { killed: r.signal === "SIGKILL", file: r.stdout.replaceAll("\\", "/") };
}

test("what .strom/cut-write.json holds is written only where a sealed operation says it: never by itself, never over a later change", opts, async () => {
  const w = new World();
  try {
    await research(w);
    const file = path.join(w.cwd, ".strom", "cut-write.json");
    const person = path.join(w.cwd, "data", "persons", "P0003.json");
    const before = fs.readFileSync(person, "utf8");
    const was = createHash("sha256").update(before).digest("hex");
    fs.writeFileSync(file, JSON.stringify({ files: [{ rel: "data/persons/P0003.json", content: before.replace("Karel", "Jiný"), was }, { rel: "../outside.json", content: "{}" }] }));
    await w.ok(["event", "edit", "E2", "--date", "1816", "--reason", "oprava"]);
    assert.equal(fs.readFileSync(person, "utf8"), before, "no operation says it");
    assert.ok(!fs.existsSync(path.join(w.dir, "outside.json")) && !fs.existsSync(path.join(path.dirname(w.cwd), "outside.json")));
    assert.ok(!fs.existsSync(file), "of no use: gone");
    // what an operation did say once, changed since by another: the later word stays
    await w.ok(["person", "edit", "P3", "--sex", "F", "--reason", "oprava"]);
    const now = fs.readFileSync(person, "utf8");
    fs.writeFileSync(file, JSON.stringify({ files: [{ rel: "data/persons/P0003.json", content: before, was: createHash("sha256").update(now).digest("hex") }] }));
    await w.ok(["event", "edit", "E2", "--date", "1817", "--reason", "oprava"]);
    assert.equal(fs.readFileSync(person, "utf8"), now);
    await w.ok(["verify"]);
  } finally {
    w.cleanup();
  }
});

test("K079: the fix ended at any of its files: the next write finds it whole or not begun, never a reference on another's fact", { ...opts, skip: !hasGit || process.platform === "win32" }, async () => {
  const at: string[] = [];
  for (let n = 1; n < 20; n++) {
    const w = new World();
    try {
      await research(w);
      const cut = fix(w, n);
      if (!cut.killed) break;
      const where = `${n}: ${path.basename(cut.file)}`;
      at.push(path.basename(cut.file));
      // another write before the fix is run again
      // told by the check of a write or by strom check itself, whichever comes first
      if (n % 2) assert.equal((await w.run(["verify"])).code, 0, where);
      await w.ok(["event", "add", "P3", "OCCU", "--value", "kovář"]);
      fix(w, 0);
      const story = read<Person>(w, "persons", "P0001").story!.facts;
      const marriage = read<Family>(w, "families", "F0001").events.find((e) => e.kind === "MARR")!.id;
      const trade = read<Person>(w, "persons", "P0003").events.find((e) => e.kind === "OCCU")!.id;
      assert.notEqual(marriage, "E0001", where);
      assert.notEqual(marriage, trade, where);
      assert.deepEqual(story, [marriage], where);
      const list = JSON.parse(fs.readFileSync(path.join(w.cwd, "quality", "fact-numbers.json"), "utf8"));
      assert.deepEqual(list.runs.flatMap((r: any) => r.items.map((i: any) => [i.id, i.to, i.owner])), [["E0001", marriage, "F0001"]], where);
      for (const c of ["check", "verify"]) {
        const r = await w.run([c]);
        assert.equal(r.code, 0, `${where} ${c}: ${r.out}${r.err}`);
      }
    } finally {
      w.cleanup();
    }
  }
  assert.ok(at.includes("F0001.json") && at.includes("P0001.json") && at.includes("fact-numbers.json"), at.join(", "));
});
