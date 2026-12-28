// The ways of the archives as the Strom app writes them (spec 206 K2, K3): POST /archives/route and /archives/common of
// the bridge — the same as the terminal's, the tasks back in their queues in every research, milder by the person's own
// browser alone, never what the archive keeps for a person's hand, and no signature by any of them.

import { after, afterEach, before, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, fakeConnector, hasGit, pluginDir, readJsonFile } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { archivesWorld, device, item, request } from "../archives-app.ts";
import { askTrouble } from "../../src/core/archivetrouble.ts";
import { archiveLevel, pendingQuestions } from "../../src/core/terms.ts";
import { Tree } from "../../src/core/tree.ts";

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
const file = (w: World) => path.join(w.env.STROM_CONFIG_DIR!, "archives.json");
const text = (w: World) => (fs.existsSync(file(w)) ? fs.readFileSync(file(w), "utf8") : "");
const kept = (w: World, host: string) => (fs.existsSync(file(w)) ? readJsonFile(file(w)).archives[host] : undefined);
const state = async (w: World, id: string, cwd?: string) => (await w.ok(["task", "show", id, "--json"], cwd ? { cwd } : {})).json.task.state as string;
const log = (w: World) => fs.readFileSync(path.join(w.cwd, ".strom", "live.log"), "utf8");

