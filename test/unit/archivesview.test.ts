// The archives as the Strom app shows them (core/archivesview.ts, spec 206 K1.1): each row of the table of ways, the
// reason in the archive's own words, one row an archive, what waits for it, when it may be signed for — and that the
// sum for /status says nothing of a signature.

import "../helpers.ts"; // run alone too: never the person's home and settings
import { test, before, after, type TestContext } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fixedClock } from "../fixed-clock.ts";
import { archivesAnswer, archivesSum, archivesView, milder, type ViewItem } from "../../src/core/archivesview.ts";
import { create } from "../../src/core/records.ts";
import { readAsset } from "../../src/core/assets.ts";
import { signBasis, type Signed } from "../../src/core/signed.ts";
import { archivesFile, grantWay, knownTerms, noteShut, type ArchiveRecord } from "../../src/core/terms.ts";
import { Tree } from "../../src/core/tree.ts";
import { shippedTerms, type KnownTerms } from "../../src/core/knownterms.ts";

let clock: ReturnType<typeof fixedClock>;
before(() => void (clock = fixedClock()));
after(() => clock.stop());

const quote = "Automatizované stahování jen s písemným souhlasem archivu.";
const url = "https://www.lhota.example/pravidla";
const said = { quote, terms: url, checked: "2026-11-04" };
const LIST: Partial<KnownTerms>[] = [
  { host: "slow.example", name: "Archiv Pomalá Lhota", level: "restricted", ...said },
  { host: "unknown.example", name: "Neznámá Lhota", level: "unknown", ...said },
  { host: "browser.example", name: "Prohlížečová Lhota", level: "restricted", browserOnly: true, ...said },
  { host: "closed.example", name: "Zavřená Lhota", level: "forbidden", ...said },
  { host: "manual.example", name: "Ruční Lhota", archive: "rucni", level: "manual", refuses: { all: true }, ...said },
  { host: "manual2.example", name: "Ruční Lhota 2", archive: "rucni", level: "manual", refuses: { all: true }, ...said },
  { host: "ai.example", name: "Lhota bez AI", level: "restricted", ...said, refuses: { ai: ["LhotaBot"] }, byDefault: { way: "manual", why: "ai", says: "User-agent: LhotaBot / Disallow: /" }, more: [{ kind: "letter", quote: "Ručně ano.", checked: "2026-11-12", url: "https://nikdy.example/" }] },
  { host: "reply.example", name: "Dopisní Lhota", level: "manual", quote, quoteFrom: "reply", replied: "2026-11-02", terms: url, refuses: { slow: true, ai: [] } },
  { host: "bare.example", name: "Lhota beze slov", level: "restricted", ...said, byDefault: { way: "manual", why: "consent", says: quote } },
  { host: "account.example", name: "Účtová Lhota", level: "unknown", browserOnly: true, byDefault: { way: "manual", why: "account", says: "" } },
  { host: "viewer.example", name: "Lhota s obrázky", archive: "obrazky", level: "restricted", ...said, imagesFrom: ["images.example"] },
  { host: "images.example", name: "Lhota (image server)", archive: "obrazky", level: "restricted", ...said },
];

