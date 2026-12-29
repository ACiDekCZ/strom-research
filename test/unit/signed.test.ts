// The person's signed consent to an archive that keeps its images for a person's hand itself (core/signed.ts, spec 206
// U4): what counts as one, what it stands on, what stops it and what ends it — and that nothing but a new one starts it
// again. How one is given: core/archivesign.ts; these tests put it into settings of their own.

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fixedClock } from "../fixed-clock.ts";
import { archiveEntries, shortAnswer, signable, signBasis, signedOf, termsPrint, type Signed } from "../../src/core/signed.ts";
import { allows, archiveLevel, grantWay, keepNetVerdict, knownTerms, liftRefusal, pauseSigned, revokeWay, settleSigned, wayOf, type ArchiveRecord } from "../../src/core/terms.ts";
import type { KnownTerms } from "../../src/core/knownterms.ts";

let clock: ReturnType<typeof fixedClock>;
before(() => void (clock = fixedClock()));
after(() => clock.stop());

const MAIN = "archiv.lhota.example";
const IMAGES = "images.lhota.example";
const OTHER = "jiny.example.org";
const quote = "Automatizované stahování jen s písemným souhlasem archivu.";
const entry = (host: string, more: Partial<KnownTerms> = {}): Partial<KnownTerms> => ({ host, name: "Archiv Lhota", archive: "lhota", checked: "2026-11-04", level: "restricted", quote, terms: "https://archiv.lhota.example/pravidla", refuses: { all: true }, byDefault: { way: "manual", why: "consent", says: quote }, ...more });

/** Settings of a test's own, its list of archives, its shared folder. */
function place(entries: Partial<KnownTerms>[] = [entry(MAIN), entry(IMAGES, { disallow: ["/"], robots: "User-agent: *\nDisallow: /" })]) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-signed-"));
  const cfg = path.join(dir, "config");
  const net = path.join(dir, "shared", "net");
  fs.mkdirSync(cfg);
  fs.mkdirSync(net, { recursive: true });
  const list = path.join(dir, "list.json");
  const env: Record<string, string> = { HOME: dir, USERPROFILE: dir, STROM_CONFIG_DIR: cfg, STROM_SHARED: path.join(dir, "shared"), STROM_ARCHIVES_FILE: list };
  const setList = (e: Partial<KnownTerms>[]) => fs.writeFileSync(list, JSON.stringify({ archives: e }));
  setList(entries);
  const file = path.join(cfg, "archives.json");
  const read = (): Record<string, ArchiveRecord> => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")).archives : {});
  const write = (archives: Record<string, unknown>) => fs.writeFileSync(file, JSON.stringify({ version: 1, archives }));
  const sign = (o: { at?: string; hosts?: string[]; more?: Record<string, unknown> } = {}): Signed => {
    const b = signBasis(knownTerms(env), MAIN, [net])!;
    const signed = { at: o.at ?? "2026-11-10T10:00:00.000Z", ...b.basis, tree: "t1", ...o.more } as Signed;
    write(Object.fromEntries((o.hosts ?? b.hosts).map((h) => [h, { signed }])));
    return signed;
  };
  const level = (host = MAIN, readOnly = true) => archiveLevel(env, { url: `https://${host}/kniha/1`, net, readOnly });
  return { dir, env, net, setList, read, write, sign, level, done: () => fs.rmSync(dir, { recursive: true, force: true }) };
}

test("a signature is whole or none: each field looked at, one of later than now is none", () => {
  const good = { at: "2026-11-10T10:00:00.000Z", quote, source: "robots.txt", terms: `sha256:${"a".repeat(64)}` };
  assert.ok(signedOf({ signed: good } as ArchiveRecord));
  assert.ok(signedOf({ signed: { ...good, source: "", cosi: 1 } } as ArchiveRecord), "a letter has no page; a field of a newer strom is left as it is");
  for (const bad of [true, "ano", [], {}, { ...good, at: "včera" }, { ...good, at: "2030-01-01T00:00:00Z" }, { ...good, quote: " " }, { ...good, source: 1 }, { ...good, terms: "sha256:abc" }, { ...good, terms: undefined }])
    assert.equal(signedOf({ signed: bad } as unknown as ArchiveRecord), undefined, JSON.stringify(bad));
});

