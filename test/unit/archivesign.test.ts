// The request to sign for an archive (core/archivesign.ts, spec 206 V4): each state it may be in and when, two requests
// and two windows at once, what is written and in which order — and that nothing but the person's own window writes it.

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fixedClock } from "../fixed-clock.ts";
import { askNow, askSaid, cancelAsk, declineAsk, FOLLOW_MS, mayAsk, openAsk, readAsk, REQ, requeuedAsk, revokeSigned, signFile, SIGN_ANSWER_MS, SIGN_OPEN_MS, SIGN_SAID_MS, SIGN_STATES, startAsk, writeSigned } from "../../src/core/archivesign.ts";
import { hostState, REFUSED_FOREVER } from "../../src/core/net.ts";
import { signBasis, termsPrint, archiveEntries } from "../../src/core/signed.ts";
import { archiveLevel, KeptChanged, keptOf, knownTerms, loadArchives, updateArchives, type ArchiveRecord } from "../../src/core/terms.ts";
import { settingsKeptFrom } from "../../src/agents/files.ts";
import type { KnownTerms } from "../../src/core/knownterms.ts";

let clock: ReturnType<typeof fixedClock>;
before(() => void (clock = fixedClock()));
after(() => clock.stop());

const MAIN = "archiv.lhota.example";
const IMAGES = "snimky.lhota.example";
const HOSTS = [MAIN, IMAGES];
const quote = "Automatizované stahování jen s písemným souhlasem archivu.";
const entry = (host: string, more: Partial<KnownTerms> = {}): Partial<KnownTerms> => ({ host, name: "Archiv Lhota", archive: "lhota", checked: "2026-11-04", level: "restricted", quote, terms: "https://archiv.lhota.example/pravidla", refuses: { all: true }, byDefault: { way: "manual", why: "consent", says: quote }, ...more });

function place(more: Record<string, string> = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-sign-"));
  const cfg = path.join(dir, "config");
  const net = path.join(dir, "shared", "net");
  fs.mkdirSync(cfg);
  fs.mkdirSync(net, { recursive: true });
  const list = path.join(dir, "list.json");
  const env: Record<string, string> = { HOME: dir, USERPROFILE: dir, STROM_CONFIG_DIR: cfg, STROM_SHARED: path.join(dir, "shared"), STROM_ARCHIVES_FILE: list, STROM_TEST_ANCESTRY: "", ...more };
  const setList = (e: Partial<KnownTerms>[]) => fs.writeFileSync(list, JSON.stringify({ archives: e }));
  setList([entry(MAIN), entry(IMAGES)]);
  const seen = () => keptOf(loadArchives(env), HOSTS);
  const print = () => termsPrint(archiveEntries(knownTerms(env), MAIN));
  const start = (at?: number) => startAsk(env, { key: "lhota", host: MAIN, tree: "t1", terms: print(), hosts: HOSTS, seen: seen() }, at)!;
  const yes = (req: string, at?: number, e: Record<string, string> = env) => writeSigned(e, { req, seen: seen(), hosts: HOSTS, nets: [net] }, at);
  const rec = (h = MAIN): ArchiveRecord => loadArchives(env).archives[h] ?? {};
  const level = () => archiveLevel(env, { url: `https://${MAIN}/kniha/1`, net, readOnly: true });
  return { dir, env, net, setList, start, yes, seen, rec, level, done: () => fs.rmSync(dir, { recursive: true, force: true }) };
}
type Place = ReturnType<typeof place>;
const withPlace = (fn: (p: Place) => void, more?: Record<string, string>) => {
  const p = place(more);
  try {
    fn(p);
  } finally {
    p.done();
  }
};
const none = (p: Place) => assert.deepEqual(HOSTS.map((h) => p.rec(h).signed), [undefined, undefined], "no signature");

test("asked, shown, signed: the signature at every host with the request's words, then the request says signed for an hour", () =>
  withPlace((p) => {
    assert.equal(askSaid(p.env), undefined, "no request: nothing said");
    const a = p.start();
    assert.match(a.req, REQ);
    assert.deepEqual(askSaid(p.env), { req: a.req, key: "lhota", state: "waiting", at: a.asked });
    none(p);
    assert.equal(openAsk(p.env, a.req), "waiting");
    assert.equal(askSaid(p.env)!.opened, true);
    assert.equal(p.yes(a.req), "signed");
    for (const h of HOSTS) {
      const s = p.rec(h).signed!;
      assert.deepEqual({ quote: s.quote, source: s.source, checked: s.checked, tree: s.tree, req: s.req, terms: s.terms }, { quote, source: "https://archiv.lhota.example/pravidla", checked: "2026-11-04", tree: "t1", req: a.req, terms: a.terms });
    }
    assert.ok(p.level().signed, "it holds");
    requeuedAsk(p.env, a.req, 0);
    const at = Date.parse(askSaid(p.env)!.at);
    assert.equal(askSaid(p.env, at + SIGN_SAID_MS - 1)?.state, "signed");
    assert.equal(askSaid(p.env, at + SIGN_SAID_MS), undefined, "an hour later no more");
    // an end never changes
    assert.equal(cancelAsk(p.env, "lhota", a.req), "signed");
    assert.equal(declineAsk(p.env, a.req), "signed");
    assert.equal(openAsk(p.env, a.req), "signed");
    assert.equal(p.yes(a.req), "signed");
    assert.ok(p.rec().signed);
  }));

