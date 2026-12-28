// An archive that restricts automation and nobody decided for (spec 205 K1, K3): strom goes there by itself, nobody is
// asked — slowly at a person's pace, else through the browser of an agent strom keeps, else by hand: the first way the
// archive and its connector allow. The default is reckoned each time, never written or said as the person's permission;
// the person's decision comes before it, what is by hand or closed stays so. One setting for them all (archive.way):
// stricter by anyone, milder by the person alone. A question an older strom left goes, its tasks are back in the queue.
// (what strom does where it asks — archive.way ask — is in archive-decide, archive-terms, archive-wait: as before)

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import type { AddressInfo } from "node:net";
import { World, fakeConnector, readJsonFile } from "../helpers.ts";
import { archive, netFile, opts, pauses, robotsReadToday } from "./connectors.helpers.ts";
import * as terms from "../../src/core/terms.ts";
import { HUMAN_PACE } from "../../src/core/net.ts";

type Way = { way: string; why: string };
type Level = terms.ArchiveLevel & { auto?: Way };

const imgHits = (hits: string[]) => hits.filter((h) => h.startsWith("/img/"));
const store = (w: World) => {
  const f = path.join(w.env.STROM_CONFIG_DIR!, "archives.json");
  return fs.existsSync(f) ? readJsonFile(f) : { archives: {}, pending: [] };
};
const setConfig = (w: World, change: Record<string, unknown>) => {
  const f = path.join(w.env.STROM_CONFIG_DIR!, "config.json");
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, JSON.stringify({ ...(fs.existsSync(f) ? readJsonFile(f) : {}), ...change }));
};

/** A test's own list of archives' terms. */
function list(w: World, archives: Record<string, unknown>[]): void {
  const file = path.join(w.dir, "archives-list.json");
  fs.writeFileSync(file, JSON.stringify({ archives: archives.map((a) => ({ name: String(a.host), checked: "2026-12-01", ...a })) }));
  w.env.STROM_ARCHIVES_FILE = file;
}

/** Claude in Chrome in the HOME's Chrome profile. */
function extension(home: string): void {
  const dir =
    process.platform === "darwin"
      ? path.join(home, "Library", "Application Support", "Google", "Chrome")
      : process.platform === "win32"
        ? path.join(home, "AppData", "Local", "Google", "Chrome", "User Data")
        : path.join(home, ".config", "google-chrome");
  fs.mkdirSync(path.join(dir, "Default", "Extensions", "fcoeoabgfenejglbffodgkkbkcdhcgfn"), { recursive: true });
}

const connector = (host: string, more: Record<string, unknown> = {}) => ({
  name: "lhota",
  manifest: { title: "Archiv Lhota", hosts: [host], policy: { automation: "restricted" }, can: ["find", "list", "locate", "fetch"], ...more },
}) as unknown as terms.ConnectorLike;