type Browser = "ok" | "not-connected" | "agent-cannot";
function place(t: TestContext, o: { list?: Partial<KnownTerms>[]; browser?: Browser; way?: string } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-archivesview-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const cfg = path.join(dir, "config");
  const shared = path.join(dir, "shared");
  fs.mkdirSync(cfg);
  fs.mkdirSync(path.join(shared, "net"), { recursive: true });
  const list = path.join(dir, "list.json");
  fs.writeFileSync(list, JSON.stringify({ archives: o.list ?? LIST }));
  fs.writeFileSync(path.join(cfg, "config.json"), JSON.stringify({ agent: o.browser === "agent-cannot" ? "opencode" : "claude", ...(o.way ? { archiveWay: o.way } : {}) }));
  const local = path.join(dir, "AppData", "Local");
  const profile = process.platform === "darwin" ? path.join(dir, "Library", "Application Support", "Google", "Chrome") : process.platform === "win32" ? path.join(local, "Google", "Chrome", "User Data") : path.join(dir, ".config", "google-chrome");
  fs.mkdirSync(path.join(profile, "Default", "Extensions", ...(o.browser === "not-connected" ? [] : ["fcoeoabgfenejglbffodgkkbkcdhcgfn"])), { recursive: true });
  const agents = path.join(dir, "agents");
  fs.mkdirSync(agents);
  for (const a of ["claude", "opencode"]) {
    if (process.platform === "win32") fs.writeFileSync(path.join(agents, `${a}.cmd`), "@exit /b 0\r\n");
    else fs.writeFileSync(path.join(agents, a), "#!/bin/sh\nexit 0\n", { mode: 0o755 });
  }
  const env: Record<string, string> = { HOME: dir, USERPROFILE: dir, PATH: agents, STROM_CONFIG_DIR: cfg, STROM_SHARED: shared, STROM_ARCHIVES_FILE: list, LOCALAPPDATA: local };
  const tree = Tree.create(path.join(dir, "Lhotákovi"), "Lhotákovi", "cs", env);
  const view = (person = true) => archivesView({ env, tree, shared, person });
  const item = (key: string, person = true): ViewItem => {
    const i = view(person).rows.find((r) => r.item.key === key)?.item;
    assert.ok(i, `a row ${key}`);
    return i;
  };
  const records = (): Record<string, ArchiveRecord> => (fs.existsSync(archivesFile(env)) ? JSON.parse(fs.readFileSync(archivesFile(env), "utf8")).archives : {});
  const write = (archives: Record<string, unknown>) => fs.writeFileSync(archivesFile(env), JSON.stringify({ version: 1, archives }));
  const sign = (host: string, more: Partial<Signed> = {}) => {
    const b = signBasis(knownTerms(env), host, [path.join(shared, "net")])!;
    const signed = { at: "2026-11-10T10:00:00.000Z", ...b.basis, ...more };
    write(Object.fromEntries(b.hosts.map((h) => [h, { signed }])));
  };
  return { dir, env, tree, shared, view, item, records, write, sign };
}
const short = (i: ViewItem) => [i.route, i.by, i.archiveAllows.join(" "), i.defaultRoute].join(" | ");

test("the way of each archive nobody decided for: its own reason first, then its terms, then strom's way", (t) => {
  const p = place(t);
  assert.equal(short(p.item("closed.example")), "none | strom |  | none");
  assert.equal(short(p.item("rucni")), "manual | strom | manual | manual");
  assert.equal(short(p.item("ai.example")), "manual | strom | manual | manual");
  assert.equal(short(p.item("account.example")), "manual | strom | browser manual | manual");
  // (no connector here takes images of it yet: slowly, once one does)
  assert.equal(short(p.item("slow.example")), "slow | strom | slow browser manual | slow");
  assert.equal(short(p.item("unknown.example")), "slow | strom | slow browser manual | slow");
  assert.equal(short(p.item("browser.example")), "browser | strom | browser manual | browser");
  const open = p.view().rows.find((r) => r.item.route === "direct");
  assert.ok(open, "strom's own list has an archive that allows it");
  assert.equal(short(open.item), "direct | strom | direct manual | direct");
});

test("archive.way: asked first, or by hand — where the archive leaves it to the person", (t) => {
  const ask = place(t, { way: "ask" });
  assert.equal(short(ask.item("slow.example")), "ask | strom | slow browser manual | ask");
  assert.equal(short(ask.item("browser.example")), "ask | strom | browser manual | ask");
  assert.equal(short(ask.item("rucni")), "manual | strom | manual | manual");
  assert.equal(short(ask.item("account.example")), "manual | strom | browser manual | manual");
  const hand = place(t, { way: "manual" });
  assert.equal(short(hand.item("slow.example")), "manual | strom | slow browser manual | manual");
  assert.equal(hand.item("slow.example").signable, undefined, "by hand by a setting: nothing to sign");
  assert.equal(short(hand.item("browser.example")), "manual | strom | browser manual | manual");
  assert.equal(hand.view().rows.filter((r) => r.item.route === "direct").length, ask.view().rows.filter((r) => r.item.route === "direct").length);
  assert.equal(hand.view().commonAffected, ask.view().commonAffected);
});