test("no answer: not-opened after two minutes without a window, timeout ten minutes after it was asked — reckoned, never written", () =>
  withPlace((p) => {
    const a = p.start();
    const asked = Date.parse(a.asked);
    assert.equal(askSaid(p.env, asked + SIGN_OPEN_MS - 1)!.state, "waiting");
    assert.deepEqual(askSaid(p.env, asked + SIGN_OPEN_MS), { req: a.req, key: "lhota", state: "not-opened", at: new Date(asked + SIGN_OPEN_MS).toISOString() });
    assert.equal(readAsk(p.env)!.state, "waiting", "the file as it was");
    assert.equal(openAsk(p.env, a.req, asked + SIGN_OPEN_MS), "not-opened", "a window that comes late asks nothing");
    const b = p.start();
    const t = Date.parse(b.asked);
    openAsk(p.env, b.req, t + 60_000);
    assert.equal(askSaid(p.env, t + SIGN_ANSWER_MS - 1)!.state, "waiting", "the ten minutes run from the asking");
    assert.equal(askSaid(p.env, t + SIGN_ANSWER_MS)!.state, "timeout");
    assert.equal(p.yes(b.req, t + SIGN_ANSWER_MS), "timeout", "a yes after it writes nothing");
    assert.equal(askSaid(p.env, t + SIGN_ANSWER_MS + SIGN_SAID_MS), undefined);
    // a request of a clock put back since never waits on
    assert.equal(askNow(p.env, t - 3_600_000)!.state, "timeout");
    none(p);
  }));

test("no: declined, and no yes after it counts", () =>
  withPlace((p) => {
    const a = p.start();
    openAsk(p.env, a.req);
    assert.equal(declineAsk(p.env, a.req), "declined");
    assert.equal(p.yes(a.req), "declined");
    assert.equal(cancelAsk(p.env, "lhota", a.req), "declined");
    none(p);
  }));

test("called off in the app while the question stands; a request nobody knows is over; another archive's key leaves it", () =>
  withPlace((p) => {
    const a = p.start();
    openAsk(p.env, a.req);
    assert.equal(cancelAsk(p.env, "lhota", "nezname-0000"), "cancelled");
    assert.equal(cancelAsk(p.env, "jiny", a.req), "waiting");
    assert.equal(cancelAsk(p.env, "lhota", a.req), "cancelled");
    assert.equal(p.yes(a.req), "cancelled");
    none(p);
  }));

test("two requests: the new one ends the old, whose window writes nothing; two windows of one: the first answer counts", () =>
  withPlace((p) => {
    const a = p.start();
    openAsk(p.env, a.req);
    const b = p.start();
    assert.notEqual(a.req, b.req);
    assert.equal(p.yes(a.req), "cancelled");
    assert.equal(declineAsk(p.env, a.req), "cancelled");
    assert.equal(askSaid(p.env)!.state, "waiting", "the new one untouched by the old one's window");
    none(p);
    openAsk(p.env, b.req);
    openAsk(p.env, b.req);
    assert.equal(declineAsk(p.env, b.req), "declined");
    assert.equal(p.yes(b.req), "declined");
    none(p);
    const c = p.start();
    openAsk(p.env, c.req);
    assert.equal(p.yes(c.req), "signed");
    assert.equal(declineAsk(p.env, c.req), "signed");
    assert.ok(p.rec().signed);
    // one signed, another request since: the old one is still said as it ended
    p.start();
    assert.equal(cancelAsk(p.env, "lhota", c.req), "signed");
  }));

test("a question nobody was shown has no answer", () =>
  withPlace((p) => {
    const a = p.start();
    assert.equal(p.yes(a.req), "declined");
    none(p);
  }));

