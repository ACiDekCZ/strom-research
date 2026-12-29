// strom's curated list of archives' terms (assets/archives.json): a level there is a confirmed one — a connector's
// "allowed" needs no person's word, a connector taken over no confirmation — and the strictest of all that is known
// still holds; its pace a floor, its paths kept off; a test's own list (STROM_ARCHIVES_FILE) gives "allowed" only to
// this computer itself, by the address strom connects to. No request leaves this computer.

import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { hostPace, politeGet, robotsVerdict, NetError } from "../../src/core/net.ts";
import { ARCHIVE_KEY, CENSUS_WAYS, censusWayFloor, isDownloadPath, knownDisallow, knownPaceMs, readPack, refusalQuote, shippedTerms, strictestEntry, within, type KnownTerms } from "../../src/core/knownterms.ts";
import { censusDay, censusHoldings } from "../../src/core/census.ts";
import { assetPath } from "../../src/core/assets.ts";
import { termsText } from "../../src/core/archiveasks.ts";
import { archiveOfSite } from "../../src/core/waitkind.ts";
import { allows, archiveLevel, closedToWay, grantWay, pendingQuestions, takeOverConnectors, termsFor, termsHooks, termsOpen, updateArchives, type ArchiveRecord, type ConnectorLike } from "../../src/core/terms.ts";

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "strom known terms "));
const dirs: string[] = [];
after(() => {
  for (const d of dirs) fs.rmSync(d, { recursive: true, force: true });
  termsHooks.lookup = undefined;
});
const settings = () => {
  const d = tmp();
  dirs.push(d);
  return { STROM_CONFIG_DIR: d };
};
const connector = (name: string, hosts: string[], automation: string, more: Record<string, unknown> = {}): ConnectorLike => ({ name, manifest: { title: name, hosts, policy: { automation: automation as "allowed" }, ...more } });