test("the default way, branch by branch: slowly, else through the browser where an agent strom keeps has one, else by hand — each with its reason; the person's decision before it; by hand and closed archives without one", opts, async () => {
  const w = new World();
  const tree = await w.withTree("Lhotákovi");
  try {
    const at = (host: string, c?: terms.ConnectorLike, env: Record<string, string> = {}) => terms.archiveLevel({ ...w.env, ...env }, { url: `https://${host}/`, readOnly: true, ...(c ? { connector: c } : {}) }) as Level;
    const auto = (host: string, c?: terms.ConnectorLike, env: Record<string, string> = {}) => at(host, c, env).auto;
    const claude = { STROM_AGENT: "claude", CLAUDECODE: "1" };
    list(w, [
      { host: "slow.example.org", level: "restricted" },
      { host: "shut.example.org", level: "restricted", browserOnly: true },
      { host: "asks.example.org", level: "restricted", byDefault: { way: "manual", why: "consent", says: "only with the archive's consent" } },
      { host: "noai.example.org", level: "restricted", byDefault: { way: "manual", why: "ai", says: "User-agent: GPTBot · Disallow: /" } },
      { host: "hand.example.org", level: "manual" },
      { host: "never.example.org", level: "forbidden" },
    ]);

    assert.deepEqual(auto("slow.example.org", connector("slow.example.org")), { way: "slow", why: "default" });
    // a connector that goes through the browser only: with the agent's browser here, else by hand
    const pages = connector("slow.example.org", { routes: ["browser"], browser: { pages: true } });
    assert.deepEqual(auto("slow.example.org", pages, claude), { way: "manual", why: "no-browser" });
    assert.deepEqual(auto("shut.example.org", undefined, claude), { way: "manual", why: "no-browser" });
    assert.deepEqual(auto("shut.example.org", undefined, { STROM_AGENT: "grok" }), { way: "manual", why: "no-browser" });
    extension(w.env.HOME!);
    assert.deepEqual(auto("slow.example.org", pages, claude), { way: "browser", why: "default" });
    assert.deepEqual(auto("shut.example.org", undefined, claude), { way: "browser", why: "default" });
    assert.deepEqual(auto("shut.example.org", undefined, { STROM_AGENT: "grok" }), { way: "manual", why: "no-browser" }, "an agent whose browser strom does not keep");
    // the whole site kept off every tool; the archive's own consent; AI tools kept off by name
    // (the paths a site is kept off are read from the list strom ships alone, never a test's: one of its archives)
    const { STROM_ARCHIVES_FILE: listed, ...shipped } = w.env;
    assert.ok(listed);
    const walled = terms.archiveLevel({ ...shipped, ...claude }, { url: "https://images.soalitomerice.cz/", readOnly: true }) as Level;
    assert.deepEqual([walled.level, walled.auto], ["restricted", { way: "manual", why: "closed" }]);
    for (const c of [undefined, connector("asks.example.org")]) assert.deepEqual(auto("asks.example.org", c, claude), { way: "manual", why: "consent" });
    assert.deepEqual(auto("noai.example.org", connector("noai.example.org"), claude), { way: "manual", why: "ai" });
    // robots.txt as strom read it, AI agents kept off by name
    const net = path.join(w.dir, "net");
    fs.mkdirSync(net);
    fs.writeFileSync(path.join(net, "slow.example.org.json"), JSON.stringify({ recent: [], robots: { at: Date.now(), status: 200, groups: [], ai: ["GPTBot"] } }));
    assert.deepEqual((terms.archiveLevel(w.env, { url: "https://slow.example.org/", readOnly: true, connector: connector("slow.example.org"), net }) as Level).auto, { way: "manual", why: "ai" });
    // nothing to decide by default: by hand by its terms, closed, open
    for (const h of ["hand.example.org", "never.example.org"]) assert.equal(auto(h, connector(h)), undefined, h);
    const open = terms.archiveLevel(shipped, { url: "https://www.landeshauptarchiv.de/", readOnly: true }) as Level;
    assert.deepEqual([open.level, open.auto], ["allowed", undefined]);
    // a connector nobody confirmed that reads its archive as allowed: no milder than a person's pace
    const claims = at("new.example.org", connector("new.example.org", { policy: { automation: "allowed" } }));
    assert.deepEqual(claims.auto, { way: "slow", why: "default" });
    assert.deepEqual(terms.allows(claims, "images", "direct"), { ok: true, human: true });
    assert.equal(terms.allows(at("hand.example.org", connector("hand.example.org"), claude), "images", "browser").ok, false);

    // a permission never comes of it, and what may go is a person's pace
    const slow = at("slow.example.org", connector("slow.example.org"));
    assert.equal(slow.permission, undefined);
    assert.deepEqual(terms.allows(slow, "images", "direct"), { ok: true, human: true });
    assert.equal(terms.allows(slow, "images", "browser").ok, false, "the default way alone: slowly is not the browser");
    const shut = at("shut.example.org", undefined, claude);
    assert.equal(terms.allows(shut, "images", "browser").ok, true);
    assert.equal(terms.allows(shut, "images", "direct").ok, false);

    // the person's decision before it, by hand too
    for (const way of ["manual", "browser", "slow"] as const) {
      assert.ok(terms.grantWay(w.env, ["slow.example.org"], way, { by: "terminal" }));
      const a = at("slow.example.org", connector("slow.example.org"), claude);
      assert.deepEqual([a.permission, a.auto], [way, undefined], way);
    }
    // …and for an archive by hand by default the person may decide otherwise, as before
    assert.ok(terms.grantWay(w.env, ["noai.example.org"], "slow", { by: "terminal" }));
    assert.equal(terms.allows(at("noai.example.org", connector("noai.example.org")), "images", "direct").ok, true);

    // the setting for them all
    setConfig(w, { archiveWay: "manual" });
    assert.deepEqual(auto("shut.example.org", undefined, claude), { way: "manual", why: "setting" });
    assert.equal(at("slow.example.org", connector("slow.example.org")).permission, "slow", "the person's decision stays");
    setConfig(w, { archiveWay: "ask" });
    assert.equal(auto("shut.example.org", undefined, claude), undefined, "asked, as before");
    assert.ok(tree);
  } finally {
    w.cleanup();
  }
});