test("the person's decision: where, when, what it was without it; one from before stays, by hand at an archive by hand says nothing", (t) => {
  const p = place(t);
  grantWay(p.env, ["slow.example"], "manual", { by: "app" });
  const i = p.item("slow.example");
  assert.equal(short(i), "manual | person | slow browser manual | slow");
  assert.equal(i.decided?.where, "app");
  assert.equal(i.decided?.at, p.records()["slow.example"]!.at);
  assert.equal(i.signable, undefined);
  grantWay(p.env, ["browser.example"], "manual", { by: "menu" });
  assert.equal(p.item("browser.example").decided?.where, "terminal");
  grantWay(p.env, ["ai.example"], "browser", { by: "terminal" });
  assert.equal(short(p.item("ai.example")), "browser | person | browser manual | manual");
  grantWay(p.env, ["ai.example", "manual.example"], "manual", { by: "terminal" });
  assert.equal(short(p.item("ai.example")), "manual | strom | manual | manual");
  assert.equal(p.item("ai.example").decided, undefined);
  assert.equal(p.item("rucni").by, "strom");
  grantWay(p.env, ["account.example"], "browser", { by: "app" });
  assert.equal(short(p.item("account.example")), "browser | person | browser manual | manual");
  // where the terms allow, only "by hand" is a decision that changes anything
  const open = shippedTerms().find((k) => k.level === "allowed" && !k.archive)!.host;
  grantWay(p.env, [open], "slow", { by: "terminal" });
  assert.equal(p.item(open).route, "direct");
  grantWay(p.env, [open], "manual", { by: "app" });
  assert.equal(short(p.item(open)), "manual | person | direct manual | direct");
});

test("a check strom met: the browser by default, slowly still the person's; a browser missing is said, not chosen", (t) => {
  const p = place(t);
  noteShut(p.env, "slow.example", { why: "check", host: "slow.example" });
  assert.equal(short(p.item("slow.example")), "browser | strom | slow browser manual | browser");
  const off = place(t, { browser: "not-connected" });
  const n = off.item("browser.example");
  assert.deepEqual([n.route, n.browser, n.allowed], ["manual", "not-connected", ["browser", "manual"]]);
  assert.equal(off.item("rucni").signable, true);
  const none = place(t, { browser: "agent-cannot" });
  const c = none.item("slow.example");
  assert.deepEqual([c.browser, c.allowed, c.archiveAllows], ["agent-cannot", ["slow", "manual"], ["slow", "browser", "manual"]]);
  assert.equal(none.item("rucni").signable, undefined);
});

test("the archive refused strom: by hand, what it allowed before said, nothing to choose; until when only where it ends", (t) => {
  const p = place(t);
  p.write({ "slow.example": { refused: { host: "slow.example", at: "2026-11-15T08:00:00.000Z", status: 403 } }, "manual.example": { refused: { host: "manual.example", at: "2026-11-15T08:00:00.000Z" } } });
  const i = p.item("slow.example");
  assert.equal(short(i), "manual | strom | slow browser manual | slow");
  assert.deepEqual(i.allowed, ["manual"]);
  assert.deepEqual(i.refused, { at: "2026-11-15T08:00:00.000Z", answer: "403 Forbidden" });
  assert.equal(i.signable, undefined);
  // one host of two: the archive's
  assert.deepEqual(p.item("rucni").refused, { at: "2026-11-15T08:00:00.000Z", answer: "refused" });
  p.write({ "closed.example": { refused: { host: "closed.example", at: "2026-11-15T08:00:00.000Z" } } });
  assert.equal(p.item("closed.example").route, "none");
});

