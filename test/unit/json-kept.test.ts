// What the bridge's threads read is read again only where it changed (core/json.ts keepReads, K071): each build of the
// tree for the app read the whole research's records from the disk again (~18 thousand files, seconds after each
// commit on a large research). A file kept is known by its inode, times and size; one changed (written in place or
// renamed over) is read again; one changed a moment ago is never kept (its clock's tick may hide a change); what is
// given is parsed anew each time (no object shared between reads).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { keepReads, readJson, readsCount } from "../../src/core/json.ts";
import { fixedClock } from "../fixed-clock.ts";

test("keepReads: an unchanged file not read again, a changed one read again, a fresh one never kept", () => {
  // the age of a file is told by the clock: a fixed one (ZAKLAD §10)
  const clock = fixedClock();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-kept Lhoták "));
  try {
    keepReads();
    const past = new Date(Date.now() - 60_000);
    const file = path.join(dir, "P0001 Lhoták 東京.json");
    fs.writeFileSync(file, JSON.stringify({ id: "P0001", name: "Václav /Lhoták/" }));
    fs.utimesSync(file, past, past);

    const before = { ...readsCount };
    const first = readJson<{ name: string }>(file);
    assert.equal(readsCount.read - before.read, 1);
    first.name = "changed by its reader";
    for (let i = 0; i < 5; i++) assert.equal(readJson<{ name: string }>(file).name, "Václav /Lhoták/", "parsed anew: the reader's change is not kept");
    assert.equal(readsCount.read - before.read, 1, "unchanged: read once");
    assert.equal(readsCount.kept - before.kept, 5);

    // written in place (the same size, its times put back as they were: the inode's change time still tells)
    fs.writeFileSync(file, JSON.stringify({ id: "P0001", name: "Václav /Lhotál/" }));
    fs.utimesSync(file, past, past);
    assert.equal(readJson<{ name: string }>(file).name, "Václav /Lhotál/");
    assert.equal(readsCount.read - before.read, 2, "changed: read again");

    // renamed over (as strom writes a record)
    const part = `${file}.part`;
    fs.writeFileSync(part, JSON.stringify({ id: "P0001", name: "Marie /Lhotáková/" }));
    fs.utimesSync(part, past, past);
    fs.renameSync(part, file);
    assert.equal(readJson<{ name: string }>(file).name, "Marie /Lhotáková/");
    assert.equal(readsCount.read - before.read, 3);

    // written a moment ago: read each time until it is older
    const fresh = path.join(dir, "fresh.json");
    fs.writeFileSync(fresh, JSON.stringify({ name: "Lhota" }));
    const now = new Date();
    fs.utimesSync(fresh, now, now);
    readJson(fresh);
    readJson(fresh);
    assert.equal(readsCount.read - before.read, 5, "fresh: never kept");

    // gone: as without keeping (an error)
    fs.rmSync(file);
    assert.throws(() => readJson(file));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
    clock.stop();
  }
});
