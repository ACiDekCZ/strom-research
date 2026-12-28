// A file somebody sent, put aside for the Strom app (spec 201 U1, core/handin.ts): PUT handover/files/<sha256> takes it
// whole or not at all, GET says what is in it — a task to open, a result to take in — by the code that takes it in; what
// is wrong with it in the app's codes. Nothing is written into the research; one not used for a day goes. The packages of
// format 1 (test/fixtures/task-pack/), made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { hasGit, until } from "../helpers.ts";
import { cleanHandIn, HAND_IN, handInFile } from "../../src/core/handin.ts";
import { Settings } from "../../src/core/config.ts";
import { Tree } from "../../src/core/tree.ts";
import { app, ask, done, ORIGIN, type App, type Got } from "./handover-app.helpers.ts";
import { handedWorld } from "./task-accept.helpers.ts";
import { changed, FORMAT_1, hash } from "./task-open.helpers.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const sample = (n: string): string => path.join(FORMAT_1, `${n}.zip`);
const put = (a: App, data: Buffer, name?: string, sha = hash(data), origin: Record<string, string> = { Origin: ORIGIN }): Promise<Got> =>
  ask("PUT", `${a.url}/handover/files/${sha}`, data, { ...origin, "Content-Type": "application/zip", ...(name === undefined ? {} : { "X-Strom-Name": encodeURIComponent(name) }) });
const aside = (a: App): string => path.join(new Settings(a.w.env, {}).shared()!.value, HAND_IN);
const there = (a: App): string[] => (fs.existsSync(aside(a)) ? fs.readdirSync(aside(a)).sort() : []);

