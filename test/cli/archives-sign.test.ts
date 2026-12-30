// The app's request that the person signs for an archive, over the bridge (spec 206 V4 §6): POST /archives/sign keeps it
// or calls it off, /status archives says its state to the person's own browser alone, POST /archives/revoke takes the
// signature back — and nothing the bridge takes or runs ever writes one. The question itself: archives-sign-window.test.ts.

import { after, afterEach, before, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit, readJsonFile } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { archivesWorld, device, item, request } from "../archives-app.ts";
import { declineAsk, openAsk, readAsk, requeuedAsk, signFile, SIGN_ANSWER_MS, SIGN_OPEN_MS, writeSigned } from "../../src/core/archivesign.ts";
import { keptOf, loadArchives } from "../../src/core/terms.ts";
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
const program = {};
const HAND = "rucni.example";
const setUp = async (o: Parameters<typeof archivesWorld>[2] = {}) => {
  const w = new World();
  made.push(w);
  const { url } = await archivesWorld(w, clock.env, o);
  w.env.STROM_TEST_ANCESTRY = "";
  const sign = (body: unknown, headers?: Record<string, string>) => request("POST", `${url}/archives/sign`, body, headers);
  const start = (key = HAND) => sign({ key, do: "start" });
  const cancel = (req: string, key = HAND) => sign({ key, do: "cancel", req });
  const revoke = (key = HAND, headers?: Record<string, string>) => request("POST", `${url}/archives/revoke`, { key }, headers);
  const list = async (headers?: Record<string, string>) => (await request("GET", `${url}/archives`, undefined, headers)).body;
  const status = async (query = "", headers?: Record<string, string>) => (await request("GET", `${url}/status${query}`, undefined, headers)).body;
  const said = async () => (await status()).archives.sign;
  // the person's yes at the made-up archive, as their window writes it
  const yes = (req: string) => writeSigned(w.env, { req, seen: keptOf(loadArchives(w.env), [HAND]), hosts: [HAND], nets: [] });
  return { w, url, sign, start, cancel, revoke, list, status, said, yes };
};
const file = (w: World) => path.join(w.env.STROM_CONFIG_DIR!, "archives.json");
const text = (w: World) => (fs.existsSync(file(w)) ? fs.readFileSync(file(w), "utf8") : "");
const kept = (w: World) => (fs.existsSync(file(w)) ? (readJsonFile(file(w)).archives[HAND] ?? {}) : {});
/** The request as if it were asked (and its last change made) so long ago. */
const older = (w: World, ms: number) => {
  const a = readJsonFile(signFile(w.env)) as Record<string, string>;
  for (const k of ["asked", "at"]) if (a[k]) a[k] = new Date(Date.parse(a[k]!) - ms).toISOString();
  fs.writeFileSync(signFile(w.env), JSON.stringify(a));
};

