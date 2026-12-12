// The operations a filter keeps, from a file of their own while each log is as it was (K071: a long research's history,
// a hundred megabytes and more, read whole for a few hundred of its operations by the bridge's tree for the app).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { Tree, type Op } from "../../src/core/tree.ts";

const opts = { skip: !hasGit };
const keep = (o: Op) => o.op === "person.add";

test("kept operations: exactly what the history says, in its order — an unchanged log from the file, a new or grown one read, a damaged file never believed", opts, async () => {
  const w = new World();
  try {
    await w.withTree();
    await w.ok(["research", "new", "Předci Lhotáků", "--new-person", "Jan /Lhoták/", "--sex", "M"]);
    for (const n of ["Josef /Lhoták/", "Marie /Lhotová/", "Анна /Лгота/"]) await w.ok(["person", "add", n]);
    const open = () => Tree.open(w.cwd, w.env);
    const plain = () => open().readOps().filter(keep);
    const file = path.join(w.cwd, ".strom", "cache", "ops-test-1.json");
    assert.ok(plain().length >= 4);
    assert.deepEqual(open().opsKept("test-1", keep), plain());
    assert.ok(fs.existsSync(file), "kept");
    // from the file: a mark only the file has comes back while the log is as it was
    const kept = JSON.parse(fs.readFileSync(file, "utf8"));
    const logs = Object.keys(kept.logs);
    for (const l of logs) for (const o of kept.logs[l].ops) o.summary = `marked ${o.summary}`;
    fs.writeFileSync(file, JSON.stringify(kept));
    assert.ok(open().opsKept("test-1", keep).every((o) => o.summary.startsWith("marked ")), "the logs not read again");
    // one more: its log read (new, or grown), the others from the file
    await w.ok(["person", "add", "Václav /Lhoták/"]);
    const after = open().opsKept("test-1", keep);
    const unmark = (all: Op[]) => all.map((o) => ({ ...o, summary: o.summary.replace(/^marked /u, "") }));
    assert.deepEqual(unmark(after), plain());
    assert.ok(after.at(-1)!.summary.includes("Václav") && !after.at(-1)!.summary.startsWith("marked "), "the new one read");
    // another name: another filter, its own file
    assert.deepEqual(open().opsKept("test-2", (o) => o.op === "research.new"), open().readOps().filter((o) => o.op === "research.new"));
    // damaged, or of another version: the logs read
    fs.writeFileSync(file, "{");
    assert.deepEqual(open().opsKept("test-1", keep), plain());
    fs.writeFileSync(file, JSON.stringify({ v: 99, logs: kept.logs }));
    assert.deepEqual(open().opsKept("test-1", keep), plain());
  } finally {
    w.cleanup();
  }
});
