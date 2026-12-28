// An archive that keeps its images for a person's hand itself — its written consent wanted, AI tools kept off by name,
// every tool kept off (spec 206, question 5): "strom allow archive --way slow|browser" is refused there to everybody,
// in the menu and through "connector use" too, and nothing else is offered in its place. What the person decided before
// stays and works on; by hand and forgetting a decision as ever; the person's own account (Ancestry) and every other
// archive as before.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, fakeConnector, pluginDir, readJsonFile } from "../helpers.ts";
import { opts } from "./connectors.helpers.ts";
import { grantWay } from "../../src/core/terms.ts";
import { Tree } from "../../src/core/tree.ts";

const HOSTS = { consent: "consent.example.org", ai: "noai.example.org", account: "account.example.org", open: "open.example.org" };
const says = "Only with the archive's consent.";

async function world(): Promise<World> {
  const w = new World();
  await w.withTree("Lhotákovi");
  const file = path.join(w.dir, "archives-list.json");
  const entry = (host: string, why?: string) => ({ host, name: `Archiv ${host.split(".")[0]}`, checked: "2026-12-01", level: "restricted", browserOnly: true, ...(why ? { byDefault: { way: "manual", why, says } } : {}) });
  fs.writeFileSync(file, JSON.stringify({ archives: [entry(HOSTS.consent, "consent"), entry(HOSTS.ai, "ai"), entry(HOSTS.account, "account"), entry(HOSTS.open)] }));
  w.env.STROM_ARCHIVES_FILE = file;
  return w;
}
const way = (w: World, host: string): string | undefined => {
  const f = path.join(w.env.STROM_CONFIG_DIR!, "archives.json");
  return fs.existsSync(f) ? readJsonFile(f).archives[host]?.way : undefined;
};

test("--way slow and browser are refused where the archive keeps its images for a person's hand itself: nothing written, by hand the only thing named; the account and others open as before", opts, async () => {
  const w = await world();
  try {
    for (const host of [HOSTS.consent, HOSTS.ai])
      for (const x of ["slow", "browser"]) {
        const r = await w.run(["allow", "archive", host, "--way", x], { tty: true, answers: ["y"] });
        assert.equal(r.code, 2, `${host} ${x}: ${r.out}${r.err}`);
        assert.match(r.err, /only by a person's hand/);
        assert.match(r.err, /by hand/);
        // no way round named, nor a signature (it is not here yet)
        assert.doesNotMatch(r.out + r.err, /\bsign|podpis|--way (slow|browser)|--level|Claude in Chrome/i);
        assert.equal(way(w, host), undefined);
      }
    // what to decide: only by hand named
    const bare = await w.run(["allow", "archive", HOSTS.ai], { tty: true });
    assert.equal(bare.code, 2);
    assert.match(bare.err, /--way manual/);
    assert.doesNotMatch(bare.err, /slow|browser/);
    // by hand and forgetting it as ever
    await w.ok(["allow", "archive", HOSTS.ai, "--way", "manual"], { tty: true });
    assert.equal(way(w, HOSTS.ai), "manual");
    await w.ok(["allow", "archive", HOSTS.ai, "--revoke"], { tty: true });
    assert.equal(way(w, HOSTS.ai), undefined);
    for (const host of [HOSTS.account, HOSTS.open]) {
      await w.ok(["allow", "archive", host, "--way", "browser"], { tty: true });
      assert.equal(way(w, host), "browser", host);
    }
  } finally {
    w.cleanup();
  }
});

test("a way the person gave before stays: said again it is taken, another milder one is not; once forgotten, by hand", opts, async () => {
  const w = await world();
  try {
    assert.ok(grantWay(w.env, [HOSTS.consent], "browser", { by: "terminal" }));
    await w.ok(["allow", "archive", HOSTS.consent, "--way", "browser"], { tty: true });
    assert.equal(way(w, HOSTS.consent), "browser");
    assert.equal((await w.run(["allow", "archive", HOSTS.consent, "--way", "slow"], { tty: true })).code, 2);
    assert.equal(way(w, HOSTS.consent), "browser");
    await w.ok(["allow", "archive", HOSTS.consent, "--revoke"], { tty: true });
    assert.equal((await w.run(["allow", "archive", HOSTS.consent, "--way", "browser"], { tty: true })).code, 2);
    assert.equal(way(w, HOSTS.consent), undefined);
  } finally {
    w.cleanup();
  }
});

test("a site given: a host of it the research names that keeps its images for a person's hand closes the way too", opts, async () => {
  const w = await world();
  try {
    const file = w.env.STROM_ARCHIVES_FILE!;
    const list = readJsonFile(file);
    list.archives.push({ host: "example.org", name: "Archiv Lhota", checked: "2026-12-01", level: "restricted", browserOnly: true });
    fs.writeFileSync(file, JSON.stringify(list));
    await w.ok(["recordset", "add", "Lhota N 1784–1820", "--kinds", "baptism", "--url", `https://${HOSTS.ai}/book/1`]);
    const r = await w.run(["allow", "archive", "example.org", "--way", "browser"], { tty: true });
    assert.equal(r.code, 2, r.out + r.err);
    assert.deepEqual([way(w, "example.org"), way(w, HOSTS.ai)], [undefined, undefined]);
  } finally {
    w.cleanup();
  }
});

test("the person's question and connector use --via browser offer no milder way there either; without a target the default names none", opts, async () => {
  const w = await world();
  try {
    await fakeConnector(w, "lhota", `https://${HOSTS.consent}`, { automation: "restricted" });
    const file = path.join(pluginDir(w, "lhota"), "connector.json");
    const m = readJsonFile(file);
    fs.writeFileSync(file, JSON.stringify({ ...m, can: [...new Set([...m.can, "locate"])], routes: ["direct", "browser"] }));
    const id = Tree.open(w.cwd, w.env).config.id;
    const q = await w.run(["link", "open", `strom-research://archive?tree=${id}&host=${HOSTS.consent}`], { tty: true, answers: ["1", ""] });
    assert.match(q.out, /jak získávat snímky/);
    assert.doesNotMatch(q.out, /podpis/i);
    // the first offered is by hand: nothing milder stands before it
    assert.equal(way(w, HOSTS.consent), "manual", q.out);
    await w.ok(["allow", "archive", HOSTS.consent, "--revoke"], { tty: true });
    const use = await w.run(["connector", "use", "lhota", "--via", "browser"], { tty: true, answers: ["y"] });
    assert.equal(use.code, 2, use.out + use.err);
    assert.match(use.err, /by hand/);
    assert.equal(way(w, HOSTS.consent), undefined);
    const list = await w.ok(["allow", "archive"]);
    const line = list.out.split("\n").find((l) => l.includes(HOSTS.consent) && l.includes("strom's default"));
    assert.ok(line, list.out);
    assert.doesNotMatch(line, /--way/);
  } finally {
    w.cleanup();
  }
});
