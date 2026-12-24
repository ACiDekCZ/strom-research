import assert from "node:assert/strict";
import { test } from "node:test";
import { hasGit } from "../helpers.ts";
import { sequence } from "./sync-delete-matrix.helpers.ts";

// deletions and returns by chance, in the app's own words; the seeds are fixed, each failure is made again by its number
for (const seed of [1, 2, 3, 4])
  test(`things taken off and put back by chance, everything back: as it was (${seed})`, { skip: !hasGit, timeout: 180_000 }, async () => {
    assert.equal(await sequence(seed), undefined);
  });