test("one archive, all its hosts: signed at each it holds at each; at one of them alone it is as none", () => {
  const p = place();
  try {
    assert.deepEqual(archiveEntries(knownTerms(p.env), IMAGES).map((k) => k.host).sort(), [MAIN, IMAGES].sort());
    assert.equal(p.level().signed, undefined);
    const s = p.sign();
    for (const h of [MAIN, IMAGES]) assert.equal(p.level(h).signed?.at, s.at, h);
    // the level and the way stay by hand: what an older strom, a connector and the catalogue go by
    assert.equal(wayOf(p.level()), "manual");
    p.sign({ hosts: [MAIN] });
    for (const h of [MAIN, IMAGES]) assert.equal(p.level(h).signed, undefined, h);
    // a host the archive has none in common with, and one not in the list
    p.write({ [OTHER]: { signed: s } });
    assert.equal(p.level(OTHER).signed, undefined);
  } finally {
    p.done();
  }
});

test("allows(): the images through the browser alone, and only given the signature", () => {
  const p = place();
  try {
    p.sign();
    const a = p.level();
    assert.equal(allows(a, "images", "browser").ok, false, "a caller that does not give it has the archive by hand");
    assert.deepEqual(allows(a, "images", "browser", a.signed), { ok: true, human: true });
    for (const [what, route] of [["images", "direct"], ["pages", "direct"], ["catalogue", "direct"], ["pages", "browser"], ["catalogue", "browser"]] as const)
      assert.deepEqual(allows(a, what, route, a.signed), allows(a, what, route), `${what} ${route}`);
    assert.equal(allows({ ...a, level: "forbidden" }, "images", "browser", a.signed).ok, false);
  } finally {
    p.done();
  }
});

test("other words lapse it at every host, the day they were checked alone does not; nothing starts it again", () => {
  const p = place();
  try {
    const s = p.sign();
    p.setList([entry(MAIN, { checked: "2026-12-20" }), entry(IMAGES, { checked: "2026-12-20", disallow: ["/"], robots: "User-agent: *\nDisallow: /" })]);
    assert.equal(p.level().signed?.at, s.at);
    const other = "Stahování roboty je zakázáno.";
    p.setList([entry(MAIN, { quote: other, byDefault: { way: "manual", why: "consent", says: other } }), entry(IMAGES, { disallow: ["/"], robots: "User-agent: *\nDisallow: /" })]);
    // read only: it lapsed, nothing written yet
    assert.equal(p.level(IMAGES).signed, undefined);
    assert.ok(p.level(IMAGES).lapsed);
    assert.ok(p.read()[MAIN]!.signed);
    p.level(MAIN, false);
    for (const h of [MAIN, IMAGES]) {
      const r = p.read()[h]!;
      assert.equal(r.signed, undefined, h);
      assert.deepEqual({ ...r.lapsed, at: "" }, { at: "", signedAt: s.at, quote: s.quote, source: s.source, covers: ["images"] });
      assert.match(r.lapsed!.at, /^2026-11-18T/);
    }
    // the words as they were again: it stays lapsed, and so with a signature beside it (only a new one takes it away)
    p.setList([entry(MAIN), entry(IMAGES, { disallow: ["/"], robots: "User-agent: *\nDisallow: /" })]);
    assert.ok(p.level().lapsed);
    const all = p.read();
    p.write({ ...all, [MAIN]: { ...all[MAIN], signed: s }, [IMAGES]: { signed: s } });
    assert.equal(p.level().signed, undefined);
  } finally {
    p.done();
  }
});

test("a stricter robots.txt met at work lapses it, one as signed or milder does not", () => {
  const p = place();
  const robots = (ai: string[], all = false) => ({ at: Date.now(), status: 200, groups: all ? [{ agents: ["*"], rules: [{ allow: false, path: "/" }] }] : [], ...(ai.length ? { ai } : {}) }) as never;
  try {
    p.sign({ more: { robots: { ai: ["gptbot"] } } });
    settleSigned(p.env, MAIN, p.net, robots(["GPTBot"]));
    settleSigned(p.env, MAIN, p.net, robots([]));
    keepNetVerdict(p.env, undefined, { host: MAIN, robots: robots([]) });
    assert.ok(p.level().signed);
    settleSigned(p.env, MAIN, p.net, robots(["GPTBot", "Claude-User"]));
    assert.ok(p.read()[IMAGES]!.lapsed);
    assert.equal(p.level().signed, undefined);
  } finally {
    p.done();
  }
});