test("a task put aside: whole or not at all, what is in it said, opened already said; nothing written into the research", opts, async () => {
  const a = await app();
  try {
    const head = a.head();
    const data = fs.readFileSync(sample("person"));
    const sha = hash(data);
    // no page of the Strom app; not whole; cut on its way
    assert.deepEqual([(await put(a, data, "a.zip", sha, {})).json.code], ["app.only"]);
    const broken = await put(a, data.subarray(0, 500), "a.zip", sha);
    assert.deepEqual([broken.status, broken.json.code], [400, "handover.broken"]);
    await new Promise<void>((resolve) => {
      const req = http.request(`${a.url}/handover/files/${sha}`, { method: "PUT", agent: false, headers: { Origin: ORIGIN, "Content-Length": String(data.length) } });
      req.on("error", () => resolve());
      req.write(data.subarray(0, 700), () => setTimeout(() => req.destroy(), 100));
    });
    await until("nothing of a file cut short", () => there(a).length === 0, { state: () => there(a) });
    assert.deepEqual([(await a.get(`handover/files/${sha}`)).status, (await a.get("handover/files/x")).status], [404, 400]);

    const name = "T0001 Vojtěch Lhoták – 東京.zip";
    const first = await put(a, data, name.normalize("NFD"));
    assert.deepEqual([first.status, first.json], [201, { file: sha, bytes: data.length }]);
    assert.equal((await put(a, data, name)).status, 200);
    if (process.platform !== "win32") {
      assert.equal(fs.statSync(aside(a)).mode & 0o777, 0o700);
      assert.equal(fs.statSync(path.join(aside(a), `${sha}.zip`)).mode & 0o777, 0o600);
    }
    const said = (await a.get(`handover/files/${sha}`)).json;
    assert.deepEqual([said.file, said.kind, said.name, said.bytes, said.leftOut, said.opened], [sha, "task", name.normalize("NFC"), data.length, 0, undefined], JSON.stringify(said));
    assert.deepEqual([said.tasks.length, said.tasks[0].id, said.tasks[0].what, said.tasks[0].words], [1, "T0001", "Křest Vojtěcha Lhotáka", "chybí"]);
    assert.match(said.since, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(said.counts.full >= 1 && said.counts.named >= 1 && said.counts.sources >= 1 && said.counts.scans >= 1, JSON.stringify(said.counts));
    assert.doesNotMatch(JSON.stringify(said), /Jitk/u);
    // as many people as the sender was told (the same task of the same research)
    const sent = (await a.get("handover/preview?task=T0001&to=person")).json.counts;
    assert.deepEqual([said.counts.full, said.counts.named], [sent.full, sent.named]);

    // another content under its hash is never said, and the file can be put aside anew
    fs.copyFileSync(sample("own"), path.join(aside(a), `${sha}.zip`));
    const swapped = await a.get(`handover/files/${sha}`);
    assert.deepEqual([swapped.status, swapped.json.code], [404, "handover.file-gone"], JSON.stringify(swapped.json));
    assert.equal((await put(a, data, name)).status, 201);

    // whom it is from, a long assignment, what this strom does not know
    const more = fs.readFileSync(changed(path.join(a.w.dir, "více.zip"), "person", (p) => {
      p.manifest.from = "Kateřina Lhotáková";
      p.of("T0001").why = "ž".repeat(1000);
      p.manifest.newField = 1;
    }));
    await put(a, more);
    const other = (await a.get(`handover/files/${hash(more)}`)).json;
    assert.equal(other.kind, "task", JSON.stringify(other));
    assert.deepEqual([other.from, other.name, [...other.tasks[0].words].length, other.leftOut >= 1], ["Kateřina Lhotáková", `${hash(more).slice(0, 8)}.zip`, 1000, true], JSON.stringify(other).slice(0, 400));

    // opened on this computer before: which research it is
    await a.w.ok(["unpack", sample("person")], { tty: true, answers: ["a"] });
    const opened = (await a.get(`handover/files/${sha}`)).json.opened;
    assert.match(opened.name, /^T0001 /u);
    assert.ok(opened.id);
    assert.equal(a.head(), head);
    assert.deepEqual(Tree.open(a.w.cwd, a.w.env).uncommitted(), []);
  } finally {
    await done(a);
  }
});

test("a file that is no package, one damaged, of a newer strom, handed over from here: each by its code", opts, async () => {
  const a = await app({ made: await handedWorld("person") });
  try {
    const refused = async (data: Buffer): Promise<unknown[]> => {
      assert.equal((await put(a, data, "soubor.zip")).status, 201);
      const r = await a.get(`handover/files/${hash(data)}`);
      return [r.status, r.json.code, r.json.params ?? {}];
    };
    const made = (change: Parameters<typeof changed>[2]) => fs.readFileSync(changed(path.join(a.w.dir, `${crypto.randomUUID()}.zip`), "person", change));
    assert.deepEqual((await refused(Buffer.from("žádný ZIP"))).slice(0, 2), [400, "handover.broken"]);
    assert.deepEqual((await refused(made((p) => void (p.manifest.media[0]!.sha256 = "0".repeat(64))))).slice(0, 2), [400, "handover.broken"]);
    const newer = await refused(made((p) => Object.assign(p.manifest, { format: 9, minFormat: 9, strom: "9.0.0" })));
    assert.deepEqual([newer[0], newer[1], (newer[2] as { needs: string }).needs], [409, "handover.newer", "9.0.0"]);
    const own = await refused(fs.readFileSync(sample("person")));
    assert.deepEqual([own[0], own[1], own[2]], [409, "handover.own", { task: "T0001", name: "Lhotákovi" }]);
  } finally {
    await done(a);
  }
});

test("a result: of this research, of another one here, of nobody here, without its word", opts, async () => {
  const { w, tree } = await handedWorld("person");
  const a = await app({ made: { w } });
  try {
    const data = fs.readFileSync(sample("result-person"));
    await put(a, data, "Výsledek.zip");
    const said = (await a.get(`handover/files/${hash(data)}`)).json;
    assert.deepEqual([said.kind, said.name, said.research, said.counts, said.opened], ["result", "Výsledek.zip", { id: tree.config.id, name: "Lhotákovi", here: true }, undefined, undefined], JSON.stringify(said));
    assert.deepEqual([said.tasks[0].id, said.tasks[0].what], ["T0001", "Křest Vojtěcha Lhotáka"]);
    const forged = fs.readFileSync(changed(path.join(w.dir, "bez slova.zip"), sample("result-person"), (p) => void (p.manifest.handover.token = "0".repeat(64))));
    await put(a, forged);
    const no = await a.get(`handover/files/${hash(forged)}`);
    assert.deepEqual([no.status, no.json.code], [409, "handover.not-ours"], JSON.stringify(no.json));
    const nobodys = fs.readFileSync(changed(path.join(w.dir, "cizí.zip"), sample("result-person"), (p) => void (p.manifest.handover.id = crypto.randomUUID())));
    await put(a, nobodys);
    const unknown = await a.get(`handover/files/${hash(nobodys)}`);
    assert.deepEqual([unknown.status, unknown.json.code, unknown.json.params?.name], [409, "handover.other-research", undefined], JSON.stringify(unknown.json));

    // asked in another research of this computer: which one it is of
    await w.ok(["init", "Druhý výzkum"]);
    const second = fs.readdirSync(path.dirname(a.w.cwd)).map((n) => path.join(path.dirname(a.w.cwd), n)).find((d) => d !== a.w.cwd && fs.existsSync(path.join(d, "strom.json")))!;
    const { url } = (await w.ok(["live", "start", "--json"], { cwd: second })).json as { url: string };
    const there = await ask("GET", `${url}/handover/files/${hash(data)}`);
    await w.run(["live", "stop"], { cwd: second });
    assert.deepEqual(there.json.research, { id: tree.config.id, name: "Lhotákovi", here: false }, JSON.stringify(there.json));
  } finally {
    await done(a);
  }
});

test("a file not used for a day goes, with its name; one asked about stays; nothing else there is touched", () => {
  const shared = fs.mkdtempSync(path.join(os.tmpdir(), "strom-aside-"));
  const [old, fresh] = ["a".repeat(64), "b".repeat(64)];
  const dir = path.join(shared, HAND_IN);
  assert.equal(cleanHandIn(shared), 0);
  fs.mkdirSync(dir);
  const files = [`${old}.zip`, `${old}.json`, `${old}-0123abcd.part`, `${fresh}.zip`, `${fresh}.json`, "poznámka.txt"];
  const day = new Date(Date.now() - 25 * 3_600_000);
  for (const f of files) fs.writeFileSync(path.join(dir, f), "x"), fs.utimesSync(path.join(dir, f), day, day);
  fs.utimesSync(handInFile(shared, fresh), new Date(), new Date());
  assert.equal(cleanHandIn(shared), 2);
  assert.deepEqual(fs.readdirSync(dir).sort(), [`${fresh}.json`, `${fresh}.zip`, "poznámka.txt"].sort());
  fs.rmSync(shared, { recursive: true });
});
