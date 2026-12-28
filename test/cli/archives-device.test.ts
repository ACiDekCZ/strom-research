// The archives for a device of the home network, through the real gateway (spec 206 V5, §9.1): it reads the list and the
// ways, makes them stricter and takes a signature back; it makes nothing milder, never asks for a signature nor calls
// the request off, opens no window by a link — and is never told which archive may be signed for, that a request waits
// or a file of this computer. And the guard of all of it: no route the app calls, from the app, a program or a device,
// ever writes a signature, even with the person's question open.

import { after, afterEach, before, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { World, hasGit, readJsonFile, until } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { archivesWorld, browser, device, item, request, SIGN_WORDS } from "../archives-app.ts";
import { devicesOn, pairDevice } from "../paired-device.ts";
import { openAsk, readAsk, signFile, startAsk, writeSigned } from "../../src/core/archivesign.ts";
import { signBasis } from "../../src/core/signed.ts";
import { keptOf, knownTerms, loadArchives } from "../../src/core/terms.ts";
import { Tree } from "../../src/core/tree.ts";

const made: World[] = [];
const sites: (() => Promise<void>)[] = [];
let clock: ReturnType<typeof fixedClock>;
before(() => void (clock = fixedClock()));
after(() => clock.stop());
afterEach(async () => {
  for (const w of made.splice(0)) {
    await w.run(["phone", "off"]);
    await w.run(["live", "stop"]);
    w.cleanup();
  }
  for (const close of sites.splice(0)) await close();
});

const opts = { skip: !hasGit || process.platform === "win32", timeout: 300_000 };
const HAND = "rucni.example";
const file = (w: World) => path.join(w.env.STROM_CONFIG_DIR!, "archives.json");
const text = (w: World) => (fs.existsSync(file(w)) ? fs.readFileSync(file(w), "utf8") : "");

const setUp = async (o: { paired?: boolean } = {}) => {
  const w = new World();
  made.push(w);
  let origin = "";
  const { url } = await archivesWorld(w, clock.env, {
    before: async () => {
      if (!o.paired) return;
      const site = await devicesOn(w);
      sites.push(site.close);
      origin = site.origin;
    },
  });
  w.env.STROM_TEST_ANCESTRY = "";
  const tree = Tree.open(w.cwd, w.env).config.id;
  const b = signBasis(knownTerms(w.env), HAND)!;
  const ask = () => startAsk(w.env, { key: HAND, host: HAND, tree, terms: b.basis.terms, hosts: b.hosts, seen: keptOf(loadArchives(w.env), b.hosts) })!.req;
  // as the person's own window writes it (the window itself: archives-sign-window.test.ts)
  const sign = () => {
    const req = ask();
    openAsk(w.env, req);
    assert.equal(writeSigned(w.env, { req, seen: keptOf(loadArchives(w.env), b.hosts), hosts: b.hosts, nets: [] }), "signed");
  };
  return { w, url, tree, ask, sign, phone: o.paired ? await pairDevice(url, origin) : undefined! };
};

test("through the gateway: the list without what is the computer's, stricter yes, milder no, a signature taken back; never one asked for, called off or opened by a link", opts, async () => {
  const { w, url, tree, ask, sign, phone } = await setUp({ paired: true });
  const SECRET = /signable|"sign"|archives\.json|do=sign/u;
  const quiet = (what: string, said: string) => {
    for (const words of [SECRET, SIGN_WORDS]) assert.doesNotMatch(said, words, `${what}: ${words.exec(said)?.[0]}`);
  };

  // read: the same rows as the app on the computer, a signature's doors aside; the request that waits is not said
  const req = ask();
  const mine = await request("GET", `${url}/archives`);
  assert.equal(item(mine.body, HAND).signable, true);
  assert.equal((await request("GET", `${url}/status`)).body.archives.sign.req, req);
  const list = await phone.x("GET", "archives");
  assert.equal(list.status, 200, list.text);
  quiet("archives", list.text);
  assert.deepEqual(list.body.items, mine.body.items.map(({ signable: _s, ...i }: Record<string, unknown>) => i));
  assert.equal(list.body.rev, mine.body.rev);
  const status = await phone.x("GET", "status");
  assert.equal(status.body.archives.rev, mine.body.rev);
  quiet("status", status.text);
  assert.ok(!status.text.includes(req));
  const part = await phone.x("GET", "status/archives");
  assert.equal(part.body.archives.rev, mine.body.rev);
  quiet("status/archives", part.text);
  for (const [p, q] of [["log"], ...["cs", "en", "de", "pl"].map((lang) => ["whats-new", { lang }])] as [string, Record<string, string>?][]) {
    const got = await phone.x("GET", p, undefined, q);
    assert.equal(got.status, 200, `${p}: ${got.text}`);
    quiet(p, got.text);
  }
  const stream = await phone.follow();
  await until("the hello", () => stream.events.length > 0, { ms: 30_000 });

  // the request to sign: neither made nor called off, whatever its shape; the one that waits stays as it is
  const was = text(w);
  const waits = fs.readFileSync(signFile(w.env), "utf8");
  for (const [p, b] of [["archives/sign", { key: HAND, do: "start" }], ["archives/sign", { key: HAND, do: "cancel", req }], ["archives/sign", {}], ["archives/sign/", { key: HAND, do: "start" }], ["archives/ask", { key: HAND }], ["archives/route/sign", { key: HAND }]] as const) {
    const no = await phone.x("POST", p, b);
    assert.ok([400, 403].includes(no.status), `${p}: ${no.status} ${no.text}`);
    if (p === "archives/sign") assert.deepEqual([no.status, no.body.code, no.body.action], [403, "device.computer-only", "archives.sign"]);
    quiet(p, no.text);
  }
  // a link: refused before anything is started
  for (const l of [`archive?tree=${tree}&host=${HAND}&do=sign&req=${req}`, `archive?tree=${tree}&host=${HAND}`]) {
    const no = await phone.x("POST", "device/agent", { link: `strom-research://${l}` });
    assert.ok([400, 403].includes(no.status) && /^device\.(?:computer-only|link)$/u.test(no.body.code), `${l}: ${no.status} ${no.text}`);
  }
  const open = path.join(w.cwd, ".strom", "open");
  assert.deepEqual(fs.existsSync(open) ? fs.readdirSync(open) : [], [], "no window opened");
  assert.equal(fs.readFileSync(signFile(w.env), "utf8"), waits);
  assert.equal(text(w), was);

  // stricter: yes; milder: the bridge says why not, nothing written
  const route = (key: string, to: string) => phone.x("POST", "archives/route", { key, route: to });
  const strict = await route("lhotka", "manual");
  assert.deepEqual([strict.status, strict.body.item.route], [200, "manual"], strict.text);
  const kept = text(w);
  for (const to of ["slow", "browser", "default"]) {
    const no = await route("lhotka", to);
    assert.deepEqual([no.status, no.body.code, no.body.reason], [403, "archives.raise", "device"], to);
  }
  const never = await route(HAND, "browser");
  assert.deepEqual([never.status, never.body.code, never.body.item.key], [409, "archives.not-allowed", HAND]);
  quiet("not allowed", never.text);
  assert.equal(text(w), kept);
  const common = await phone.x("POST", "archives/common", { value: "manual" });
  assert.deepEqual([common.status, common.body.common], [200, "manual"], common.text);
  const raise = await phone.x("POST", "archives/common", { value: "auto" });
  assert.deepEqual([raise.status, raise.body.code, raise.body.reason], [403, "archives.raise", "device"]);

  // signed by the person: said to the device as it is; taken back from it at once, that it may be signed for unsaid
  sign();
  const now = await phone.x("GET", "archives");
  assert.ok(item(now.body, HAND).signed, now.text);
  quiet("signed", now.text);
  const back = await phone.x("POST", "archives/revoke", { key: HAND });
  assert.deepEqual([back.status, back.body.item.key, back.body.item.signed], [200, HAND, undefined], back.text);
  quiet("revoke", back.text);
  assert.doesNotMatch(text(w), /signed/u);

  // the settings that cannot be read: said, no file of this computer
  fs.writeFileSync(file(w), "{");
  const broken = await route("lhotka", "manual");
  assert.deepEqual([broken.status, broken.body.code], [409, "archives.settings"], broken.text);
  quiet("settings", broken.text);
  assert.ok(!broken.text.includes(w.env.STROM_CONFIG_DIR!), broken.text);

  // what the stream told of all that
  quiet("events", JSON.stringify(stream.events));
  stream.close();
});

type Route = { method: string; route: string; example: string; body?: Record<string, unknown>; gateway?: true };
const ROUTES = (JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "fixtures", "app-routes.json"), "utf8")) as { routes: Route[] }).routes;

