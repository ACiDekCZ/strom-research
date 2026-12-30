// The archives in the Strom app (spec 206 K1.1, K2): the sum in /status and GET /archives of the bridge — the same
// print, a change from the terminal seen by it, what may be signed for said to the person's own browser alone, nothing
// of a signature anywhere else, none for a device of the home network (the list itself it reads); none in an archive.

import { after, afterEach, before, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { archivesWorld, device, item, quote, request, said } from "../archives-app.ts";

const made: World[] = [];
let clock: ReturnType<typeof fixedClock>;
before(() => void (clock = fixedClock()));
after(() => clock.stop());
afterEach(async () => {
  for (const w of made.splice(0)) {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const setUp = (o: Parameters<typeof archivesWorld>[2] = {}) => {
  const w = new World();
  made.push(w);
  return archivesWorld(w, clock.env, o);
};

test("GET /archives: the rows of the archives, the same print as /status archives; a decision in the terminal moves it", opts, async () => {
  const { w, url } = await setUp();
  const status = (await request("GET", `${url}/status`)).body;
  const got = await request("GET", `${url}/archives`);
  assert.equal(got.status, 200, got.text);
  assert.equal(got.headers["cache-control"], "no-store");
  const { rev, common, commonAffected, items } = got.body;
  assert.deepEqual(Object.keys(got.body).sort(), ["common", "commonAffected", "items", "rev"]);
  assert.deepEqual(status.archives, { total: items.length, used: 1, common, commonAffected, rev });
  assert.equal(common, "auto");
  const lhotka = item(got.body, "lhotka");
  assert.deepEqual(lhotka, {
    key: "lhotka",
    name: "Archiv Lhotka",
    hosts: ["www.lhotka.example", "snimky.lhotka.example"],
    route: "slow",
    by: "strom",
    allowed: ["slow", "browser", "manual"],
    archiveAllows: ["slow", "browser", "manual"],
    defaultRoute: "slow",
    browser: "ok",
    agent: "Claude Code",
    reason: { kind: "terms", quote, checked: "2026-11-04", url: said.terms },
    used: true,
    waiting: { n: 1, first: { id: "T0001", title: "Křest Jana Lhotáka" } },
  });
  assert.equal(item(got.body, "zavrena.example").route, "none");
  // the part alone, and the light /status
  const part = (await request("GET", `${url}/status/archives`)).body;
  assert.deepEqual(part.archives, status.archives);
  const lite = (await request("GET", `${url}/status?parts=1`)).body;
  assert.equal(lite.archives, undefined);
  assert.equal(lite.parts.archives, part.rev);
  // read again: nothing changed, nothing written
  assert.equal((await request("GET", `${url}/archives`)).body.rev, rev);

  // the person by hand in the terminal: another print, the decision said
  await w.ok(["allow", "archive", "vesela.example", "--way", "manual"], { tty: true, answers: ["a"] });
  const after = (await request("GET", `${url}/archives`)).body;
  assert.notEqual(after.rev, rev);
  const now = item(after, "vesela.example");
  assert.deepEqual([now.route, now.by, now.decided.where, now.defaultRoute], ["manual", "person", "terminal", "browser"]);
  assert.equal((await request("GET", `${url}/status`)).body.archives.rev, after.rev);
});

test("a signature: which archives may be signed for only to the person's own browser; nothing of it in /status, its file, nor to a program", opts, async () => {
  const { w, url } = await setUp();
  const person = await request("GET", `${url}/archives`);
  assert.deepEqual(person.body.items.filter((i: any) => i.signable && i.key.endsWith(".example")).map((i: any) => i.key), ["rucni.example"]);
  const program = await request("GET", `${url}/archives`, undefined, {});
  assert.equal(program.status, 200);
  assert.doesNotMatch(program.text, /signable/u);
  assert.equal(program.body.rev, person.body.rev);
  const status = await request("GET", `${url}/status`);
  assert.doesNotMatch(status.text, /signable|"sign"/u);
  assert.deepEqual(status.body.features.filter((f: string) => f.startsWith("archives.")), ["archives.app", "archives.device", "archives.sign.scope"]);
  assert.doesNotMatch((await request("GET", `${url}/status/archives`)).text, /sign/u);
  const kept = path.join(w.cwd, ".strom", "live-status.json");
  for (let i = 0; i < 40 && !fs.existsSync(kept); i++) await new Promise((r) => setTimeout(r, 100));
  assert.doesNotMatch(fs.readFileSync(kept, "utf8"), /signable/u);
  // a bridge started again has the /status of the one before, GET /archives whole all the same
  await w.run(["live", "stop"]);
  await w.ok(["live", "start", "--json"]);
  const again = (JSON.parse(fs.readFileSync(path.join(w.cwd, ".strom", "live.json"), "utf8")) as { url: string }).url;
  await request("GET", `${again}/status`);
  const list = await request("GET", `${again}/archives`);
  assert.equal(list.status, 200, list.text);
  assert.equal(item(list.body, "rucni.example").signable, true);
  // a device of the home network: the same list, never which may be signed for
  const dev = await request("GET", `${again}/archives`, undefined, device);
  assert.equal(dev.status, 200, dev.text);
  assert.doesNotMatch(dev.text, /signable/u);
  assert.deepEqual([dev.body.rev, dev.body.items.length], [list.body.rev, list.body.items.length]);
});

test("an archive has no archives to ask: no sum in /status, 409 archives.archive", opts, async () => {
  const { url } = await setUp({ archive: true });
  const status = (await request("GET", `${url}/status`)).body;
  assert.equal(status.archives, undefined);
  assert.ok(status.features.length > 0 && !status.features.some((f: string) => f.startsWith("archives.")), "the app shows none there");
  const r = await request("GET", `${url}/archives`);
  assert.deepEqual([r.status, r.body.code, r.body.reasonCode], [409, "archives.archive", "archive"]);
});