test("asked from the app: 202, the request alone kept; /status says each state it comes to, signed only by the person's window; taken back at once", opts, async () => {
  const { w, start, cancel, revoke, list, status, said, yes } = await setUp();
  const first = await list();
  assert.equal(item(first, HAND).signable, true);
  assert.equal("sign" in (await status()).archives, false, "none asked: nothing said");

  // waiting → opened → signed
  const a = await start();
  assert.equal(a.status, 202, a.text);
  assert.deepEqual(Object.keys(a.body).sort(), ["host", "req", "until"]);
  const ask = readAsk(w.env)!;
  assert.deepEqual([a.body.host, a.body.req, Date.parse(a.body.until) - Date.parse(ask.asked)], [HAND, ask.req, SIGN_ANSWER_MS]);
  assert.equal(ask.tree, Tree.open(w.cwd, w.env).config.id);
  assert.equal(kept(w).signed, undefined);
  assert.deepEqual(await said(), { req: ask.req, key: HAND, state: "waiting", at: ask.asked });
  assert.equal(openAsk(w.env, ask.req), "waiting");
  assert.equal((await said()).opened, true);
  assert.equal(yes(ask.req), "signed");
  // its tasks are not gone through yet (spec 211): the window still open, then signed with how many the agent takes
  assert.deepEqual([(await said()).state, (await said()).opened], ["waiting", true]);
  requeuedAsk(w.env, ask.req, 2);
  assert.deepEqual([(await said()).state, (await said()).requeued], ["signed", 2]);
  const signed = item(await list(), HAND);
  assert.equal(signed.route, "signed");
  assert.equal(signed.signable, undefined);
  // what it ended in is not changed by calling it off
  assert.deepEqual((await cancel(ask.req)).body, { state: "signed" });
  // signed already: nothing to ask
  const none = await start();
  assert.deepEqual([none.status, none.body.code, none.body.item.key, none.body.item.route], [409, "archives.sign.none", HAND, "signed"]);

  // taken back: at once, the row and the list's print as the next GET has them; nothing signed: the same again
  const back = await revoke();
  assert.equal(back.status, 200, back.text);
  assert.deepEqual([Object.keys(back.body).sort(), back.body.returned], [["item", "returned", "rev"], 0]);
  assert.deepEqual([back.body.item.route, back.body.item.signable, kept(w).signed], ["manual", true, undefined]);
  const now = await list();
  assert.deepEqual([now.rev, item(now, HAND)], [back.body.rev, back.body.item]);
  const again = await revoke();
  assert.deepEqual([again.status, again.body], [200, back.body]);

  // declined; called off; a new request ends the one before; not opened; not answered
  const b = (await start()).body.req;
  openAsk(w.env, b);
  declineAsk(w.env, b);
  assert.equal((await said()).state, "declined");
  const c = (await start()).body.req;
  assert.deepEqual((await cancel(c)).body, { state: "cancelled" });
  assert.deepEqual([(await said()).req, (await said()).state], [c, "cancelled"]);
  assert.deepEqual((await cancel("0000-unknown")).body, { state: "cancelled" });
  const d = (await start()).body.req;
  const e = (await start()).body.req;
  assert.notEqual(d, e);
  assert.equal(openAsk(w.env, d), "cancelled");
  assert.equal((await said()).req, e);
  older(w, SIGN_OPEN_MS + 1000);
  assert.equal((await said()).state, "not-opened");
  const f = (await start()).body.req;
  openAsk(w.env, f);
  older(w, SIGN_ANSWER_MS + 1000);
  assert.equal((await said()).state, "timeout");
  assert.notEqual(yes(f), "signed");
  assert.equal(kept(w).signed, undefined);
  // taken back while a request waits: over with it
  const g = (await start()).body.req;
  openAsk(w.env, g);
  await revoke();
  assert.equal((await said()).state, "cancelled");
  assert.notEqual(yes(g), "signed");
});

test("the errors of the request (§6.5): its body, an archive not here, one there is nothing to sign for, a program, a device; no command, nothing written", opts, async () => {
  const { w, url, sign, start, revoke } = await setUp();
  const was = text(w);
  for (const body of [{}, { key: HAND }, { key: HAND, do: "sign" }, { key: HAND, do: "yes" }, { key: HAND, do: "start", yes: true }, { key: HAND, do: "start", req: "12345678" }, { key: HAND, do: "cancel" }, { key: HAND, do: "cancel", req: "x" }, { key: HAND, do: "cancel", req: 12345678 }, { key: "--help", do: "start" }, { key: 1, do: "start" }]) {
    const no = await sign(body);
    assert.deepEqual([no.status, no.body.code], [400, "archives.body"], JSON.stringify(body));
  }
  const nowhere = await start("nikde.example");
  assert.deepEqual([nowhere.status, nowhere.body.code], [404, "archives.unknown"]);
  // its images go another way already; nothing at all goes from it
  for (const key of ["lhotka", "zavrena.example"]) {
    const no = await start(key);
    assert.deepEqual([no.status, no.body.code, no.body.item.key], [409, "archives.sign.none", key]);
  }
  for (const body of [{ key: HAND, do: "start" }, { key: HAND, do: "cancel", req: "7f3c9a10-5d1e" }]) {
    const curl = await sign(body, program);
    assert.deepEqual([curl.status, curl.body.code, curl.body.reason, curl.body.command], [403, "archives.sign.raise", "browser", undefined]);
    const far = await sign(body, device);
    assert.deepEqual([far.status, far.body.code, far.body.action, far.body.command], [403, "device.computer-only", "archives.sign", undefined]);
  }
  // taking back what is not signed: nothing written; that it may be signed for only to the person's own browser
  for (const [headers, signable] of [[device, undefined], [program, undefined], [undefined, true]] as const) {
    const back = await revoke(HAND, headers);
    assert.deepEqual([back.status, back.body.item.key, back.body.item.signable], [200, HAND, signable]);
  }
  for (const body of [{}, { key: HAND, yes: true }, { key: "-x" }]) assert.equal((await request("POST", `${url}/archives/revoke`, body)).body.code, "archives.body");
  assert.equal((await revoke("nikde.example")).status, 404);
  assert.equal(fs.existsSync(signFile(w.env)), false);
  assert.equal(text(w), was);

  // settings that cannot be read: said with their file, nothing written over them
  fs.writeFileSync(file(w), "{ broken");
  for (const no of [await start(), await revoke()]) assert.deepEqual([no.status, no.body.code, no.body.file], [409, "archives.settings", file(w)]);
  assert.equal(text(w), "{ broken");
});