const PEOPLE: [string, Record<string, string>][] = [["the app", browser], ["a program", {}], ["a device", device]];
/** No signature of any archive, nor what becomes of one: in the settings, in the request. */
const unsigned = (w: World, what: string) => {
  const hosts = fs.existsSync(file(w)) ? (readJsonFile(file(w)).archives as Record<string, Record<string, unknown>>) : {};
  for (const [h, r] of Object.entries(hosts)) for (const k of ["signed", "paused", "lapsed"]) assert.equal(r[k], undefined, `${what}: ${h} ${k}`);
  assert.notEqual(readAsk(w.env)?.state, "signed", what);
};

test("the bridge never signs: every route the app calls, from the app, a program and a device, the request waiting with the person's question open", opts, async () => {
  // (a bridge told to end answers no more: last)
  const all = ROUTES.filter((r) => !r.gateway && !(r.route === "live" && r.body?.do === "stop"));
  assert.ok(all.length > 200 && all.some((r) => r.route === "archives/sign"), String(all.length));
  // each asks a research of its own: the commands of one wait for each other
  await Promise.all(PEOPLE.map(async ([who, headers]) => {
    const { w, url, ask } = await setUp();
    // the strongest it gets: one word of the person is missing
    openAsk(w.env, ask());
    const queue = [...all];
    let answered = 0;
    const one = async () => {
      for (let r = queue.shift(); r; r = queue.shift()) {
        const what = `${who}: ${r.method} ${r.route}`;
        // the body as the app sends it, the archive and a request named where a route of the archives takes them
        const cancels = r.route === "archives/sign" && r.body?.do === "cancel";
        const body = r.body && r.route.startsWith("archives/") ? { key: HAND, ...(cancels ? { req: "00000000-0000-4000-8000-000000000000" } : {}), ...r.body } : r.body;
        assert.ok((await fetchStatus(r.method, `${url}/${r.example}`, body, headers)) >= 200, what);
        answered++;
        unsigned(w, what);
      }
    };
    await Promise.all(Array.from({ length: 4 }, one));
    assert.equal(answered, all.length);
    assert.equal(await fetchStatus("POST", `${url}/live`, { do: "stop" }, browser), 202);
    unsigned(w, `${who}: the bridge ended`);
  }));
});