test("the list: each archive with its level, terms and the sentence quoted, the day checked", () => {
  const level = (h: string) => termsFor({}, h)?.level;
  assert.equal(level("www.szukajwarchiwach.gov.pl"), "restricted");
  assert.equal(level("photos.szukajwarchiwach.gov.pl"), "restricted");
  for (const h of ["aron.vychodoceskearchivy.cz", "imgx.vychodoceskearchivy.cz", "portal.nacr.cz", "archiv.gov.cz", "data.matricula-online.eu", "kramerius.mzk.cz", "kramerius5.nkp.cz", "ndk.cz", "geneteka.genealodzy.pl", "metryki.genealodzy.pl", "skanoteka.genealodzy.pl", "polona.pl", "www.sbc.org.pl"])
    assert.equal(level(h), "allowed", h);
  for (const h of ["www.mza.cz", "mza.cz", "images.soalitomerice.cz", "images.archives.cz", "digi.nacr.cz", "www.szukajwarchiwach.gov.pl", "swietogen.genbaza.pl", "www.basia.famula.pl", "www.metrikai.lt"]) {
    assert.equal(level(h), "restricted", h);
    assert.equal(termsFor({}, h)?.browserOnly, true, h);
  }
  // the digital reading rooms of ZA Opava and SOA Litoměřice show their images from an image server closed to every
  // robot: by hand only, a person's browser only — no permission "through the browser" could help
  for (const h of ["digi.soalitomerice.cz", "digi.archives.cz", "digi2.archives.cz"]) {
    assert.equal(level(h), "manual", h);
    assert.equal(termsFor({}, h)?.browserOnly, true, h);
  }
  // AHMP's catalogues: by hand only after its reply of 2026-12-07 (no automated retrieval by tools, not even slowly), cited
  // with the permalink under the chain icon
  for (const h of ["digi.ahmp.cz", "katalog.ahmp.cz"]) {
    assert.equal(level(h), "manual", h);
    assert.deepEqual([termsFor({}, h)?.browserOnly, termsFor({}, h)?.quoteFrom, termsFor({}, h)?.replied, termsFor({}, h)?.checked], [true, "reply", "2026-12-07", "2026-12-10"], h);
    assert.match(termsFor({}, h)?.quote ?? "", /ani v případě, že by jednotlivé požadavky byly prováděny postupně a v pomalém tempu/u, h);
    assert.match(termsFor({}, h)?.scope ?? "", /permalink/u, h);
  }
  // Landesarchiv Berlin: its Impressum asks its consent for any use — restricted, not for a person's browser only
  for (const h of ["landesarchiv-berlin.de", "content.landesarchiv-berlin.de", "www.landesarchiv-berlin.de"]) {
    assert.equal(level(h), "restricted", h);
    assert.equal(termsFor({}, h)?.browserOnly, undefined, h);
  }
  // BLHA: its reply of 2026-11-18 lets single images be saved in a person's browser — restricted, its viewer through
  // the browser only; its image server not closed whole (else the images would be by hand only)
  assert.equal(level("blha-recherche.brandenburg.de"), "restricted");
  assert.equal(termsFor({}, "blha-recherche.brandenburg.de")?.browserOnly, true);
  assert.equal(termsFor({}, "blha-recherche.brandenburg.de")?.quoteFrom, "reply");
  assert.match(termsFor({}, "blha-recherche.brandenburg.de")?.scope ?? "", /BLHA, Rep\. 5KB Nr\. <n>/u);
  assert.equal(level("blha-digi.brandenburg.de"), "restricted");
  assert.deepEqual(knownDisallow("blha-digi.brandenburg.de"), []);
  // Matricula: allowed, not for a person's browser only (its robots.txt group for AI crawlers is no agent's own web tool)
  assert.equal(level("data.matricula-online.eu"), "allowed");
  assert.equal(termsFor({}, "data.matricula-online.eu")?.browserOnly, undefined);
  // the DDB's interface for programs: restricted until a person reads its terms of use; MyHeritage, the DFG-Viewer
  // and the database of water mills keep AI agents off by name: by hand only
  assert.equal(level("api.deutsche-digitale-bibliothek.de"), "restricted");
  // eBadatelna (SOA Praha): its robots.txt names AI agents (ClaudeBot, GPTBot) — by hand only, the agent's browser neither
  for (const h of ["myheritage.com", "www.myheritage.com", "dfg-viewer.de", "ebadatelna.soapraha.cz", "vodnimlyny.cz", "www.vodnimlyny.cz"]) {
    assert.equal(level(h), "manual", h);
    assert.equal(termsFor({}, h)?.browserOnly, true, h);
  }
  assert.equal(level("www.archion.de"), "forbidden");
  assert.equal(level("digi.ceskearchivy.cz"), "manual");
  assert.equal(termsFor({}, "digi.ceskearchivy.cz")?.browserOnly, true);
  assert.equal(level("www.familysearch.org"), "forbidden");
  assert.equal(level("www.portafontium.eu"), "restricted");
  assert.equal(level("mapy.geoportal.gov.pl"), "restricted");
  // the gazetteer, behind a check set up against AI crawlers (2026-12-28): a person's browser, by default the person's hand
  assert.equal(level("dir.icm.edu.pl"), "restricted");
  assert.deepEqual([termsFor({}, "dir.icm.edu.pl")?.browserOnly, termsFor({}, "dir.icm.edu.pl")?.byDefault?.way], [true, "manual"]);
  // the geocoding service: its robots.txt closes it to every robot, no terms of use that would open it
  assert.equal(level("services.gugik.gov.pl"), "manual");
  for (const h of ["genealogiawarchiwach.pl", "fbc.pionier.net.pl", "tsdial.archives.gov.ua"]) {
    assert.equal(level(h), "unknown", h);
    assert.equal(termsFor({}, h)?.browserOnly, true, h);
  }
  assert.equal(level("digital.martin-opitz-bibliothek.de"), "unknown");
  // the public catalogue of the archive whose digitised records are by hand only: nothing found of automated access to it
  assert.equal(level("aron.soapraha.cz"), "unknown");
  assert.equal(termsFor({}, "aron.soapraha.cz")?.quote, undefined, "no words are given to it");
  assert.equal(level("ebadatelna.soapraha.cz"), "manual");
  assert.equal(level("www.example.org"), undefined);
  for (const k of shippedTerms()) {
    assert.match(k.checked ?? "", /^2026-\d\d-\d\d$/, k.host);
    if (k.level !== "unknown" && !k.browserOnly) assert.ok(k.quote && k.terms, `${k.host}: quoted, with its address`);
  }
  // the site's Crawl-delay: a floor, slower only; the paths its robots.txt keeps off
  assert.equal(knownPaceMs("geneteka.genealodzy.pl"), 120_000);
  assert.equal(knownPaceMs("geneszukacz.genealodzy.pl"), 120_000, "Geneteka's own pace");
  assert.equal(knownPaceMs("metryki.genealodzy.pl"), 60_000);
  assert.equal(knownPaceMs("skanoteka.genealodzy.pl"), 60_000);
  assert.equal(knownPaceMs("pomerania.genbaza.pl"), 10_000);
  assert.equal(knownPaceMs("www.portafontium.eu"), 10_000);
  // MZA (Acta Publica): its images only as a browser saves them — at least 4 s apart in the agent's browser
  assert.equal(knownPaceMs("www.mza.cz"), 4000);
  assert.ok(knownDisallow("www.mza.cz").includes("/scitacioperaty/"), "its census records stay off");
  // the image servers of SOA Litoměřice and ZA Opava, the National Archives' police registrations: robots.txt "Disallow: /"
  for (const h of ["images.soalitomerice.cz", "images.archives.cz", "digi.nacr.cz"]) {
    assert.deepEqual(knownDisallow(h), ["/"], h);
    assert.equal(termsFor({}, h)?.quoteFrom, "robots", h);
  }
  assert.equal(hostPace({ recent: [] }, { minIntervalMs: 2000, source: "its terms" }, undefined, "geneteka.genealodzy.pl").minIntervalMs, 120_000);
  assert.equal(hostPace({ recent: [] }, { minIntervalMs: 300_000, source: "slower still" }, undefined, "geneteka.genealodzy.pl").minIntervalMs, 300_000);
  assert.equal(hostPace({ recent: [] }, { minIntervalMs: 2000, source: "x" }, undefined, "archive.example.org").minIntervalMs, 2000);
  assert.ok(knownDisallow("data.matricula-online.eu").includes("/*/suchen"));
  assert.deepEqual(knownDisallow("ebadatelna.soapraha.cz"), ["/d/", "/a/"]);
});

test("ČÚZK and RÚIAN: the open RÚIAN map service allowed, the archive's old maps never automated; the WMS/WFS open by its terms (its robots.txt yields)", () => {
  const known = (h: string) => termsFor({}, h);
  for (const h of ["ags.cuzk.gov.cz", "services.cuzk.gov.cz", "vdp.cuzk.gov.cz"]) {
    assert.equal(known(h)?.level, "allowed", h);
    assert.match((shippedTerms().find((k) => k.host === h) as { license?: string } | undefined)?.license ?? "", /creativecommons\.org\/licenses\/by\/4\.0/u, h);
    assert.equal(known(h)?.checked, "2026-11-03", h);
  }
  const off = (h: string, p: string) => !robotsVerdict({ at: 0, status: 200, groups: [{ agents: ["*"], allow: [], disallow: knownDisallow(h) }] }, p).allowed;
  assert.equal(off("ags.cuzk.gov.cz", "/arcgis/rest/services/RUIAN/MapServer/1/query?where=1%3D1&f=json"), false);
  assert.equal(off("ags.cuzk.gov.cz", "/archiv/"), true);
  assert.equal(off("ags.cuzk.gov.cz", "/arcgis4/rest/services/Archiv/CO/ImageServer/exportImage"), true);
  // the terms of the services expressly allow automated use: the list keeps no path of them off, robots.txt alone yields
  assert.equal(off("services.cuzk.gov.cz", "/wfs/inspire-ad-wfs.asp?service=WFS"), false);
  assert.equal(termsOpen({}, "services.cuzk.gov.cz"), true);
});

