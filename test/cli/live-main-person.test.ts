// The main person of the tree in the bridge's /status (`mainPerson`, feature status.mainPerson): the first person of the
// file for the Strom app, said without loading it — also when it changes with no new head (the user's setting), and in an
// archive. Nobody in the tree: no field. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { World, hasGit, until } from "../helpers.ts";

const opts = { skip: !hasGit, timeout: 180_000 };
const PERSON = { tty: true };

test("/status says the main person of the tree: the file's first, a new one with no new head, none of an empty tree", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    const { url } = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const status = async () => (await (await fetch(`${url}/status`)).json()) as { features: string[]; mainPerson?: string; head: string };
    const first = async () => /^0 @(P\d+)@ INDI/mu.exec(await (await fetch(`${url}/tree.ged`)).text())?.[1];
    const head = () => execFileSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).trim();
    const says = (id: string) => until(`the main person ${id}`, async () => (await status()).mainPerson === id, { ms: 30_000 });

    const empty = await status();
    assert.ok(empty.features.includes("status.mainPerson"));
    assert.ok(!("mainPerson" in empty), "nobody in the tree");

    await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M"], PERSON); // P0001
    await w.ok(["person", "add", "Žofie /Lhotáková/", "--sex", "F"], PERSON); // P0002
    await w.ok(["research", "new", "Předci Žofie", "--person", "P0002", "--direction", "ancestors"], PERSON);
    await says("P0002");
    assert.equal(await first(), "P0002");

    const was = head();
    await w.ok(["config", "set", "main.person", "P0001"], PERSON);
    assert.equal(head(), was, "the user's setting is no change of the tree");
    await says("P0001");

    await w.ok(["config", "set", "main.person", "P0002", "--for-tree"], PERSON);
    await says("P0002");
    assert.equal(await first(), "P0002");

    await w.ok(["mode", "archive"], PERSON);
    await says("P0002");
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});