test("POST /archives/route: all the archive's hosts, the tasks back in every research, the print of the next GET; as it is: nothing written; default and direct take it back", opts, async () => {
  let other = "";
  const wait = ["task", "wait", "T1", "--images", "B1:1-2", "--on", "snímky 1–2 knihy narozených"];
  const { w, url } = await setUp({
    before: async (w) => {
      await w.ok(wait);
      await w.ok(["init", "Druzí"], { cwd: w.home });
      other = w.treeDir("Druzí");
      const o = { cwd: other };
      await w.ok(["recordset", "add", "Lhota O 1784–1820", "--kinds", "marriage", "--url", "https://snimky.lhotka.example/kniha/2"], o);
      await w.ok(["task", "add", "Oddavky Lhotáků", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"], o);
      await w.ok(wait, o);
    },
  });
  const route = (key: string, to: string, headers?: Record<string, string>) => request("POST", `${url}/archives/route`, { key, route: to }, headers);
  const first = (await request("GET", `${url}/archives`)).body;

  // stricter: by hand — the images saved by hand still waited for
  const hand = await route("lhotka", "manual");
  assert.equal(hand.status, 200, hand.text);
  assert.deepEqual(Object.keys(hand.body).sort(), ["item", "requeued", "rev"]);
  assert.deepEqual([hand.body.item.route, hand.body.item.by, hand.body.item.decided.where, hand.body.item.defaultRoute, hand.body.requeued], ["manual", "person", "app", "slow", 0]);
  for (const h of ["www.lhotka.example", "snimky.lhotka.example"]) assert.deepEqual([kept(w, h).way, kept(w, h).by], ["manual", "app"], h);
  assert.notEqual(hand.body.rev, first.rev);
  const list = (await request("GET", `${url}/archives`)).body;
  assert.equal(list.rev, hand.body.rev);
  assert.deepEqual(item(list, "lhotka"), hand.body.item);
  assert.equal((await request("GET", `${url}/status`)).body.archives.rev, hand.body.rev);

  // the same again: nothing written
  const was = text(w);
  const same = await route("lhotka", "manual");
  assert.deepEqual([same.status, same.body.requeued, same.body.rev], [200, 0, hand.body.rev]);
  assert.equal(text(w), was);

  // milder, the person in their browser: the tasks of both researches, said in live.log
  const slow = await route("lhotka", "slow");
  assert.equal(slow.status, 200, slow.text);
  assert.deepEqual([slow.body.item.route, slow.body.requeued], ["slow", 2]);
  assert.deepEqual([await state(w, "T1"), await state(w, "T1", other)], ["open", "open"]);
  assert.match(log(w), /Archiv Lhotka zmírněna v aplikaci Strom .*\(slow\)/u);

  // taken back: as strom goes there by itself, nothing of the decision left
  const back = await route("lhotka", "default");
  assert.deepEqual([back.status, back.body.item.route, back.body.item.by, back.body.item.decided], [200, "slow", "strom", undefined]);
  assert.equal(kept(w, "www.lhotka.example"), undefined);
  assert.equal(back.body.rev, (await request("GET", `${url}/archives`)).body.rev);
  assert.doesNotMatch(text(w), /signed/u);
});

test("milder only by the person's own browser; no way the archive does not let in; the body exactly; a device stricter only", opts, async () => {
  const { w, url } = await setUp();
  const program = {};
  const route = (key: unknown, to: unknown, headers?: Record<string, string>) => request("POST", `${url}/archives/route`, { key, route: to }, headers);
  const common = (value: unknown, headers?: Record<string, string>) => request("POST", `${url}/archives/common`, { value }, headers);

  // a program with the bridge's address: stricter it may, milder never — by the common choice and by taking back neither
  assert.equal((await route("lhotka", "browser", program)).status, 200);
  assert.equal((await route("lhotka", "manual", program)).status, 200);
  const was = text(w);
  for (const to of ["slow", "browser", "default"]) {
    const no = await route("lhotka", to, program);
    assert.deepEqual([no.status, no.body.code, no.body.reason, no.body.command], [403, "archives.raise", "browser", "strom allow archive www.lhotka.example --way slow"], to);
  }
  assert.equal((await common("manual", program)).status, 200);
  const raise = await common("auto", program);
  assert.deepEqual([raise.status, raise.body.code, raise.body.reason, raise.body.command], [403, "archives.raise", "browser", "strom config set archive.way auto"]);
  assert.equal(text(w), was);

  // by hand for the archive's own reason: refused with the row as it is now, never a word of a signature
  for (const headers of [undefined, program]) {
    const no = await route("rucni.example", "browser", headers);
    assert.deepEqual([no.status, no.body.code, no.body.item.key, no.body.item.allowed], [409, "archives.not-allowed", "rucni.example", ["manual"]]);
    assert.doesNotMatch(JSON.stringify({ ...no.body, item: undefined }), /sign|podpis/iu);
    assert.equal(no.body.item.signable, headers ? undefined : true);
  }
  assert.equal((await route("vesela.example", "slow")).body.code, "archives.not-allowed");
  assert.equal((await route("zavrena.example", "browser")).body.code, "archives.not-allowed");
  assert.deepEqual([(await route("nikde.example", "slow")).status, (await route("nikde.example", "slow")).body.code], [404, "archives.unknown"]);

  // exactly these keys and values — a signature is none of them
  for (const body of [{}, { key: "lhotka" }, { key: "lhotka", route: "signed" }, { key: "lhotka", route: "ask" }, { key: "lhotka", route: "slow", signed: true }, { key: "--help", route: "slow" }, { key: 1, route: "slow" }]) {
    const no = await request("POST", `${url}/archives/route`, body);
    assert.deepEqual([no.status, no.body.code], [400, "archives.body"], JSON.stringify(body));
  }
  for (const body of [{}, { value: "slow" }, { value: "auto", more: 1 }]) assert.equal((await request("POST", `${url}/archives/common`, body)).body.code, "archives.body");
  // a device of the home network: milder never, its reason said; what is stricter it may (test/cli/archives-device.test.ts)
  for (const r of [await route("lhotka", "slow", device), await common("ask", device)]) assert.deepEqual([r.status, r.body.code, r.body.reason], [403, "archives.raise", "device"]);
  assert.equal(text(w), was);
  assert.doesNotMatch(text(w), /signed/u);

  // the command behind it: the app's alone
  const app = { env: { STROM_FOR_APP: "1", CLAUDECODE: "1" } };
  for (const r of [await w.run(["archives", "route", "lhotka", "slow"]), await w.run(["archives", "route", "lhotka", "slow"], app), await w.run(["archives", "common", "auto"], app)]) assert.equal(r.code, 2, r.out + r.err);
  assert.equal(text(w), was);
  assert.doesNotMatch((await w.ok(["commands", "--json"])).out, /archives route|archives common/u);
});

test("POST /archives/common: archive.way for those nobody decided for; the decided and those by hand stay", opts, async () => {
  const { w, url } = await setUp();
  await request("POST", `${url}/archives/route`, { key: "vesela.example", route: "manual" });
  const now = (await request("GET", `${url}/archives`)).body;
  const ask = await request("POST", `${url}/archives/common`, { value: "ask" });
  assert.equal(ask.status, 200, ask.text);
  assert.deepEqual(ask.body, { common: "ask", affected: now.commonAffected, requeued: 0, rev: ask.body.rev });
  const list = (await request("GET", `${url}/archives`)).body;
  assert.deepEqual([list.rev, list.common], [ask.body.rev, "ask"]);
  assert.deepEqual(["lhotka", "vesela.example", "rucni.example", "zavrena.example"].map((k) => item(list, k).route), ["ask", "manual", "manual", "none"]);
  assert.equal((await w.ok(["config", "get", "archive.way", "--json"])).json.value ?? (await w.ok(["config", "get", "archive.way"])).out.trim(), "ask");
  // the same again; then milder, the person's
  assert.equal((await request("POST", `${url}/archives/common`, { value: "ask" })).body.rev, ask.body.rev);
  const auto = await request("POST", `${url}/archives/common`, { value: "auto" });
  assert.deepEqual([auto.body.common, auto.body.rev], ["auto", (await request("GET", `${url}/archives`)).body.rev]);
  assert.match(log(w), /bez vlastního rozhodnutí zmírněna v aplikaci Strom .*\(auto\)/u);
});

test("through the browser with none connected: decided at once, the question to connect one stays, no task back yet", opts, async () => {
  const { w, url } = await setUp({ browser: false, before: async (w) => void (await w.ok(["task", "wait", "T1", "--images", "B1:1-2", "--on", "snímky 1–2"])) });
  const env = { ...w.env } as NodeJS.ProcessEnv;
  const tree = Tree.open(w.cwd, env);
  const level = archiveLevel(env, { url: "https://www.lhotka.example/", tree });
  assert.ok(askTrouble(env, tree, level, { kind: "browser", host: "www.lhotka.example", root: w.cwd }));
  const r = await request("POST", `${url}/archives/route`, { key: "lhotka", route: "browser" });
  assert.equal(r.status, 200, r.text);
  assert.deepEqual([r.body.item.route, r.body.item.browser, r.body.requeued], ["browser", "not-connected", 0]);
  assert.equal(await state(w, "T1"), "waiting");
  assert.deepEqual(pendingQuestions(env).map((q) => q.trouble?.kind), ["browser"]);
  // by hand after all: the question gone
  assert.equal((await request("POST", `${url}/archives/route`, { key: "lhotka", route: "manual" })).status, 200);
  assert.deepEqual(pendingQuestions(env), []);
});

test("the app writes what the terminal does: the archive's record, its connector's way, the tasks", opts, async () => {
  const left: Record<string, unknown>[] = [];
  for (const by of ["app", "terminal"]) {
    const { w, url } = await setUp({
      before: async (w) => {
        await fakeConnector(w, "zkusebni", "", { automation: "restricted", terms: "https://archive.example.org/terms" });
        await w.ok(["recordset", "add", "Lhota Z 1784–1820", "--url", "https://archive.example.org/book/5359"]);
        await w.ok(["task", "add", "Úmrtí Lhotáka", "--level", "link", "--where", "B2", "--why", "a", "--done-when", "b"]);
        await w.ok(["task", "wait", "T2", "--images", "B2:1-2", "--on", "snímky 1–2"]);
      },
    });
    for (const way of ["manual", "slow"]) {
      if (by === "app") {
        const r = await request("POST", `${url}/archives/route`, { key: "archive.example.org", route: way });
        assert.equal(r.status, 200, r.text);
        assert.equal(r.body.requeued, way === "slow" ? 1 : 0);
      } else await w.ok(["allow", "archive", "zkusebni", "--way", way], { tty: true, answers: ["a"] });
      const { at: _a, by: _b, ...record } = kept(w, "archive.example.org");
      delete record.seen.zkusebni.at;
      left.push({ way, record, task: await state(w, "T2"), pending: readJsonFile(file(w)).pending });
    }
  }
  assert.deepEqual(left.slice(0, 2), left.slice(2));
});

test("a connector goes the way chosen in the app; the decision taken back, its own way again", opts, async () => {
  const { w, url } = await setUp({
    before: async (w) => {
      await fakeConnector(w, "zkusebni", "", { automation: "restricted", terms: "https://archive.example.org/terms" });
      const manifest = path.join(pluginDir(w, "zkusebni"), "connector.json");
      const m = readJsonFile(manifest);
      fs.writeFileSync(manifest, JSON.stringify({ ...m, can: [...m.can, "locate"], routes: ["direct", "browser"] }));
    },
  });
  const routes = () => readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json")).connectorRoutes?.zkusebni;
  const route = (to: string) => request("POST", `${url}/archives/route`, { key: "archive.example.org", route: to });
  const there = await route("browser");
  assert.deepEqual([there.status, there.body.item.route, routes()?.via], [200, "browser", "browser"], there.text);
  assert.deepEqual([(await route("default")).body.item.by, routes()], ["strom", undefined]);
  // the way the person chose for the connector in the terminal is theirs: left as it is
  await w.ok(["connector", "use", "zkusebni", "--via", "direct"], { tty: true, answers: ["a", "a"] });
  await route("manual");
  assert.equal((await route("default")).body.item.by, "strom");
  assert.equal(routes().via, "direct");
});

test("the settings of archives not readable: 409 archives.settings, nothing written over them; an archive: 409 archives.archive", opts, async () => {
  const { w, url } = await setUp();
  fs.writeFileSync(file(w), "{ broken");
  for (const [what, body] of [["route", { key: "lhotka", route: "manual" }], ["common", { value: "ask" }]] as const) {
    const r = await request("POST", `${url}/archives/${what}`, body);
    assert.deepEqual([r.status, r.body.code, path.basename(r.body.file)], [409, "archives.settings", "archives.json"], what);
  }
  assert.equal(text(w), "{ broken");
  const closed = await setUp({ archive: true });
  const r = await request("POST", `${closed.url}/archives/route`, { key: "lhotka", route: "manual" });
  assert.deepEqual([r.status, r.body.code, r.body.reasonCode], [409, "archives.archive", "archive"]);
});