test("a signature: signed, stopped, ended — one of them, never with a decision, a time always there", (t) => {
  const p = place(t);
  p.sign("manual.example");
  const s = p.item("rucni");
  assert.equal(short(s), "signed | strom | manual | manual");
  assert.deepEqual(s.signed, { at: "2026-11-10T10:00:00.000Z", quoteAtSign: quote, sourceAtSign: "https://www.lhota.example/pravidla", checkedAtSign: "2026-11-04", covers: ["images"] });
  // a signature of before covers the images alone: what is asked today is more, and may be asked
  assert.equal(s.signable, true);
  p.sign("manual.example", { covers: ["search", "pages", "images"] });
  assert.deepEqual(p.item("rucni").signed!.covers, ["search", "pages", "images"]);
  assert.equal(p.item("rucni").signable, undefined);
  for (const [name, state] of [
    ["paused", { paused: { at: "2026-11-12T10:00:00.000Z", answer: "403 Forbidden", signedAt: "2026-11-10T10:00:00.000Z" } }],
    ["lapsed", { lapsed: { at: "2026-11-12T10:00:00.000Z", signedAt: "2026-11-10T10:00:00.000Z", quote: "Staré znění.", source: "robots.txt" } }],
  ] as const) {
    p.write({ "manual.example": state, "manual2.example": state });
    const i = p.item("rucni");
    assert.equal(short(i), "manual | strom | manual | manual", name);
    assert.equal(i.signable, true, name);
    assert.deepEqual(["signed", "paused", "lapsed", "refused"].filter((k) => k in i), [name]);
  }
  assert.deepEqual(p.item("rucni").lapsed, { at: "2026-11-12T10:00:00.000Z", signedAt: "2026-11-10T10:00:00.000Z", quoteAtSign: "Staré znění.", sourceAtSign: "robots.txt", covers: ["images"] });
  // damaged, or found out only now: a time all the same, and the print does not move with the clock
  p.write({ "manual.example": { paused: true } });
  assert.ok(Date.parse(p.item("rucni").paused!.at));
  assert.equal(p.view().rev, p.view().rev);
});

test("may be signed for: only said to the person, only with the archive's words and what they refuse, only of readable settings", (t) => {
  const p = place(t);
  const can = (person = true) => p.view(person).rows.filter((r) => r.item.signable && r.item.key.endsWith(".example") || (r.item.signable && r.item.key === "rucni")).map((r) => r.item.key).sort();
  assert.deepEqual(can(), ["ai.example", "reply.example", "rucni"]);
  assert.deepEqual(can(false), []);
  assert.equal(p.view(true).rev, p.view(false).rev, "the print says nothing of it");
  assert.doesNotMatch(JSON.stringify(archivesSum(p.view(true))), /sign|podpis/iu);
  fs.writeFileSync(archivesFile(p.env), "{ rozbité");
  assert.deepEqual(can(), []);
  assert.equal(p.item("slow.example").route, "slow", "what holds is still said");
});

test("why: the archive's words whole, where they are from, what they refuse; none said where none are known", (t) => {
  const p = place(t);
  assert.deepEqual(p.item("slow.example").reason, { kind: "terms", quote, checked: "2026-11-04", url });
  assert.deepEqual(p.item("unknown.example").reason, { kind: "unknown", url });
  assert.deepEqual(p.item("account.example").reason, { kind: "unknown" });
  assert.deepEqual(p.item("reply.example").reason, { kind: "letter", quote, checked: "2026-11-02", refuses: { slow: true, ai: [] } });
  assert.deepEqual(p.item("bare.example").reason, { kind: "terms", quote, checked: "2026-11-04", url });
  assert.deepEqual(p.item("ai.example").reason, {
    kind: "robots",
    quote: "User-agent: LhotaBot / Disallow: /",
    source: "robots.txt",
    checked: "2026-11-04",
    url: "https://ai.example/robots.txt",
    refuses: { ai: ["LhotaBot"] },
    more: [
      { kind: "terms", quote, checked: "2026-11-04", url },
      { kind: "letter", quote: "Ručně ano.", checked: "2026-11-12" },
    ],
  });
});