test("a level of the list is confirmed: a new connector's allowed there needs no word; anything stricter still holds", () => {
  const env = settings();
  const level = (c: ConnectorLike, url = c.manifest.hosts[0]!) => archiveLevel(env, { connector: c, url, readOnly: true });
  const hk = level(connector("hk", ["aron.vychodoceskearchivy.cz"], "allowed"));
  assert.equal(hk.level, "allowed");
  assert.ok(hk.from.includes("terms"));
  assert.deepEqual(allows(hk, "images"), { ok: true, human: false }, "no question");
  // a connector that found no terms says nothing where the list knows them
  assert.equal(level(connector("hk2", ["aron.vychodoceskearchivy.cz"], "unknown")).level, "allowed");
  // stricter than the list: the stricter holds — the connector's own reading, a bot check
  assert.equal(level(connector("hk3", ["aron.vychodoceskearchivy.cz"], "manual")).level, "manual");
  assert.equal(level(connector("hk4", ["aron.vychodoceskearchivy.cz"], "allowed", { browser: { pages: true } })).level, "restricted");
  // the list stricter than the connector: the list holds
  assert.equal(level(connector("mza", ["www.mza.cz"], "allowed")).level, "restricted");
  assert.equal(level(connector("fs", ["www.familysearch.org"], "allowed")).level, "forbidden");
  const lit = level(connector("lit", ["images.soalitomerice.cz"], "unknown"));
  assert.equal(lit.level, "restricted");
  assert.equal(lit.browserOnly?.by, "robots", "the list quotes its robots.txt: said as robots, not as terms");
  assert.equal(allows(lit, "images").ok, false);
  // MZA (Acta Publica): only a person's browser — a permission "slowly" from before stays the person's word but takes no
  // image straight through strom any more; its images through the agent's browser only with "through the browser"
  const mza = level(connector("mza2", ["www.mza.cz"], "restricted"));
  assert.equal(mza.browserOnly?.by, "terms");
  assert.deepEqual(allows({ ...mza, permission: "slow" }, "images"), { ok: false, why: "browser", needs: "browser" });
  assert.deepEqual(allows({ ...mza, permission: "slow" }, "catalogue"), { ok: false, why: "browser", needs: "browser" });
  assert.deepEqual(allows({ ...mza, permission: "slow" }, "images", "browser"), { ok: false, why: "permission", needs: "browser" });
  assert.deepEqual(allows({ ...mza, permission: "browser" }, "images", "browser"), { ok: true, human: true });
  // eBadatelna: by hand only where only a person's browser goes — nothing automated, the agent's browser neither, and
  // never a permission asked that could not help (whatever the person said before)
  const soap = level(connector("soap", ["ebadatelna.soapraha.cz"], "unknown"));
  assert.equal(soap.level, "manual");
  for (const permission of [undefined, "slow", "browser"] as const)
    for (const [activity, route] of [["catalogue", "direct"], ["images", "direct"], ["images", "browser"], ["pages", "browser"]] as const)
      assert.deepEqual(allows({ ...soap, ...(permission ? { permission } : {}) }, activity, route), { ok: false, why: "manual" }, `${permission} ${activity} ${route}`);
  // the person's "by hand" on an archive only a person's browser goes to: the catalogue neither
  assert.deepEqual(allows({ level: "restricted", permission: "manual", browserOnly: { by: "robots" } }, "catalogue"), { ok: false, why: "manual" });
  // a host the list does not know: a new connector's allowed waits for the person, as before
  const other = level(connector("jiny", ["archive.example.org"], "allowed"));
  assert.equal(other.level, "unknown");
  assert.deepEqual(other.from, ["new connector"]);
  // what the level covers, for the agent
  assert.match(level(connector("nacr", ["archiv.gov.cz"], "allowed")).scope ?? "", /catalogue only/);
  assert.match(level(connector("nacr", ["portal.nacr.cz"], "allowed")).scope ?? "", /archiv\.gov\.cz/);
});

test("the connectors taken over: only those whose hosts the list does not know are to be confirmed — all known, no question", () => {
  const env = settings();
  takeOverConnectors(env, [connector("hk", ["aron.vychodoceskearchivy.cz"], "allowed"), connector("mza", ["www.mza.cz"], "allowed"), connector("jiny", ["archive.example.org"], "allowed")], false);
  assert.deepEqual(pendingQuestions(env).find((q) => q.kind === "takeover")?.connectors, ["jiny"]);
  const all = settings();
  takeOverConnectors(all, [connector("hk", ["aron.vychodoceskearchivy.cz"], "allowed"), connector("vca", ["aron.vychodoceskearchivy.cz", "imgx.vychodoceskearchivy.cz"], "allowed")], false);
  assert.deepEqual(pendingQuestions(all), []);
  // …and they run as before: their reading kept as it was taken over
  assert.equal(archiveLevel(all, { connector: connector("vca", ["aron.vychodoceskearchivy.cz", "imgx.vychodoceskearchivy.cz"], "allowed"), url: "imgx.vychodoceskearchivy.cz", readOnly: true }).level, "allowed");
});

test("a test's own list: allowed only for this computer itself, by the address strom connects to, with settings of its own; stricter for any host", () => {
  const env = settings();
  const file = path.join(env.STROM_CONFIG_DIR, "test-archives.json");
  fs.writeFileSync(
    file,
    JSON.stringify({
      archives: [
        { host: "127.0.0.1", level: "allowed" },
        { host: "archive.example.org", level: "allowed" },
        { host: "loopback.test", level: "allowed" },
        { host: "elsewhere.test", level: "allowed" },
        { host: "both.test", level: "allowed" },
        { host: "strict.example.org", level: "manual" },
      ],
    }),
  );
  termsHooks.lookup = (h) => (h === "loopback.test" ? ["127.0.0.1", "::1"] : h === "elsewhere.test" ? ["93.184.215.14"] : h === "both.test" ? ["127.0.0.1", "93.184.215.14"] : []);
  const own = { ...env, STROM_ARCHIVES_FILE: file };
  assert.equal(termsFor(own, "127.0.0.1")?.level, "allowed");
  assert.equal(termsFor(own, "loopback.test")?.level, "allowed", "a name that resolves to this computer");
  assert.equal(termsFor(own, "archive.example.org"), undefined, "a public host given as allowed: left out");
  assert.equal(termsFor(own, "elsewhere.test"), undefined, "a name resolving to a public address: left out");
  assert.equal(termsFor(own, "both.test"), undefined, "one public address among them: left out");
  assert.equal(termsFor(own, "strict.example.org")?.level, "manual", "stricter: any host");
  assert.equal(termsFor({ STROM_ARCHIVES_FILE: file }, "127.0.0.1"), undefined, "never without settings of its own");
  // strom's own list cannot be taken away by it
  fs.writeFileSync(file, JSON.stringify({ archives: [{ host: "mza.cz", level: "allowed" }] }));
  assert.equal(termsFor(own, "www.mza.cz")?.level, "restricted");
  termsHooks.lookup = undefined;
});