test("SOA Praha (eBadatelna) stays by hand: neither slowly, nor the agent's browser, nor any decision — the list strom ships", opts, async () => {
  const w = new World();
  await w.withTree("Lhotákovi");
  try {
    extension(w.env.HOME!);
    const env = { ...w.env, STROM_AGENT: "claude", CLAUDECODE: "1" };
    const host = "ebadatelna.soapraha.cz";
    for (const c of [undefined, connector(host), connector(host, { routes: ["browser"], browser: { pages: true } })]) {
      const a = terms.archiveLevel(env, { url: `https://${host}/d/1/2`, readOnly: true, ...(c ? { connector: c } : {}) }) as Level;
      assert.equal(a.level, "manual");
      assert.notEqual(a.auto?.way, "browser");
      assert.notEqual(a.auto?.way, "slow");
      for (const route of ["direct", "browser"] as const) assert.equal(terms.allows(a, "images", route).ok, false, route);
    }
    for (const flag of [[], ["--browser"]]) {
      const r = await w.run(["net", "web", "--check", `https://${host}/d/1/2`, ...flag, "--json"], { env: { STROM_AGENT: "claude", CLAUDECODE: "1" } });
      assert.equal(JSON.parse(r.out).allow, false, flag.join());
    }
  } finally {
    w.cleanup();
  }
});

test("strom's list: every archive by hand by default is restricted or unknown, and the words it stands on are in its entry; no default way for one by hand or forbidden", () => {
  const all = readJsonFile(path.join(import.meta.dirname, "..", "..", "assets", "archives.json")).archives as Record<string, any>[];
  const by = all.filter((a) => a.byDefault);
  assert.ok(by.length >= 11, String(by.length));
  for (const a of by) {
    assert.ok(["restricted", "unknown"].includes(a.level), a.host);
    assert.equal(a.byDefault.way, "manual", a.host);
    assert.ok(["consent", "ai", "account"].includes(a.byDefault.why), a.host);
    const rest = JSON.stringify({ ...a, byDefault: undefined });
    assert.ok(rest.includes(JSON.stringify(a.byDefault.says).slice(1, -1)), `${a.host}: its words are in its entry`);
  }
});