test("the bridge never signs: a word, a key or a header that only looks like a yes is refused in every route of the archives", opts, async () => {
  const { w, url, ask } = await setUp();
  const req = ask();
  openAsk(w.env, req);
  const yes: Record<string, unknown>[] = [
    ...["sign", "yes", "open", "signed", "accept"].map((d) => ({ key: HAND, do: d, req })),
    { key: HAND, do: "start", yes: true },
    { key: HAND, do: "start", signed: true },
    { key: HAND, route: "signed" },
    { key: HAND, route: "browser", signed: { at: "2026-12-01T10:00:00Z" } },
    { value: "signed" },
  ];
  for (const [who, headers] of [...PEOPLE, ["a window's marks", { ...browser, "X-Strom-Sign": "yes", "X-Strom-TTY": "1", Cookie: `sign=${req}` }]] as [string, Record<string, string>][])
    for (const p of ["route", "common", "sign", "revoke"])
      for (const b of yes) {
        const got = await fetchStatus("POST", `${url}/archives/${p}`, b, headers);
        assert.ok(got === 400 || got === 403, `${who}: ${p} ${JSON.stringify(b)}: ${got}`);
      }
  unsigned(w, "what looks like a yes");
  assert.equal(readAsk(w.env)?.state, "waiting", "still the person's to answer");
});

/** The status alone: an answer need not be JSON (a file, a page, a stream — closed once it began). */
function fetchStatus(method: string, url: string, body: unknown, headers: Record<string, string>): Promise<number> {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? undefined : JSON.stringify(body);
    const req = http.request(url, { method, agent: false, headers: { Origin: "https://beta.stromapp.info", ...headers, ...(data !== undefined ? { "Content-Type": "application/json", "Content-Length": String(Buffer.byteLength(data)) } : {}) } }, (res) => {
      resolve(res.statusCode ?? 0);
      if (/event-stream/.test(String(res.headers["content-type"]))) res.destroy();
      else res.resume();
    });
    req.on("error", reject);
    req.end(data);
  });
}