test("401 and 403 pause it at once at every host, a login, 429 and 503 do not; lifting the refusal does not start it again", () => {
  const p = place();
  const no = (status: number, kind: string) => keepNetVerdict(p.env, undefined, { host: IMAGES, refused: { kind: kind as never, status, at: Date.now(), until: Date.now() + 3600_000 } });
  try {
    const s = p.sign();
    no(401, "login");
    no(429, "client");
    no(503, "client");
    assert.ok(p.read()[MAIN]!.signed);
    p.sign();
    no(403, "auth");
    for (const h of [MAIN, IMAGES]) {
      const r = p.read()[h]!;
      assert.equal(r.signed, undefined, h);
      assert.deepEqual({ answer: r.paused!.answer, signedAt: r.paused!.signedAt }, { answer: "403", signedAt: s.at });
      assert.ok(p.level(h).paused, h);
    }
    liftRefusal(p.env, IMAGES);
    assert.ok(p.level().paused);
    assert.equal(p.level().signed, undefined);
    // no signature, nothing to stop
    p.write({});
    assert.equal(pauseSigned(p.env, MAIN, "403"), false);
    assert.deepEqual(p.read(), {});
  } finally {
    p.done();
  }
});

test("a milder word from before does not come back with a pause; by hand and a decision forgotten take the signature away", () => {
  const p = place();
  try {
    const s = p.sign();
    const all = p.read();
    p.write({ [MAIN]: { ...all[MAIN], way: "browser", at: "2026-10-01T00:00:00Z", by: "terminal" }, [IMAGES]: all[IMAGES] });
    assert.ok(pauseSigned(p.env, MAIN, "  403\nForbidden\u0007 " + "x".repeat(200)));
    assert.notEqual(wayOf(p.level()), "browser");
    assert.equal([...p.read()[MAIN]!.paused!.answer].length, 80);
    p.write({ [MAIN]: { signed: s }, [IMAGES]: { signed: s } });
    assert.ok(grantWay(p.env, [MAIN], "manual", { by: "terminal" }));
    assert.equal(p.read()[MAIN]!.signed, undefined);
    for (const h of [MAIN, IMAGES]) assert.equal(p.level(h).signed, undefined, h);
    p.write({ [MAIN]: { signed: s }, [IMAGES]: { signed: s } });
    revokeWay(p.env, [MAIN]);
    for (const h of [MAIN, IMAGES]) assert.equal(p.level(h).signed, undefined, h);
  } finally {
    p.done();
  }
});

test("settings not verified as the person's: no signature of them counts, a pause does — of the person's own beside them too", () => {
  const p = place();
  const real = path.join(p.dir, "real");
  try {
    p.sign();
    const agent = { ...p.env, STROM_TEST_V2: "1", STROM_TEST_REAL_HOME: real, HOME: real, USERPROFILE: real, CLAUDECODE: "1" };
    const at = (env: Record<string, string>) => archiveLevel(env, { url: `https://${MAIN}/`, net: p.net, readOnly: true });
    assert.ok(at(p.env).signed);
    assert.equal(at(agent).signed, undefined);
    p.write({ [IMAGES]: { paused: { at: "2026-11-11T00:00:00Z", answer: "403" } } });
    assert.ok(at(agent).paused);
    assert.equal(wayOf(at(agent)), "manual");
  } finally {
    p.done();
  }
});

test("what may be signed: words the list quotes, none forbidden; the shipped archives as agreed", () => {
  const known = knownTerms({});
  const may = (h: string) => signable(archiveEntries(known, h));
  for (const h of ["digi.ceskearchivy.cz", "images.soalitomerice.cz", "digi.nacr.cz", "www.landesarchiv-berlin.de", "metrikai.lt", "www.vodnimlyny.cz"]) assert.equal(may(h), true, h);
  for (const h of ["www.ancestry.com", "neznamy.example.org"]) assert.equal(may(h), false, h);
  assert.notEqual(termsPrint(archiveEntries(known, "digi.nacr.cz")), termsPrint(archiveEntries(known, "metrikai.lt")));
  assert.equal(shortAnswer(" \n "), "refused");
});