test("one row an archive: hosts of one key together, an image server with its viewer; what the research uses, what waits", (t) => {
  const p = place(t);
  const rows = p.view().rows;
  assert.deepEqual(p.item("rucni").hosts, ["manual.example", "manual2.example"]);
  assert.deepEqual(p.item("obrazky").hosts, ["viewer.example", "images.example"]);
  assert.equal(new Set(rows.map((r) => r.item.key)).size, rows.length);
  assert.ok(!rows.some((r) => r.item.key === "images.example"));
  assert.ok(!rows.some((r) => r.item.used));
  const before = p.view().rev;
  const repo = create(p.tree, "repository", { name: "Farní archiv Lhota", url: "https://fara.example/", automation: "unknown" } as never, (id) => `+${id}`);
  const book = create(p.tree, "recordset", { title: "Matrika Lhota 1800–1850", url: "https://www.slow.example/kniha/1", repository: repo.id, kinds: ["baptism"], places: [], access: "online-free", calibration: [] } as never, (id) => `+${id}`);
  create(p.tree, "source", { kind: "web", title: "Stránka o Lhotě", url: "https://stranka.example/lhota", information: "secondary", form: "derivative" } as never, (id) => `+${id}`);
  const task = create(p.tree, "task", { level: "link", priority: 1, state: "open", what: "Najít křest osoby Josef Lhoták", why: "chybí", where: [book.id], subject: [], doneWhen: "nalezen", origin: "user", notes: [] } as never, (id) => `+${id}`);
  const i = p.item("slow.example");
  assert.deepEqual([i.used, i.waiting.n, i.waiting.first?.id], [true, 1, task.id]);
  assert.equal(i.waiting.first!.title, "Najít křest osoby Josef Lhoták");
  assert.ok(i.hosts.includes("www.slow.example"), "the address the books are at is written to as well");
  assert.equal(p.item("fara.example").name, "Farní archiv Lhota");
  assert.ok(!p.view().rows.some((r) => r.item.key === "stranka.example"), "a page of a source is no archive");
  assert.notEqual(p.view().rev, before);
  const sum = archivesSum(p.view());
  assert.deepEqual([sum.total, sum.used, sum.common], [p.view().rows.length, 2, "auto"]);
  // the decision at the site and not at the books' address: the stricter of the two is what goes
  grantWay(p.env, ["slow.example"], "manual", { by: "terminal" });
  assert.equal(p.item("slow.example").route, "manual");
});

test("an archive that moved is one row under its new address and name, the old address in it; what was decided at the old one is the row's", (t) => {
  const p = place(t);
  const now = p.item("archiv.gov.cz");
  assert.deepEqual([now.name, [...now.hosts].sort(), now.route, now.by], ["Národní archiv (Národní archivní portál)", ["archiv.gov.cz", "portal.nacr.cz"], "direct", "strom"]);
  assert.equal(p.view().rows.some((r) => r.item.key === "portal.nacr.cz"), false);
  p.write({ "portal.nacr.cz": { way: "manual", at: "2026-11-10T10:00:00.000Z", by: "app" } });
  const row = p.item("archiv.gov.cz");
  assert.deepEqual([row.route, row.by, row.decided], ["manual", "person", { at: "2026-11-10T10:00:00.000Z", where: "app" }]);
});