test("the paths the list keeps off are not asked, whatever robots.txt strom read says", async () => {
  const dir = tmp();
  dirs.push(dir);
  // the site's robots.txt as read a moment ago, letting everything in: nothing goes out to read it again
  fs.writeFileSync(path.join(dir, "data.matricula-online.eu.json"), JSON.stringify({ recent: [], robots: { at: Date.now(), status: 200, groups: [{ agents: ["*"], allow: [], disallow: [] }] } }));
  await assert.rejects(
    politeGet("https://data.matricula-online.eu/de/suchen/?q=Novak", { stateDir: dir, hosts: ["data.matricula-online.eu"], robots: true }),
    (e: unknown) => e instanceof NetError && e.failure === "robots" && /\/\*\/suchen/.test(e.message),
  );
});

test("at the same level the stricter entry holds, whatever the order of the list: a person's browser, restricted, a slower pace, the host's own", () => {
  const site: KnownTerms = { host: "lhota.example.org", name: "Archiv Lhota", level: "restricted", scope: "the site" };
  const book: KnownTerms = { host: "matriky.lhota.example.org", name: "Archiv Lhota (matriky)", level: "restricted", browserOnly: true, quoteFrom: "robots", scope: "a person's browser only" };
  const pick = (all: KnownTerms[], host: string) => strictestEntry(all.filter((k) => within(host, k.host)));
  // the site's entry above the host, listed first, cannot lift what the host's own says
  assert.equal(pick([site, book], "matriky.lhota.example.org")?.browserOnly, true);
  assert.equal(pick([book, site], "matriky.lhota.example.org")?.browserOnly, true);
  assert.equal(pick([site, book], "www.lhota.example.org"), site, "another host of the site: the site's entry");
  // restricted before unknown at the same rank (it is known)
  const unknown: KnownTerms = { host: "lhota.example.org", level: "unknown" };
  assert.equal(pick([unknown, { ...site, host: "katalog.lhota.example.org" }], "katalog.lhota.example.org")?.level, "restricted");
  assert.equal(pick([{ ...site, host: "katalog.lhota.example.org" }, unknown], "katalog.lhota.example.org")?.level, "restricted");
  // a slower pace, then the more specific host
  const slow: KnownTerms = { host: "lhota.example.org", level: "allowed", pace: { minIntervalMs: 60_000 } };
  const own: KnownTerms = { host: "index.lhota.example.org", level: "allowed", scope: "the index" };
  assert.equal(pick([own, slow], "index.lhota.example.org"), slow);
  assert.equal(pick([{ ...slow, pace: undefined }, own], "index.lhota.example.org"), own);
  assert.equal(pick([own, { ...slow, pace: undefined }], "index.lhota.example.org"), own);
  // a stricter level still wins over all of it
  const manual: KnownTerms = { host: "lhota.example.org", level: "manual" };
  assert.equal(pick([book, manual], "matriky.lhota.example.org"), manual);
  // strom's own list: no host there is lifted by an entry of its site
  for (const k of shippedTerms()) {
    const hits = shippedTerms().filter((x) => within(k.host, x.host));
    const got = strictestEntry(hits)!;
    assert.ok(!hits.some((x) => x.browserOnly && x.level === got.level) || got.browserOnly, `${k.host}: a person's browser only`);
  }
});

test("the list: an archive whose viewer shows its images from a server the list closes whole is by hand only", () => {
  const list = readPack(assetPath("archives.json"));
  const closedWhole = (h: string) => knownDisallow(h).includes("/");
  let seen = 0;
  for (const a of list) {
    for (const from of a.imagesFrom ?? []) {
      assert.ok(list.some((x) => within(from, x.host)), `${a.host}: ${from} is not in the list`);
      if (!closedWhole(from)) continue;
      seen++;
      assert.ok(a.level === "manual" || a.level === "forbidden", `${a.host}: its images come from ${from}, closed to every robot — ${a.level}, not by hand`);
      assert.ok(a.browserOnly, `${a.host}: a person's browser only`);
      assert.match(a.scope ?? "", /by hand only/u, `${a.host}: its scope says so for the agent`);
    }
  }
  assert.ok(seen >= 3, "the reading rooms of ZA Opava and SOA Litoměřice");
});

test("the list: AGAD's galleries by the archive's reply — the scans used freely, the level as before, each cited by the original's place", () => {
  const list = readPack(assetPath("archives.json"));
  for (const host of ["agad.gov.pl", "agadd.home.net.pl", "agadd2.home.net.pl"]) {
    const a = list.find((x) => x.host === host);
    assert.ok(a, host);
    assert.equal(a.level, "unknown", `${host}: the level unchanged — the agent alone, slowly`);
    assert.match(a.quote ?? "", /Skany można pobierać i dowolnie wykorzystywać podając miejsce przechowywania oryginałów/u, host);
    assert.match(a.scope ?? "", /Archiwum Główne Akt Dawnych, <zespół>, sygn\. <n>, s\.\/k\. <n>/u, `${host}: the citation the archive asks for`);
    assert.equal(a.checked, "2026-11-06", host);
    assert.equal(a.quoteFrom, "reply", `${host}: the quote is the archive's reply, not its terms`);
    assert.equal(a.replied, "2026-11-06", host);
  }
});