test("a restricted archive nobody decided for: the fetch asks nobody and goes slowly — a person's pace and its hour; said once how and where it is changed; never written or said as a permission", opts, async () => {
  const w = new World();
  await w.withTree("Lhotákovi");
  const a = await archive();
  try {
    await fakeConnector(w, "lhota", a.base, { automation: "restricted", terms: `${a.base}/terms` });
    await w.ok(["recordset", "add", "Lhota N 1784–1820", "--kinds", "baptism", "--url", `${a.base}/book/5359`]); // B1
    await w.ok(["fetch", "lhota", "--find", "Lhota"]);
    robotsReadToday(w);
    a.hits.length = 0;
    pauses.length = 0;
    const first = await w.run(["fetch", "lhota", "5359", "--images", "1-2", "--recordset", "B1"]);
    assert.equal(first.code, 0, first.out + first.err);
    assert.deepEqual(imgHits(a.hits), ["/img/5359/1.jpg", "/img/5359/2.jpg"]);
    // (a pause is the pace less the time since the request before it)
    assert.ok(pauses.some((ms) => ms >= HUMAN_PACE.minIntervalMs - 3000), `a person's pace between the images: ${pauses.join(", ")}`);
    const said = /Testovací archiv: snímky[^\n]*výchozí cesta[^\n]*Archivy/gu;
    assert.equal((first.err.match(said) ?? []).length, 1, first.err);
    // the hour of a person's pace used up: no image more, and when it goes on
    const f = netFile(w);
    const now = Date.now();
    const hour = (recent: number[]) => fs.writeFileSync(f, JSON.stringify({ ...readJsonFile(f), recent }));
    hour(Array.from({ length: HUMAN_PACE.perHour }, (_, i) => now - 1000 * (HUMAN_PACE.perHour - i + 20)));
    a.hits.length = 0;
    const full = await w.run(["fetch", "lhota", "5359", "--images", "3", "--recordset", "B1"], { env: { CLAUDECODE: "1" } });
    assert.notEqual(full.code, 0, full.out);
    assert.match(full.err, /at most 120 an hour — 0 left this hour/);
    assert.deepEqual(a.hits, []);
    hour([]);
    // the second time not said again
    const second = await w.run(["fetch", "lhota", "5359", "--images", "3", "--recordset", "B1"]);
    assert.equal(second.code, 0, second.out + second.err);
    assert.doesNotMatch(second.err, /výchozí cesta/u);

    // nothing of it in the person's settings: no way, no question — an older strom reads no permission there
    assert.equal(store(w).archives["127.0.0.1"]?.way, undefined);
    assert.equal(store(w).pending.some((p: { kind: string }) => p.kind === "permission"), false);
    // the lists tell it from a decision
    const l = (await w.ok(["allow", "archive", "--json"])).json;
    assert.equal(l.mode, "auto");
    assert.deepEqual(l.defaults["127.0.0.1"], { way: "slow", why: "default" });
    const row = (await w.ok(["consents", "--json"])).json.archives.find((r: { host: string }) => r.host === "127.0.0.1");
    assert.deepEqual([row.way, row.auto], [undefined, { way: "slow", why: "default" }]);
    assert.match((await w.ok(["allow", "archive"])).out, /127\.0\.0\.1: strom's default, not the person's decision — /);
    assert.match((await w.ok(["task", "add", "Křest", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"])).out, /T0001/);
    assert.match((await w.ok(["brief", "T1"])).out, /archive 127\.0\.0\.1: restricted · strom's default way there, the person decided nothing and is not asked: images slowly/);

    // the person's "by hand" comes before it (an image not here yet)
    a.hits.length = 0;
    await w.ok(["allow", "archive", "lhota", "--way", "manual"], { tty: true });
    assert.equal((await w.run(["fetch", "lhota", "5359", "--images", "4", "--recordset", "B1"])).code, 2);
    assert.deepEqual(imgHits(a.hits), []);
    const by = (await w.ok(["allow", "archive", "--json"])).json;
    assert.equal(by.defaults?.["127.0.0.1"], undefined);
    assert.equal(by.archives["127.0.0.1"].way, "manual");
  } finally {
    w.cleanup();
    await a.close();
  }
});

test("a new connector nobody confirmed that reads its archive as allowed: its images at a person's pace at most, nobody asked; confirmed by the person, as it says", opts, async () => {
  const w = new World();
  await w.withTree("Lhotákovi");
  const a = await archive();
  try {
    await fakeConnector(w, "novy", a.base, { automation: "allowed", pace: { minIntervalMs: 200, source: `${a.base}/api` } }, { confirm: false });
    await w.ok(["recordset", "add", "Lhota N 1784–1820", "--url", `${a.base}/book/5359`]); // B1
    robotsReadToday(w);
    pauses.length = 0;
    const r = await w.run(["fetch", "novy", "5359", "--images", "1-2", "--recordset", "B1"], { env: { CLAUDECODE: "1" } });
    assert.equal(r.code, 0, r.out + r.err);
    assert.ok(pauses.some((ms) => ms >= HUMAN_PACE.minIntervalMs - 3000), `a person's pace: ${pauses.join(", ")}`);
    // an agent reads it in English, with what to tell the user
    assert.match(r.err, /note: the first images of Testovací archiv by strom's default way \([^)]*\) — nobody was asked\. Tell the user once: "/);
    assert.equal(store(w).pending.some((p: { kind: string }) => p.kind === "permission"), false);
    // confirmed: its own reading and pace
    await w.ok(["allow", "archive", "novy", "--accept"], { tty: true });
    pauses.length = 0;
    assert.equal((await w.run(["fetch", "novy", "5359", "--images", "3", "--recordset", "B1"])).code, 0);
    assert.ok(pauses.every((ms) => ms < HUMAN_PACE.minIntervalMs - 3000), pauses.join(", "));
  } finally {
    w.cleanup();
    await a.close();
  }
});

test("robots.txt that keeps AI tools off by name, read just before the first image: no image asked for, by hand; the person's decision opens it as before", opts, async () => {
  const w = new World();
  await w.withTree("Lhotákovi");
  const hits: string[] = [];
  const s = http.createServer((req, res) => {
    hits.push(req.url ?? "");
    if (req.url === "/robots.txt") return void res.end("User-agent: GPTBot\nDisallow: /\n");
    res.writeHead(200, { "content-type": "image/jpeg" }).end(fs.readFileSync(path.join(import.meta.dirname, "..", "fixtures", "images", "s0001.jpg")));
  });
  await new Promise<void>((r) => s.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${(s.address() as AddressInfo).port}`;
  try {
    await fakeConnector(w, "lhota", base, { automation: "restricted", terms: `${base}/terms` });
    await w.ok(["recordset", "add", "Lhota N 1784–1820", "--url", `${base}/book/5359`]); // B1
    hits.length = 0;
    const r = await w.run(["fetch", "lhota", "5359", "--images", "1", "--recordset", "B1"], { env: { CLAUDECODE: "1" } });
    assert.notEqual(r.code, 0, r.out + r.err);
    assert.deepEqual(hits, ["/robots.txt"], "nothing but robots.txt");
    // known now: by hand, nothing asked of the archive nor of the person
    const again = await w.run(["fetch", "lhota", "5359", "--images", "1", "--recordset", "B1"], { env: { CLAUDECODE: "1" } });
    assert.equal(again.code, 2, again.out + again.err);
    assert.match(again.err, /keeps AI tools off by name/);
    assert.deepEqual(hits, ["/robots.txt"]);
    assert.equal(store(w).pending.some((p: { kind: string }) => p.kind === "permission"), false);
  } finally {
    w.cleanup();
    await new Promise((r) => s.close(r));
  }
});

test("archive.way: an agent makes it stricter, never milder; the person alone both — and settings that are not the person's give no default way", opts, async () => {
  const w = new World();
  await w.withTree("Lhotákovi");
  const a = await archive();
  const agent = { env: { CLAUDECODE: "1" }, choice: null };
  try {
    await fakeConnector(w, "lhota", a.base, { automation: "restricted", terms: `${a.base}/terms` });
    await w.ok(["recordset", "add", "Lhota N 1784–1820", "--url", `${a.base}/book/5359`]); // B1
    a.hits.length = 0;
    const way = () => readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json")).archiveWay;
    // settings strom cannot tell as the person's: asked as before, no default way taken from them
    const strange = { ...agent.env, STROM_TEST_V2: "1", STROM_TEST_REAL_HOME: path.join(w.dir, "real home"), STROM_TEST_ANCESTRY: "" };
    assert.equal((await w.run(["fetch", "lhota", "5359", "--images", "1", "--recordset", "B1"], { env: strange, choice: null })).code, 4);
    assert.deepEqual(imgHits(a.hits), []);
    await w.ok(["config", "set", "archive.way", "ask"], agent);
    assert.equal(way(), "ask");
    const asked = await w.run(["fetch", "lhota", "5359", "--images", "1", "--recordset", "B1", "--json"], agent);
    assert.deepEqual([asked.code, asked.json.needs], [4, "permission"], "always ask: as before");
    for (const milder of [["set", "archive.way", "auto"], ["unset", "archive.way"]]) assert.equal((await w.run(["config", ...milder], agent)).code, 4, milder.join(" "));
    await w.ok(["config", "set", "archive.way", "manual"], agent);
    for (const milder of [["set", "archive.way", "ask"], ["set", "archive.way", "auto"], ["unset", "archive.way"]]) assert.equal((await w.run(["config", ...milder], agent)).code, 4, milder.join(" "));
    assert.equal(way(), "manual");
    const hand = await w.run(["fetch", "lhota", "5359", "--images", "1", "--recordset", "B1"], agent);
    assert.equal(hand.code, 2);
    assert.match(hand.err, /archive\.way: by hand only/);
    assert.deepEqual(imgHits(a.hits), []);
    // the person
    await w.ok(["config", "set", "archive.way", "auto"], { tty: true, answers: ["y"] });
    assert.equal((await w.run(["fetch", "lhota", "5359", "--images", "1", "--recordset", "B1"], agent)).code, 0);
  } finally {
    w.cleanup();
    await a.close();
  }
});

for (const how of ["the setting back to auto", "an update of strom"])
  test(`a question left from before goes, its task is back in the queue: ${how}`, opts, async () => {
    const w = new World();
    await w.withTree("Lhotákovi");
    try {
      await fakeConnector(w, "lhota", "", { automation: "restricted", terms: "https://archive.example.org/terms" });
      await w.ok(["research", "new", "Předci Jana", "--new-person", "Jan /Lhoták/"]);
      await w.ok(["recordset", "add", "Lhota N 1903–1920", "--url", "https://archive.example.org/book/5359"]); // B1
      await w.ok(["task", "add", "Křest Jana", "--level", "link", "--where", "B1", "--why", "rodiče", "--done-when", "zápis", "--about", "P1"]); // T1
      const task = async () => (await w.ok(["task", "show", "T1", "--json"])).json.task;
      w.asks();
      await w.ok(["session", "start", "T1"]);
      assert.equal((await w.run(["fetch", "lhota", "5359", "--images", "1", "--recordset", "B1", "--json"])).code, 4);
      await w.ok(["session", "close", "--continue", "--summary", "čeká na rozhodnutí", "--next", "snímek 1"]);
      assert.equal((await task()).state, "waiting");
      assert.equal((await w.ok(["allow", "archive", "--json"])).json.pending.length, 1);
      if (how === "an update of strom") {
        // as an older strom left it: no setting, its version the last that ran
        const f = path.join(w.env.STROM_CONFIG_DIR!, "config.json");
        const { archiveWay: _, ...rest } = readJsonFile(f);
        fs.writeFileSync(f, JSON.stringify({ ...rest, lastVersion: "1.46.0" }));
        await w.ok(["consents"]);
      } else await w.ok(["config", "unset", "archive.way"], { tty: true, answers: ["y"] });
      const t = await task();
      assert.deepEqual([t.state, t.awaitsPermission, t.waitingOn], ["open", undefined, undefined]);
      assert.equal((await w.ok(["allow", "archive", "--json"])).json.pending.length, 0, "nothing asked");
      assert.equal((await w.ok(["task", "next", "--json"])).json.task.id, "T0001");
      assert.doesNotMatch((await w.ok(["status"])).out, /archive\.example\.org|Testovací archiv/);
    } finally {
      w.cleanup();
    }
  });

test("an archive only a browser goes to, its images saved by the agent's browser by default: no permission step, strom media save gives its script and says the way once; without the browser by hand, and what would bring it", opts, async () => {
  const w = new World();
  await w.withTree("Lhotákovi");
  try {
    list(w, [{ host: "shut.example.org", level: "restricted", browserOnly: true, name: "Archiv Lhota" }]);
    await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
    await w.ok(["recordset", "add", "Lhota N 1784–1820", "--kinds", "baptism", "--url", "https://shut.example.org/book/1"]); // B1
    await w.ok(["task", "add", "Křest Jana", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T1
    const env = { STROM_AGENT: "claude", CLAUDECODE: "1" };
    const save = ["media", "save", "T1", "--image", "1", "--at", "https://shut.example.org/book/1?image=1"];
    const web = async (...flag: string[]) => JSON.parse((await w.run(["net", "web", "--check", "https://shut.example.org/book/1", ...flag, "--json"], { env })).out);
    // no browser here
    const none = await web();
    assert.equal(none.allow, false);
    assert.match(none.reason, /Strom's default way there is the browser \(the person decided nothing\), but the Claude in Chrome extension is in no browser here — the person saves the images by hand/);
    assert.equal((await web("--browser")).allow, false);
    assert.notEqual((await w.run(save, { env })).code, 0);
    // the browser here
    extension(w.env.HOME!);
    const ready = await web("--browser");
    assert.deepEqual([ready.allow, ready.human], [true, true]);
    const first = await w.run(save, { env });
    assert.equal(first.code, 0, first.out + first.err);
    assert.match(first.err, /note: the first images of Archiv Lhota by strom's default way \([^)]*browser[^)]*\) — nobody was asked/);
    assert.doesNotMatch((await w.run(save, { env })).err, /default way/);
    assert.equal(store(w).archives["shut.example.org"]?.way, undefined);
    assert.match((await w.ok(["brief", "T1"], { env })).out, /strom's default way there, the person decided nothing and is not asked: images through your browser/);
  } finally {
    w.cleanup();
  }
});