test("strom's own list: every row whole, as the app takes it", (t) => {
  const p = place(t);
  const { items, rev } = archivesAnswer(p.view());
  assert.match(rev, /^[0-9a-f]{8,16}$/u);
  assert.ok(items.length > 100 && items.length <= 400);
  for (const i of items) {
    assert.match(i.key, /^[A-Za-z0-9][\w.:-]{0,252}$/u);
    assert.ok(i.name && [...i.name].length <= 120, i.key);
    assert.ok(i.hosts.length >= 1 && i.hosts.length <= 8, i.key);
    assert.ok(i.reason.quote === undefined || (i.reason.quote.trim() && i.reason.quote.length <= 8000), i.key);
    assert.ok(i.allowed.every((w) => i.archiveAllows.includes(w)), i.key);
    assert.ok(["direct", "slow", "browser", "manual"].includes(i.route) ? i.archiveAllows.includes(i.route as never) : true, `${i.key}: ${i.route} of ${i.archiveAllows.join(" ")}`);
    if (i.signable) assert.ok(i.route === "manual" && i.by === "strom" && i.archiveAllows.join() === "manual" && i.reason.quote && i.reason.refuses, i.key);
  }
  for (const key of ["soa-praha", "ahmp", "dfg-viewer", "metrikai", "la-berlin", "soa-litomerice"]) assert.equal(items.find((i) => i.key === key)?.signable, true, key);
  for (const key of ["ancestry", "wiki-genealogy"]) assert.ok(items.some((i) => i.key === key) && !items.find((i) => i.key === key)!.signable, key);
});

test("milder and stricter: ask stands just before by hand", () => {
  assert.ok(milder("manual", "slow") && milder("ask", "browser") && milder("slow", "direct") && milder("manual", "ask"));
  assert.ok(!milder("ask", "manual") && !milder("slow", "browser") && !milder("slow", "slow"));
});

test("B096: what holds an archive whose terms are not known stricter than any such one is said on its row, and whether the person may take it back; the person's and the agent's stay without that", (t) => {
  const p = place(t);
  assert.equal(p.item("unknown.example").kept, undefined);
  const at = "2026-11-13T10:00:00.000Z";
  p.write({ "unknown.example": { floor: "manual", floorBy: "strom", floorAt: at } });
  const i = p.item("unknown.example");
  assert.deepEqual([i.route, i.by, i.reason.kind], ["manual", "strom", "unknown"]);
  assert.deepEqual(i.kept, { host: "unknown.example", level: "manual", normally: "restricted", unknown: true, by: "strom", at, holds: [], back: true });
  const rev = p.view().rev;
  for (const by of ["person", "agent"]) {
    p.write({ "unknown.example": { floor: "manual", floorBy: by, floorAt: at } });
    const k = p.item("unknown.example");
    assert.deepEqual([k.route, k.kept?.by, k.kept?.back], ["manual", by, undefined], by);
  }
  assert.notEqual(p.view().rev, rev, "another rev: the app reads it again");
  // a downloader that is no more here read it so: said, not to be taken back
  p.write({ "unknown.example": { floor: "manual", floorBy: "strom", floorAt: at, floorConnector: "lhota" } });
  const gone = p.item("unknown.example").kept;
  assert.deepEqual([gone?.level, gone?.connector, gone?.back], ["manual", "lhota", undefined]);
  // no automated access at all stays so
  p.write({ "unknown.example": { floor: "forbidden", floorBy: "strom", floorAt: at } });
  assert.deepEqual([p.item("unknown.example").kept?.level, p.item("unknown.example").kept?.back], ["forbidden", undefined]);
  // an archive whose own terms say by hand has nothing to explain
  p.write({ "manual.example": { floor: "manual", floorBy: "strom", floorAt: at } });
  assert.equal(p.item("rucni").kept, undefined);
});