test("the list: eBadatelna (SOA Praha) by hand only by its robots.txt, the archive's reply beside it, the address bar cited", () => {
  const list = readPack(assetPath("archives.json"));
  const a = list.find((x) => x.host === "ebadatelna.soapraha.cz");
  assert.ok(a);
  // the level and its limits as before: its robots.txt names AI agents, strom never opens its images
  assert.equal(a.level, "manual");
  assert.equal(a.browserOnly, true);
  assert.deepEqual(knownDisallow("ebadatelna.soapraha.cz"), ["/d/", "/a/"]);
  assert.match(a.robots ?? "", /User-agent: ClaudeBot · Disallow: \/ · User-agent: GPTBot · Disallow: \//u, "its robots.txt kept word for word");
  // what it refuses with is its robots.txt (spec 206); the reply beside it word for word, with its day and no address
  assert.match(a.quote ?? "", /User-agent: ClaudeBot \/ Disallow: \/ … User-agent: GPTBot \/ Disallow: \/ …/u);
  assert.equal(a.quoteFrom, "robots");
  assert.equal(a.replied, undefined, "the reply names no robots.txt");
  assert.equal(a.checked, "2026-12-27", "the day its robots.txt was read");
  assert.equal(a.terms, "https://ebadatelna.soapraha.cz/robots.txt");
  const letter = "Pokud si ručně stáhnete snímek do svého PC, není důvod omezovat u takto staženého snímku použití AI agenta.";
  assert.deepEqual(a.more, [{ kind: "letter", quote: letter, checked: "2026-11-12" }]);
  assert.match(a.scope ?? "", /by hand only/u);
  // its second reply (2026-11-27): the limits from one IP address, for a person and an automated system alike — the
  // agent knows them and never suggests a way past them
  assert.match(a.scope ?? "", /reply of 2026-11-27/u);
  assert.match(a.scope ?? "", /one IP address, for a person and an automated system alike/u);
  assert.match(a.scope ?? "", /at most 2 images a second/u);
  assert.match(a.scope ?? "", /a ZIP at most one at a time and at most 10 ZIPs in 24 hours/u);
  assert.match(a.scope ?? "", /may still change/u);
  assert.match(a.scope ?? "", /never suggest a way past them/u);
  assert.match(a.scope ?? "", /address bar/u, "the permanent link of an image: the address in the browser's address bar");
  // SOA Třeboň's reply of 2026-11-05 named its public terms (/Uvod): the day kept, the quote still said as its terms
  for (const host of ["digi.ceskearchivy.cz", "www.ceskearchivy.cz"]) {
    const t = list.find((x) => x.host === host);
    assert.equal(t?.replied, "2026-11-05", host);
    assert.equal(t?.quoteFrom, undefined, `${host}: its terms, not a reply`);
    assert.equal(t?.terms, "https://digi.ceskearchivy.cz/Uvod", host);
    assert.equal(t?.level, "manual", host);
  }
  assert.match(termsText("cs", {}, { host: "digi.ceskearchivy.cz", quote: list.find((x) => x.host === "digi.ceskearchivy.cz")!.quote!, terms: "https://digi.ceskearchivy.cz/Uvod" }), /^Podmínky: „Snímky jsou poskytnuty/u);
  // every reply quoted with its day
  for (const k of list.filter((x) => x.quoteFrom === "reply")) assert.match(k.replied ?? "", /^2026-\d\d-\d\d$/u, k.host);
  // the level as strom gives it: by hand only, the quote said as its robots.txt
  const soap = archiveLevel(settings(), { connector: connector("soap", ["ebadatelna.soapraha.cz"], "unknown"), url: "https://ebadatelna.soapraha.cz/", readOnly: true });
  assert.equal(soap.level, "manual");
  assert.equal(soap.quoteBy, "robots");
  assert.equal(soap.replied, undefined);
  assert.match(termsText("cs", {}, soap), /^Jeho robots\.txt: „User-agent: rodokmen .*\(https:\/\/ebadatelna\.soapraha\.cz\/robots\.txt\)/u);
  // an archive's reply said as a reply, its day in the person's language
  const reply = { quote: letter, quoteBy: "reply" as const, replied: "2026-11-12" };
  const cs = termsText("cs", {}, reply);
  assert.equal(cs, "Písemná odpověď archivu (12. 11. 2026): „Pokud si ručně stáhnete snímek do svého PC, není důvod omezovat u takto staženého snímku použití AI agenta.“");
  const ahmp = termsFor({}, "digi.ahmp.cz")!;
  assert.match(termsText("cs", {}, { host: "digi.ahmp.cz", quote: ahmp.quote! }), /^Písemná odpověď archivu \(7\. 12\. 2026\): „/u, "a question kept without quoteBy: the list says it is a reply");
  assert.match(termsText("en", {}, reply), /^The archive's written reply \(.*2026\): “Pokud si ručně/u);
  assert.match(termsText("de", {}, reply), /^Schriftliche Antwort des Archivs \(12\.11\.2026\): „Pokud/u);
  assert.match(termsText("pl", {}, reply), /^Pisemna odpowiedź archiwum \(12\.11\.2026\): „Pokud/u);
  assert.equal(termsText("cs", {}, { quote: "Lhota", quoteBy: "reply" }), "Písemná odpověď archivu: „Lhota“", "no day: said without it");
});

/** The archives by hand only of strom's list (spec 206): their hosts, whether they have a main quote word for word, what it refuses. */
const BY_HAND: Record<string, { hosts: string[]; kind?: string; refuses?: KnownTerms["refuses"]; more?: string[] }> = {
  "soa-praha": { hosts: ["ebadatelna.soapraha.cz"], kind: "robots", refuses: { ai: ["ClaudeBot", "GPTBot", "Amazonbot"] }, more: ["letter"] },
  "soa-trebon": { hosts: ["digi.ceskearchivy.cz", "www.ceskearchivy.cz"], kind: "terms", refuses: { all: true } },
  ahmp: { hosts: ["digi.ahmp.cz", "katalog.ahmp.cz"], kind: "letter", refuses: { all: true, ai: [], slow: true, humanCheck: true } },
  "soa-litomerice": { hosts: ["digi.soalitomerice.cz", "images.soalitomerice.cz"], kind: "robots", refuses: { all: true, humanCheck: true } },
  "za-opava": { hosts: ["digi.archives.cz", "digi2.archives.cz", "images.archives.cz"], kind: "robots", refuses: { all: true, humanCheck: true } },
  "nacr-digi": { hosts: ["digi.nacr.cz"], kind: "robots", refuses: { all: true } },
  "cuzk-mapy": { hosts: ["archivnimapy.cuzk.cz"] },
  "cuzk-uazk": { hosts: ["uazk.cuzk.gov.cz"], kind: "robots", refuses: { all: true } },
  myheritage: { hosts: ["myheritage.com"], kind: "robots", refuses: { ai: ["Anthropic-ai", "ChatGPT-User", "ClaudeBot", "GPTBot"] } },
  "dfg-viewer": { hosts: ["dfg-viewer.de"], kind: "robots", refuses: { ai: ["ClaudeBot", "GPTBot"] } },
  "gugik-uug": { hosts: ["services.gugik.gov.pl"], kind: "robots", refuses: { all: true } },
  "pamatkovy-katalog": { hosts: ["pamatkovykatalog.cz"], kind: "robots", refuses: { ai: ["GPTBot", "OAI-SearchBot", "ClaudeBot", "Claude-SearchBot", "Google-Extended", "PerplexityBot"] } },
  vodnimlyny: { hosts: ["vodnimlyny.cz"], kind: "robots", refuses: { ai: ["GPTBot", "ClaudeBot", "PerplexityBot"] }, more: ["terms"] },
  metrikai: { hosts: ["metrikai.lt"], kind: "robots", refuses: { ai: ["ClaudeBot", "Claude-SearchBot", "Claude-User", "anthropic-ai", "GPTBot"] } },
  lagis: { hosts: ["lagis.hessen.de", "www.lagis-hessen.de"], kind: "robots", refuses: { ai: ["GrokBot", "xAI-Grok", "Grok-DeepSearch", "meta-externalagent", "Amazonbot", "ImagesiftBot"] }, more: ["terms"] },
  "gov-genealogy": { hosts: ["gov.genealogy.net"], kind: "robots", refuses: { ai: ["GPTBot"] }, more: ["terms"] },
  "online-ofb": { hosts: ["online-ofb.de"], kind: "robots", refuses: { ai: ["GPTBot"] }, more: ["terms"] },
  "wiki-genealogy": { hosts: ["wiki.genealogy.net"] },
  "dir-icm": { hosts: ["dir.icm.edu.pl"] },
  "la-berlin": { hosts: ["content.landesarchiv-berlin.de", "landesarchiv-berlin.de", "www.landesarchiv-berlin.de"], kind: "terms", refuses: { all: true } },
  "la-bw": { hosts: ["www.la-bw.de", "www.landesarchiv-bw.de"], kind: "terms", refuses: { all: true } },
  ancestry: { hosts: ["ancestry.com", "ancestry.de"] },
};

test("the list: the archives by hand only (spec 206) — their hosts, main quote word for word, what it refuses; the same key only for the same level and quote", () => {
  const list = readPack(assetPath("archives.json"));
  const keys = [...new Set(list.flatMap((k) => (k.archive ? [k.archive] : [])))].sort();
  assert.deepEqual(keys, Object.keys(BY_HAND).sort());
  const servers = new Set(list.flatMap((k) => k.imagesFrom ?? []));
  for (const [key, want] of Object.entries(BY_HAND)) {
    assert.match(key, ARCHIVE_KEY);
    const its = list.filter((k) => k.archive === key);
    assert.deepEqual(its.map((k) => k.host).sort(), want.hosts, key);
    // one archive: one level and one main quote (an image server: the quote; its level is what its viewer's archive makes of it)
    assert.equal(new Set(its.filter((k) => !servers.has(k.host)).map((k) => k.level)).size, 1, key);
    assert.equal(new Set(its.map((k) => JSON.stringify([refusalQuote(k)?.kind, refusalQuote(k)?.quote]))).size, 1, key);
    for (const k of its) {
      assert.deepEqual(k.refuses, want.refuses, k.host);
      const q = refusalQuote(k);
      assert.equal(q?.kind, want.kind, k.host);
      assert.deepEqual(q?.more?.map((m) => m.kind), want.more, k.host);
      if (!q) continue;
      assert.ok(k.refuses, `${k.host}: a main quote only of an archive that refuses`);
      for (const name of q.refuses.ai ?? []) assert.ok(q.quote.includes(name), `${k.host}: ${name} is in the quote`);
      assert.ok(q.checked && /^\d{4}-\d\d-\d\d$/.test(q.checked), k.host);
      assert.equal(q.kind === "letter" ? q.url === undefined : /^https:\/\//.test(q.url ?? ""), true, `${k.host}: its address, a letter none`);
      if (q.kind === "robots") assert.match(q.url!, /\/robots\.txt$/, k.host);
    }
  }
  // the place where a task waits (its key is the app's) is the institution by its name, never this key
  for (const k of list.filter((x) => x.archive)) {
    const site = archiveOfSite(k.host)!;
    assert.equal(site.name, k.name!.split("(")[0]!.trim(), k.host);
    assert.notEqual(site.name, k.archive, k.host);
  }
  // the image server belongs to the archive whose viewer shows it
  for (const k of list) for (const s of k.imagesFrom ?? []) if (k.archive) assert.equal(list.find((x) => x.host === s)?.archive, k.archive, s);
  for (const k of list) {
    if (k.refuses) assert.ok(k.archive && k.quote && refusalQuote(k), `${k.host}: refuses only with a quote`);
    assert.ok((k.more ?? []).length <= 2, k.host);
    for (const m of k.more ?? []) assert.ok(["letter", "robots", "terms"].includes(m.kind) && m.quote && (m.kind === "letter" || m.url), k.host);
    for (const q of [k.quote, k.byDefault?.says, ...(k.more ?? []).map((m) => m.quote)]) assert.ok((q ?? "").length <= 4000, `${k.host}: a quote is never cut, so never longer`);
  }
  // words that are not the archive's own are never given as its quote; the person's own account refuses nothing
  for (const h of ["wiki.genealogy.net", "ancestry.com", "archivnimapy.cuzk.cz"]) assert.equal(refusalQuote(termsFor({}, h)!), undefined, h);
  // the words the default way stands on are the main quote, the sentence of its terms beside them
  const lagis = refusalQuote(termsFor({}, "lagis.hessen.de")!)!;
  assert.match(lagis.quote, /^User-agent: GrokBot/);
  assert.equal(lagis.url, "https://lagis.hessen.de/robots.txt");
  assert.match(lagis.more![0]!.quote, /^Downloads und Kopien dieser Seite/);
});

test("the list, every host: a milder way than by hand is closed only at the archives that refuse it themselves (spec 206) — the person's account and all others as before", () => {
  const env = settings();
  const closed: Record<string, string[]> = {};
  const byHand: string[] = [];
  for (const k of shippedTerms()) {
    const a = archiveLevel(env, { url: `https://${k.host}/`, readOnly: true });
    if (a.level === "manual") byHand.push(k.host);
    assert.equal(!!a.closedBy, !!a.handOnly && a.handOnly !== "account", k.host);
    if (a.closedBy) (closed[a.closedBy] ??= []).push(k.host);
    for (const way of ["slow", "browser"] as const) assert.equal(!!closedToWay(a, way), !!a.closedBy, `${k.host} ${way}`);
    assert.equal(closedToWay(a, "manual"), undefined, k.host);
  }
  for (const v of Object.values(closed)) v.sort();
  assert.deepEqual(closed, {
    ai: ["dir.icm.edu.pl", "gov.genealogy.net", "lagis.hessen.de", "metrikai.lt", "online-ofb.de", "wiki.genealogy.net", "www.lagis-hessen.de"],
    closed: ["digi.nacr.cz", "images.archives.cz", "images.soalitomerice.cz"],
    consent: ["content.landesarchiv-berlin.de", "landesarchiv-berlin.de", "www.la-bw.de", "www.landesarchiv-berlin.de", "www.landesarchiv-bw.de"],
  });
  assert.ok(byHand.length >= 10);
  for (const h of ["ancestry.com", "ancestry.de", "digitalnibadatelna.nacr.cz", "vademecum.nacr.cz"]) assert.equal(archiveLevel(env, { url: `https://${h}/`, readOnly: true }).closedBy, undefined, h);
  // a way the person gave before stays, and may be said again; another milder one is not given
  assert.ok(grantWay(env, ["lagis.hessen.de"], "browser", { by: "terminal" }));
  const old = archiveLevel(env, { url: "https://lagis.hessen.de/", readOnly: true });
  assert.deepEqual([old.permission, old.handOnly, allows(old, "images", "browser").ok], ["browser", undefined, true]);
  assert.equal(closedToWay(old, "browser"), undefined);
  assert.ok(closedToWay(old, "slow"));
});

test("the list: census records (spec 106) — the way for strom never milder than the host's level, years and days as data", () => {
  const list = readPack(assetPath("archives.json"));
  const withCensus = list.filter((a) => a.census);
  assert.ok(withCensus.length >= 6, `${withCensus.length}`);
  const rank = (w: string) => (CENSUS_WAYS as readonly string[]).indexOf(w);
  for (const a of withCensus) {
    const c = a.census!;
    assert.ok(rank(c.how) >= 0, `${a.host}: ${c.how}`);
    assert.ok(rank(c.how) >= rank(censusWayFloor(a)), `${a.host}: ${c.how} is milder than its level ${a.level}${a.browserOnly ? " (a person's browser only)" : ""}`);
    assert.match(c.checked ?? "", /^2026-\d\d-\d\d$/u, a.host);
    for (const y of c.years ?? []) assert.ok(Number.isInteger(y) && y > 1700 && y < 2100, `${a.host}: ${y}`);
    for (const w of c.search ?? []) assert.ok(["place", "street", "house", "name"].includes(w), `${a.host}: ${w}`);
    if (c.says) assert.equal(c.says, c.says.normalize("NFC"), a.host);
  }
  // the floor by the level: a forbidden host only a link, a person's browser only by hand
  assert.equal(censusWayFloor({ level: "forbidden" }), "link");
  assert.equal(censusWayFloor({ level: "restricted", browserOnly: true }), "by-hand");
  assert.equal(censusWayFloor({ level: "unknown" }), "slow");
  assert.equal(censusWayFloor({ level: "allowed" }), "agent");
  assert.equal(termsFor({}, "www.mza.cz")?.census?.how, "by-hand");
  assert.equal(termsFor({}, "www.familysearch.org")?.census?.how, "link");
  // the reference days: by country and year, unknown — none (the year alone stands)
  assert.equal(censusDay("CZ", 1857), "1857-10-31");
  assert.equal(censusDay("cz", "1921"), "1921-02-15");
  assert.equal(censusDay("CZ", 1910), "1910-12-31");
  assert.equal(censusDay("CZ", 1850), undefined);
  assert.equal(censusDay("XX", 1900), undefined);
  // the brief of a census task: one line an archive
  const lines = censusHoldings();
  assert.equal(lines.length, withCensus.length);
  assert.ok(lines.some((l) => /mza\.cz.*by hand/u.test(l)), lines.join("\n"));
});

test("the list: the Martin-Opitz-Bibliothek by its reply — a tool one page at a time, slowly; quoted as a reply; cited with its PURL", () => {
  const list = readPack(assetPath("archives.json"));
  const a = list.find((x) => x.host === "digital.martin-opitz-bibliothek.de");
  assert.ok(a);
  // the level as AGAD's: the agent alone, slowly (unknown reads as restricted) — a reply is no public terms with an address
  assert.equal(a.level, "unknown", "the agent alone, slowly — never a load that holds other users back");
  assert.match(a.quote ?? "", /^Sofern es unsere Server nicht in einer Weise belastet/u);
  assert.equal(a.quoteFrom, "reply");
  assert.equal(a.replied, "2026-11-30");
  assert.equal(a.checked, "2026-11-30");
  assert.equal(a.terms, undefined, "its unused Impressum page is no terms");
  assert.equal(a.pace, undefined, "no pace of its own: strom's slow one");
  assert.match(a.scope ?? "", /resolver\/<id>/u, "the permalink to cite");
  assert.match(a.scope ?? "", /online unter: Martin-Opitz-Bibliothek, <PURL> \(abgerufen am DD\.MM\.YYYY\)/u);
});

test("the list: GOV by CompGen's reply (2026-12-13) — Mini-GOV recommended, said in its scope; the level as before, the quote still its public terms, never automated use", () => {
  const list = readPack(assetPath("archives.json"));
  const a = list.find((x) => x.host === "gov.genealogy.net");
  assert.ok(a);
  // a recommendation in a reply is no public terms: the level, the browser only and the quote stay as they were
  assert.deepEqual([a.level, a.browserOnly, a.automatedUse, a.quoteFrom], ["restricted", true, undefined, undefined]);
  assert.equal(a.terms, "https://www.compgen.de/impressum/");
  assert.match(a.quote ?? "", /nur für den privaten, nicht kommerziellen Gebrauch/u);
  assert.equal(a.replied, undefined, "the reply names no public terms the quote follows");
  assert.match(a.scope ?? "", /Mini-GOV \(https:\/\/www\.genealogy\.net\/gov\/minigov\/, under CC BY-ND 4\.0/u);
  assert.match(a.scope ?? "", /reply of 2026-12-13/u);
  assert.match(a.scope ?? "", /neither it nor the web service is used automatically/u);
  assert.equal(a.checked, "2026-12-13");
  // what strom gives: images only with the person's permission, nothing straight through strom
  const level = archiveLevel(settings(), { url: "https://gov.genealogy.net/item/show/LHOTA_X", readOnly: true });
  assert.equal(level.level, "restricted");
  assert.equal(allows(level, "catalogue").ok, false, "only a person's browser goes there");
});

test("the list: an archive's name is its name alone — what of it strom asks is said in its scope (1219)", () => {
  for (const a of readPack(assetPath("archives.json"))) {
    assert.doesNotMatch(a.name ?? "", /\(its /u, `${a.host}: ${a.name}`);
  }
  const list = readPack(assetPath("archives.json"));
  assert.deepEqual(["commons.wikimedia.org", "www.wikidata.org"].map((h) => list.find((x) => x.host === h)?.name), ["Wikimedia Commons", "Wikidata"]);
});

test("a download address strom's list names is no page of an image: only its host, only its paths (1221)", () => {
  assert.equal(isDownloadPath("aron.vychodoceskearchivy.cz", "/api/aron/referencedfiles/0a1b2c3d"), true);
  assert.equal(isDownloadPath("aron.vychodoceskearchivy.cz", "/api/aron/file/0a1b2c3d"), true);
  assert.equal(isDownloadPath("aron.vychodoceskearchivy.cz", "/apu/0a1b2c3d/dao/4e5f/file/6a7b"), false, "the viewer's page");
  assert.equal(isDownloadPath("example.org", "/api/aron/referencedfiles/0a1b2c3d"), false, "another host");
});

test("an archive that moved: what restricts it at its old address holds at the new one until the person decides there; nothing that gives is taken along", () => {
  const OLD = "portal.nacr.cz";
  const NEW = "archiv.gov.cz";
  const list = readPack(assetPath("archives.json"));
  // every old address has an entry of its own, as strict as the new one's
  for (const k of list) for (const h of k.movedFrom ?? []) assert.equal(list.find((x) => x.host === h)?.level, k.level, h);
  const of = (old: ArchiveRecord | undefined, now?: ArchiveRecord) => {
    const env = settings();
    assert.ok(updateArchives(env, (s) => {
      if (old) s.archives[OLD] = old;
      if (now) s.archives[NEW] = now;
    }));
    return archiveLevel(env, { url: `https://${NEW}/`, readOnly: true });
  };
  assert.deepEqual([of(undefined).level, of(undefined).permission], ["allowed", undefined]);
  // a level: the person's, an agent's, strom's own
  for (const floorBy of ["person", "agent", "strom"] as const) assert.equal(of({ floor: "manual", floorBy, floorAt: "2026-11-01T10:00:00.000Z" }).level, "manual", floorBy);
  assert.equal(of({ way: "manual", at: "2026-11-01T10:00:00.000Z", by: "app" }).permission, "manual");
  const refused = of({ refused: { host: OLD, at: "2026-11-01T10:00:00.000Z", status: 403 } });
  assert.deepEqual([refused.level, refused.refused?.host], ["forbidden", OLD]);
  // a permission given there is none here
  assert.equal(of({ way: "browser", at: "2026-11-01T10:00:00.000Z", by: "app" }).permission, undefined);
  // the person's later word at the new address; an earlier one, or an agent's, does not lift it
  const forbidden: ArchiveRecord = { floor: "forbidden", floorBy: "person", floorAt: "2026-12-01T10:00:00.000Z" };
  assert.equal(of(forbidden, { floor: "allowed", floorBy: "person", floorAt: "2026-12-28T10:00:00.000Z" }).level, "allowed");
  assert.equal(of(forbidden, { floor: "allowed", floorBy: "person", floorAt: "2026-11-01T10:00:00.000Z" }).level, "forbidden");
  assert.equal(of(forbidden, { floor: "allowed", floorBy: "agent", floorAt: "2026-12-28T10:00:00.000Z" }).level, "forbidden");
  // the old address itself as before; another host of the state not touched
  const env = settings();
  assert.ok(updateArchives(env, (s) => void (s.archives[OLD] = forbidden)));
  assert.equal(archiveLevel(env, { url: `https://${OLD}/`, readOnly: true }).level, "forbidden");
  assert.equal(archiveLevel(env, { url: "https://na.gov.cz/", readOnly: true }).level, "unknown");
  // the research's record of the archive still at its old address
  const tree = { list: (t: string) => (t === "repository" ? [{ id: "R0001", type: "repository", name: "Národní archiv", url: `https://${OLD}/`, automation: "manual" }] : []) } as unknown as NonNullable<Parameters<typeof archiveLevel>[1]["tree"]>;
  assert.deepEqual([archiveLevel(settings(), { url: `https://${NEW}/`, tree, readOnly: true }).level, archiveLevel(settings(), { url: `https://${NEW}/`, tree, readOnly: true }).repository], ["manual", "R0001"]);
});
