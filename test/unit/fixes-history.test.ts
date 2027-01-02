// What strom's fixes read of a long research, less of it with the same result: a person's own writes of sources from a
// file of their own (as the whole history says), a value that says nothing told without folding a long text.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { bulkWrites, personSourceWrites } from "../../src/core/readers.ts";
import { saysNothing, saysNothingFolded } from "../../src/core/reader.ts";

test("a person's own writes of sources: from their own file the same as from the whole history", { skip: !hasGit }, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    const root = w.cwd;
    // logs of older days: one of a person, one of many writes at once (a batch), an import, an agent's
    const line = (sig: string, by: string, kind: string, at: string, target: string) => JSON.stringify({ op: kind, by, at, targets: [target], summary: `${target} zápis`, sig, prev: "" });
    const log = (name: string, lines: string[]) => {
      const file = path.join(root, "data", "ops", "2020-01", name);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, lines.join("\n") + "\n");
    };
    log("02/user.jsonl", [line("a1", "user", "source.add", "2020-01-02T10:00:00Z", "S0001"), line("a2", "user", "source.edit", "2020-01-02T10:05:00Z", "S0002"), line("a3", "user", "person.add", "2020-01-02T10:06:00Z", "P0001")]);
    log("03/user.jsonl", [1, 2, 3, 4, 5, 6].map((n) => line(`b${n}`, "user", n % 2 ? "source.add" : "person.edit", `2020-01-03T10:00:0${n}Z`, `S001${n}`)));
    log("04/user.jsonl", [line("c1", "user", "gedcom.import", "2020-01-04T10:00:00Z", "I0001"), line("c2", "user", "source.add", "2020-01-04T10:00:01Z", "S0021"), line("c3", "user", "source.add", "2020-01-04T11:00:01Z", "S0022")]);
    log("05/agent.jsonl", [line("d1", "claude", "source.add", "2020-01-05T10:00:00Z", "S0031")]);
    const whole = () => {
      const tree = Tree.open(root, w.env);
      const bulk = bulkWrites(tree);
      return tree.readOps().filter((o) => o.by === "user" && (o.op === "source.add" || o.op === "source.edit") && !bulk.has(o.sig)).map((o) => o.sig);
    };
    const own = () => personSourceWrites(Tree.open(root, w.env)).map((o) => o.sig);
    assert.deepEqual(whole().filter((s) => /^[a-d]\d$/u.test(s)), ["a1", "a2", "c3"]);
    assert.deepEqual(own(), whole());
    const kept = path.join(root, ".strom", "cache", "ops-person-source-writes-1.json");
    assert.ok(fs.existsSync(kept));
    // again from the file, and a log that grew: four more right after the first make it a run of many
    assert.deepEqual(own(), whole());
    log("02/user.jsonl", ["a1", "a4", "a5", "a6", "a7"].map((s, n) => line(s, "user", "source.add", `2020-01-02T10:00:0${n}Z`, "S0001")));
    assert.deepEqual(whole().filter((s) => /^[a-d]\d$/u.test(s)), ["c3"]);
    assert.deepEqual(own(), whole());
  } finally {
    w.cleanup();
  }
});

test("a value that says nothing: a long text told without folding it, the same answer", () => {
  const words = ["nic", "Žádné", "none", "—", "нет", "Lhoták", "všechno", "je", "čitelné", "alles", "ist", "gut", "lesbar", "N°", "1ª", "ß", "\u0301", "≠", "a\u0301b", "ˇ", "...", "19/7", "日本", "हिन्दी", "**", "İ"];
  // (a fixed walk through the combinations, no chance)
  let n = 7;
  const next = () => (n = (n * 48271) % 2147483647);
  for (let i = 0; i < 20000; i++) {
    const v = Array.from({ length: 1 + (next() % 8) }, () => words[next() % words.length]!).join([" ", "", ", ", " — ", "\n"][next() % 5]!);
    for (const s of [v, v.normalize("NFD"), v.normalize("NFC")]) assert.equal(saysNothing(s), saysNothingFolded(s), JSON.stringify(s));
  }
  assert.equal(saysNothing("Alles ist gut lesbar."), true);
  assert.equal(saysNothing("nic — vše čitelné"), true);
  assert.equal(saysNothing("nic, jen na okraji poznámka o Lhotákovi"), false);
});