test("an archive of Strom: no request, nothing said", opts, async () => {
  const { sign, revoke, status } = await setUp({ archive: true });
  for (const no of [await sign({ key: HAND, do: "start" }), await sign({ key: HAND, do: "cancel", req: "7f3c9a10-5d1e" }), await revoke()]) assert.deepEqual([no.status, no.body.code, typeof no.body.reasonCode], [409, "archives.archive", "string"]);
  assert.equal((await status()).archives, undefined);
});

test("the request in /status: in the part's rev, never in the list's; to the person's browser alone, never a device or a program", opts, async () => {
  const { url, start, cancel, status, list, w } = await setUp();
  const rev = (await list()).rev;
  const part = async (headers?: Record<string, string>) => (await request("GET", `${url}/status/archives`, undefined, headers)).body;
  const lite = async () => (await status("?poll=1&parts=1")).parts.archives;
  const quiet = await lite();
  assert.equal((await part()).rev, quiet);
  const req = (await start()).body.req;
  const asked = await lite();
  assert.notEqual(asked, quiet, "the app asks for the part again");
  const p = await part();
  assert.deepEqual([p.rev, p.archives.sign.req, p.archives.sign.state], [asked, req, "waiting"]);
  assert.equal((await list()).rev, rev, "the list is the same");
  assert.deepEqual([(await status()).archives.rev, p.archives.rev], [rev, rev]);
  openAsk(w.env, req);
  assert.notEqual(await lite(), asked);
  for (const headers of [device, program]) {
    assert.equal((await status("", headers)).archives?.sign, undefined);
    assert.equal((await part(headers)).archives?.sign, undefined);
  }
  await cancel(req);
  assert.equal((await part()).archives.sign.state, "cancelled");
});

test("nothing around it: no word of it in live.log, in what waits, in the queue, in the commands; the commands behind it are the app's alone and sign nothing", opts, async () => {
  const { w, url, start, status, revoke } = await setUp();
  const before = await status();
  const req = (await start()).body.req;
  openAsk(w.env, req);
  await start("lhotka");
  await start("nikde.example");
  const now = await status();
  for (const k of ["waiting", "queue", "books", "browser", "features"]) assert.deepEqual(now[k], before[k], k);
  assert.deepEqual(now.features.filter((f: string) => /^archives\.|signable/u.test(f)), ["archives.app", "archives.device", "archives.sign.scope"], "what a signature covers, never that there may be one");
  await revoke();
  const words = /archives (?:ask|revoke|sign)|archives\.sign|podpis|podeps|\bsign(?:ed|ature)?\b|\/archives\//iu;
  assert.doesNotMatch(fs.readFileSync(path.join(w.cwd, ".strom", "live.log"), "utf8"), words);
  assert.doesNotMatch((await request("GET", `${url}/log`)).text, words);
  const commands = (await w.ok(["commands", "--json"])).out;
  assert.doesNotMatch(commands, /archives (?:ask|revoke)/u);
  assert.doesNotMatch((await w.ok(["help"])).out, /archives (?:ask|revoke)/u);

  const was = text(w);
  const asked = fs.readFileSync(signFile(w.env), "utf8");
  for (const env of [{}, { CLAUDECODE: "1" }, { STROM_FOR_APP: "1", CLAUDECODE: "1" }] as Record<string, string>[])
    for (const c of ["ask", "revoke"]) assert.equal((await w.run(["archives", c, HAND], { env })).code, 2, `${c} ${JSON.stringify(env)}`);
  assert.equal(text(w), was);
  assert.equal(fs.readFileSync(signFile(w.env), "utf8"), asked);
  // with the app's own mark a yes is refused all the same (what the bridge runs signs nothing)
  await start();
  const mine = readAsk(w.env)!.req;
  openAsk(w.env, mine);
  for (const mark of [{ STROM_FOR_APP: "1" }, { CLAUDECODE: "1" }, { STROM_NONINTERACTIVE: "1" }, { STROM_TEST_ANCESTRY: "zsh,claude" }]) {
    try {
      writeSigned({ ...w.env, ...mark }, { req: mine, seen: keptOf(loadArchives(w.env), [HAND]), hosts: [HAND], nets: [] });
    } catch {
      // refused: whichever way it is said, nothing is written
    }
    assert.equal(kept(w).signed, undefined, JSON.stringify(mark));
  }
});
