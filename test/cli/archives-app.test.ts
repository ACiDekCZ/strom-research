// The archives in the Strom app (spec 206 K1.1, K2): the sum in /status and GET /archives of the bridge — the same
// print, a change from the terminal seen by it, what may be signed for said to the person's own browser alone, nothing
// of a signature anywhere else, none for a device of the home network nor in an archive.

import { after, afterEach, before, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";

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
const app = { Origin: "https://beta.stromapp.info" };
/** A page's fetch in a browser says so (Sec-Fetch-Mode: cors): the Strom app on this computer. */
const browser = { "Sec-Fetch-Mode": "cors", "Sec-Fetch-Site": "cross-site" };
const device = { ...browser, "X-Strom-Device": "dv_0123456789abcdef" };

function request(method: string, url: string, body?: unknown, headers: Record<string, string> = browser): Promise<{ status: number; body: any; text: string; headers: http.IncomingHttpHeaders }> {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? undefined : Buffer.from(JSON.stringify(body));
    const req = http.request(url, { agent: false, method, headers: { ...app, ...headers, ...(data ? { "Content-Type": "application/json", "Content-Length": String(data.length) } : {}) } }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", (d) => (text += d));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, body: JSON.parse(text), text, headers: res.headers }));
    });
    req.on("error", reject);
    req.end(data);
  });
}

const quote = "Snímky slouží ke studiu.";
const said = { quote, terms: "https://www.lhotka.example/podminky", checked: "2026-11-04" };
const LIST = [
  { host: "www.lhotka.example", name: "Archiv Lhotka", archive: "lhotka", level: "restricted", ...said },
  { host: "snimky.lhotka.example", name: "Archiv Lhotka (snímky)", archive: "lhotka", level: "restricted", ...said },
  { host: "vesela.example", name: "Archiv Veselá Lhota", level: "restricted", browserOnly: true, ...said },
  { host: "rucni.example", name: "Archiv Ruční Lhota", level: "manual", refuses: { all: true }, ...said, quote: "Stahování programem jen s písemným souhlasem archivu." },
  { host: "zavrena.example", name: "Archiv Zavřená Lhota", level: "forbidden", ...said },
];

/** Lhotákovi with a stand-in Claude Code, its browser connected, a book at the archive Lhotka and its task. */
async function setUp(o: { archive?: boolean; browser?: false } = {}): Promise<{ w: World; url: string }> {
  const w = new World();
  made.push(w);
  Object.assign(w.env, clock.env, { STROM_LIVE_POLL_MS: "150", STROM_AGENT: "claude" });
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  w.env.STROM_ARCHIVES_FILE = path.join(w.dir, "archives-list.json");
  fs.writeFileSync(w.env.STROM_ARCHIVES_FILE, JSON.stringify({ archives: LIST }));
  await w.ok(["recordset", "add", "Lhota N 1784–1820", "--kinds", "baptism", "--url", "https://www.lhotka.example/kniha/1"]);
  await w.ok(["task", "add", "Křest Jana Lhotáka", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]);
  const home = w.env.HOME ?? w.home;
  const profile = process.platform === "darwin" ? path.join(home, "Library", "Application Support", "Google", "Chrome") : path.join(home, ".config", "google-chrome");
  fs.mkdirSync(path.join(profile, "Default", "Extensions", ...(o.browser === false ? [] : ["fcoeoabgfenejglbffodgkkbkcdhcgfn"])), { recursive: true });
  if (o.archive) await w.ok(["mode", "archive"], { tty: true, answers: ["a"] });
  await w.ok(["live", "start", "--json"]);
  return { w, url: (JSON.parse(fs.readFileSync(path.join(w.cwd, ".strom", "live.json"), "utf8")) as { url: string }).url };
}
const item = (list: any, key: string) => list.items.find((i: { key: string }) => i.key === key);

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
  assert.doesNotMatch(status.text, /signable|archives\.app|archives\.device|"sign"/u);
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
  // a device of the home network: not at all
  const dev = await request("GET", `${again}/archives`, undefined, device);
  assert.deepEqual([dev.status, dev.body.code, dev.body.action], [403, "device.computer-only", "archives"]);
});

test("an archive has no archives to ask: no sum in /status, 409 archives.archive", opts, async () => {
  const { url } = await setUp({ archive: true });
  assert.equal((await request("GET", `${url}/status`)).body.archives, undefined);
  const r = await request("GET", `${url}/archives`);
  assert.deepEqual([r.status, r.body.code, r.body.reasonCode], [409, "archives.archive", "archive"]);
});