test("B096: a book of an archive by hand on a site whose terms are not known: by hand while it is so, the book named, nothing kept — the person may take the site back to the usual, and once they did nothing holds it", (t) => {
  const p = place(t);
  const repo = create(p.tree, "repository", { name: "Ústřední archiv Lhota", url: "https://ustredni.example/", automation: "manual" } as never, (id) => `+${id}`);
  const set = create(p.tree, "recordset", { title: "Lhota N 1784–1820", repository: repo.id, url: "https://unknown.example/apu/7", kinds: ["baptism"], places: [], access: "online-free", calibration: [] } as never, (id) => `+${id}`);
  const i = p.item("unknown.example");
  assert.equal(i.route, "manual");
  assert.deepEqual(i.kept, { host: "unknown.example", level: "manual", normally: "restricted", unknown: true, holds: [{ by: "tree", repository: repo.id, name: "Ústřední archiv Lhota", recordset: set.id, site: "unknown.example" }], back: true });
  // kept by an older strom too: the same, with whose it is and since when
  const at = "2026-11-13T10:00:00.000Z";
  p.write({ "unknown.example": { floor: "manual", floorBy: "strom", floorAt: at } });
  assert.deepEqual(p.item("unknown.example").kept, { ...i.kept, by: "strom", at });
  // a level somebody set there is not strom's to ask about
  for (const by of ["person", "agent"]) {
    p.write({ "unknown.example": { floor: "manual", floorBy: by, floorAt: at } });
    assert.deepEqual([p.item("unknown.example").route, p.item("unknown.example").kept?.back], ["manual", undefined], by);
  }
  // the person's choice: the row as any whose terms are not known, nothing to explain
  p.write({ "unknown.example": { floor: "restricted", floorBy: "person", floorAt: at } });
  const free = p.item("unknown.example");
  assert.equal(free.kept, undefined);
  assert.notEqual(free.route, "manual");
  // its archive lets no automated access in: said, never to take back
  p.write({});
  p.tree.withTreeLock(() => p.tree.put({ ...(p.tree.get(repo.id) as object), automation: "forbidden" } as never, { op: "repo.edit", targets: [repo.id], summary: "forbidden" }));
  assert.deepEqual([p.item("unknown.example").route, p.item("unknown.example").kept?.back], ["none", undefined]);
});

test("B096: a downloader still as strom connector new made it is said to be unfinished; one written, in another language or unreadable never", (t) => {
  const p = place(t);
  const dir = path.join(p.shared, "plugins", "connectors", "lhota");
  fs.mkdirSync(dir, { recursive: true });
  const manifest = { interface: 1, title: "Neznámá Lhota – katalog", version: "0.1.0", run: ["node", "connector.ts"], hosts: ["unknown.example"], can: ["find", "list", "fetch"], policy: { automation: "unknown" } };
  const json = (m: object) => fs.writeFileSync(path.join(dir, "connector.json"), JSON.stringify(m));
  const template = readAsset("plugins", "connectors", "template.ts")!.replaceAll("__TITLE__", "Neznámá Lhota").replaceAll("__URL__", "https://unknown.example");
  const code = (text: string) => fs.writeFileSync(path.join(dir, "connector.ts"), text);
  json(manifest);
  code(template);
  const said = { connector: "lhota", title: "Neznámá Lhota – katalog" };
  assert.deepEqual(p.item("unknown.example").unfinished, said);
  code(template.replaceAll("\n", "\r\n"));
  assert.deepEqual(p.item("unknown.example").unfinished, said, "saved with Windows line ends");
  // the search alone written: still nothing to download with
  code(template.replace(/log\(`find[^\n]*/u, 'book({ id: "1", title: "Lhota" });'));
  assert.deepEqual(p.item("unknown.example").unfinished, said);
  // the download written, the TODO's words left there
  code(template.replace(/const url = `[^\n]*/u, "const url = `https://unknown.example/iiif/${req.book}/${n}/full.jpg`;"));
  assert.equal(p.item("unknown.example").unfinished, undefined);
  fs.rmSync(path.join(dir, "connector.ts"));
  assert.equal(p.item("unknown.example").unfinished, undefined);
  json({ ...manifest, run: ["python3", "main.py"] });
  assert.equal(p.item("unknown.example").unfinished, undefined);
});