test("what the archive says changed between the app and the answer: declined, nothing written; the day it was checked is no change", () =>
  withPlace((p) => {
    const a = p.start();
    openAsk(p.env, a.req);
    p.setList([entry(MAIN), entry(IMAGES, { quote: "Nově: žádné automaty.", byDefault: { way: "manual", why: "consent", says: "Nově: žádné automaty." } })]);
    assert.equal(p.yes(a.req), "declined");
    assert.equal(askSaid(p.env)!.state, "declined");
    none(p);
    const b = p.start();
    openAsk(p.env, b.req);
    p.setList([entry(MAIN, { checked: "2026-11-20" }), entry(IMAGES, { quote: "Nově: žádné automaty.", byDefault: { way: "manual", why: "consent", says: "Nově: žádné automaty." } })]);
    assert.equal(p.yes(b.req), "signed");
    // no words to sign any more
    const c = place();
    const x = c.start();
    openAsk(c.env, x.req);
    c.setList([entry(MAIN), entry(IMAGES, { refuses: undefined })]);
    assert.equal(c.yes(x.req), "declined");
    none(c);
    c.done();
  }));

test("something else decided of the archive meanwhile: looked at again, never written over", () =>
  withPlace((p) => {
    const a = p.start();
    openAsk(p.env, a.req);
    const seen = p.seen();
    updateArchives(p.env, (s) => void (s.archives[MAIN] = { way: "manual", at: new Date().toISOString(), by: "terminal" }));
    assert.throws(() => writeSigned(p.env, { req: a.req, seen, hosts: HOSTS, nets: [p.net] }), KeptChanged);
    assert.equal(askSaid(p.env)!.state, "waiting");
    assert.throws(() => startAsk(p.env, { key: "lhota", host: MAIN, tree: "t1", terms: a.terms, hosts: HOSTS, seen }), KeptChanged);
    assert.equal(askSaid(p.env)!.req, a.req, "the request before it stays");
    none(p);
  }));

test("ended between the two writes: the signature says it was signed", () =>
  withPlace((p) => {
    const a = p.start();
    openAsk(p.env, a.req);
    const waiting = fs.readFileSync(signFile(p.env), "utf8");
    p.yes(a.req);
    fs.writeFileSync(signFile(p.env), waiting);
    // the tasks are not gone through yet: shown still, at most a minute (spec 211)
    assert.deepEqual([askSaid(p.env)!.state, askSaid(p.env)!.opened], ["waiting", true]);
    assert.equal(askSaid(p.env, Date.parse(a.asked) + FOLLOW_MS + 1000)!.state, "signed");
    assert.equal(askSaid(p.env, Date.parse(a.asked) + SIGN_ANSWER_MS)!.state, "signed", "never a timeout");
    assert.equal(cancelAsk(p.env, "lhota", a.req), "signed");
    // taken back then: it was signed, not left waiting
    assert.equal(revokeSigned(p.env, HOSTS, "lhota"), true);
    assert.equal(askSaid(p.env, Date.parse(a.asked) + FOLLOW_MS + 1000)!.state, "signed");
    none(p);
  }));

test("signed is said once the tasks were gone through, with how many the agent takes; a request that ended otherwise never has it", () =>
  withPlace((p) => {
    const a = p.start();
    openAsk(p.env, a.req);
    requeuedAsk(p.env, a.req, 3);
    assert.equal(askSaid(p.env)!.requeued, undefined, "not signed yet");
    p.yes(a.req);
    assert.equal(askSaid(p.env)!.state, "waiting");
    requeuedAsk(p.env, "another", 9);
    assert.equal(askSaid(p.env)!.state, "waiting");
    requeuedAsk(p.env, a.req, 0);
    assert.deepEqual([askSaid(p.env)!.state, askSaid(p.env)!.requeued], ["signed", 0]);
    const b = p.start();
    declineAsk(p.env, b.req);
    requeuedAsk(p.env, b.req, 3);
    assert.deepEqual([askSaid(p.env)!.state, askSaid(p.env)!.requeued], ["declined", undefined]);
  }));

test("a new signature starts again what stopped or ended: paused, lapsed, strom's client refused — never a wait the host asked for", () =>
  withPlace((p) => {
    const at = new Date().toISOString();
    updateArchives(p.env, (s) => {
      s.archives[MAIN] = { paused: { at, answer: "403 Forbidden" }, refused: { host: MAIN, at, status: 403 } };
      s.archives[IMAGES] = { lapsed: { at, quote: "Dřív.", source: "robots.txt" } };
    });
    const waits = Date.now() + 3_600_000;
    fs.writeFileSync(path.join(p.net, `${MAIN}.json`), JSON.stringify({ ...hostState(p.net, MAIN), refusedKind: "client", blockedUntil: REFUSED_FOREVER }));
    fs.writeFileSync(path.join(p.net, `${IMAGES}.json`), JSON.stringify({ ...hostState(p.net, IMAGES), blockedUntil: waits, reason: "429" }));
    const a = p.start();
    openAsk(p.env, a.req);
    assert.equal(p.yes(a.req), "signed");
    for (const h of HOSTS) assert.deepEqual(Object.keys(p.rec(h)), ["signed"], h);
    assert.equal(hostState(p.net, MAIN).blockedUntil, undefined);
    assert.equal(hostState(p.net, IMAGES).blockedUntil, waits, "the host's own wait stays");
    assert.ok(p.level().signed);
  }));

test("taken back: signed, paused and lapsed gone at every host, the archive's waiting request over, another's stays", () =>
  withPlace((p) => {
    const a = p.start();
    openAsk(p.env, a.req);
    p.yes(a.req);
    const b = p.start();
    assert.equal(revokeSigned(p.env, HOSTS, "lhota"), true);
    none(p);
    assert.equal(askSaid(p.env)!.state, "cancelled");
    assert.equal(p.yes(b.req), "cancelled");
    updateArchives(p.env, (s) => {
      for (const h of HOSTS) s.archives[h] = { way: "manual", at: b.at, paused: { at: b.at, answer: "403" }, lapsed: { at: b.at } };
    });
    const c = p.start();
    assert.equal(revokeSigned(p.env, ["jiny.example.org"], "jiny"), true);
    assert.equal(askSaid(p.env)!.state, "waiting", "another archive's");
    revokeSigned(p.env, HOSTS);
    assert.equal(askNow(p.env)!.state, "cancelled");
    assert.equal(c.key, "lhota");
    assert.deepEqual(p.rec(), { way: "manual", at: b.at }, "what the person decided besides stays");
  }));

test("a file not whole is no request; the states are these six", () =>
  withPlace((p) => {
    assert.deepEqual([...SIGN_STATES], ["waiting", "signed", "declined", "cancelled", "timeout", "not-opened"]);
    const a = p.start();
    for (const bad of ["", "[]", "{", "null", JSON.stringify({ ...a, state: "ano" }), JSON.stringify({ ...a, req: "x" }), JSON.stringify({ ...a, req: "../../../../etc" }), JSON.stringify({ ...a, asked: "včera" }), JSON.stringify({ ...a, opened: true }), JSON.stringify({ ...a, terms: undefined })]) {
      fs.writeFileSync(signFile(p.env), bad);
      assert.equal(askSaid(p.env), undefined, bad);
      assert.equal(p.yes(a.req), "cancelled", bad);
    }
    none(p);
  }));

test("only the person's own window writes it: not an agent, one under an agent, the bridge's strom, a script", () =>
  withPlace((p) => {
    const a = p.start();
    openAsk(p.env, a.req);
    const marks: Record<string, string>[] = [{ CLAUDECODE: "1" }, { CODEX_THREAD_ID: "x" }, { STROM_TEST_ANCESTRY: "zsh,claude" }, { STROM_TEST_ANCESTRY: "!" }, { STROM_FOR_APP: "1" }, { STROM_NONINTERACTIVE: "1" }];
    for (const more of marks) {
      const env = { ...p.env, ...more };
      assert.equal(mayAsk(env), false, JSON.stringify(more));
      assert.equal(p.yes(a.req, undefined, env), "declined", JSON.stringify(more));
      none(p);
    }
    assert.equal(mayAsk(p.env), true);
    assert.equal(p.yes(a.req), "signed");
  }));

test("the agents are kept off the request's file as off the archives'", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-sign-kept-"));
  try {
    const kept = settingsKeptFrom(dir, [path.join(dir, "Strom research", "t")]).map((k) => path.basename(k.path));
    assert.ok(kept.includes("archives.json") && kept.includes("archive-sign.json"), kept.join(" "));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("one place in the sources writes a signature", () => {
  const root = path.resolve(import.meta.dirname, "../../src");
  const writes = (fs.readdirSync(root, { recursive: true }) as string[])
    .filter((f) => f.endsWith(".ts"))
    .filter((f) => /\.signed\s*(?:\?\?)?=[^=>]|\bsigned:\s*\{\s*at\b/u.test(fs.readFileSync(path.join(root, f), "utf8").replace(/^\s*(?:\/\/|\*|\/\*).*$/gmu, "")))
    .map((f) => f.split(path.sep).join("/"))
    .sort();
  assert.deepEqual(writes, ["core/archivesign.ts", "core/archivesview.ts"], "archivesview only says it");
  assert.ok(signBasis);
});
