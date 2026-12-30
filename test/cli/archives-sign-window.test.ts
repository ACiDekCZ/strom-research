// The question a person signs an archive by, in the research's own window (spec 206 V4 §6.4): shown only for a request
// that waits, whole words of the archive first, no by default — and no agent, script, device or link alone gets a yes.

import { after, afterEach, before, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit, readJsonFile } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { archivesWorld, item, LIST, request } from "../archives-app.ts";
import { hasTerminal, terminal } from "../terminal.ts";
import { cancelAsk, readAsk, signFile, startAsk } from "../../src/core/archivesign.ts";
import { LinkError, linkText, parseLink } from "../../src/core/links.ts";
import { signBasis } from "../../src/core/signed.ts";
import { keptOf, knownTerms, loadArchives } from "../../src/core/terms.ts";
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
const HAND = "rucni.example";
const QUOTE = LIST.find((a) => a.host === HAND)!.quote;
const setUp = async (lang = "cs") => {
  const w = new World();
  made.push(w);
  await archivesWorld(w, clock.env, { before: async (w) => void (lang !== "cs" && (await w.ok(["lang", lang]))) });
  await w.run(["live", "stop"]);
  w.env.STROM_TEST_ANCESTRY = "";
  const tree = Tree.open(w.cwd, w.env).config.id;
  // the request as strom archives ask keeps it
  const start = (at?: number, env = w.env) => {
    const b = signBasis(knownTerms(env), HAND)!;
    return startAsk(env, { key: HAND, host: HAND, tree, terms: b.basis.terms, hosts: b.hosts, seen: keptOf(loadArchives(env), b.hosts) }, at)!.req;
  };
  const link = (req: string, more: Record<string, string> = {}) => `strom-research://archive?${new URLSearchParams({ tree, host: HAND, do: "sign", req, ...more })}`;
  const open = (req: string, answers: string[], more: { args?: string[]; env?: Record<string, string>; link?: Record<string, string> } = {}) => w.run(["link", "open", link(req, more.link), ...(more.args ?? [])], { tty: true, answers, ...(more.env ? { env: more.env } : {}) });
  return { w, tree, start, link, open };
};
const file = (w: World) => path.join(w.env.STROM_CONFIG_DIR!, "archives.json");
const signed = (w: World) => (fs.existsSync(file(w)) ? readJsonFile(file(w)).archives[HAND]?.signed : undefined);
const state = (w: World) => readAsk(w.env)?.state;

test("asked, the archive's words whole, what is let and who answers for it; yes signs, said with the moment", opts, async () => {
  const { w, start, open } = await setUp();
  const req = start();
  const r = await open(req, ["a", ""]);
  assert.equal(r.code, 0, r.out + r.err);
  const said = r.out;
  for (const part of ["podpis u archivu", `Archiv Ruční Lhota (${HAND})`, `„${QUOTE}“`, "https://www.lhotka.example/podminky, ověřeno 4. 11. 2026", "hledat a filtrovat na webu, otevřít stránku nebo list, uložit právě otevřený snímek", "Mezi kroky aspoň 5 s, nejvýš 120 za hodinu, po 20 krocích pauza", "na odpovědnost toho, kdo podepisuje", "Jen pro Archiv Ruční Lhota, do odvolání", "pravidla webu ho zavírají všem", "Podepsat? [a/N]"]) assert.ok(said.includes(part), `${part}\n${said}`);
  assert.ok(said.indexOf(QUOTE) < said.indexOf("Dovolí se"), "the archive first");
  assert.match(said, /Podepsáno \d+\. \d+\.(?: \d+)? \d\d:\d\d\. Platí pro Archiv Ruční Lhota\./u);
  const s = signed(w);
  assert.deepEqual([s.quote, s.source, s.checked, s.req], [QUOTE, "https://www.lhotka.example/podminky", "2026-11-04", req]);
  assert.equal(state(w), "signed");
  // once: the same link again asks nothing
  const again = await open(req, ["a", ""]);
  assert.match(again.out, /Žádost už neplatí\. Nic se nezměnilo\./u);
  assert.doesNotMatch(again.out, /Podepsat\?/u);
});

test("Enter, no, anything that is not the language's yes, Ctrl-C, the input ended: not signed", opts, async () => {
  const { w, start, open } = await setUp();
  for (const a of ["", "n", "y", "yes", "ok", "1", "podepsat", "\u0003"]) {
    const r = await open(start(), [a, ""]);
    assert.match(r.out, /Nepodepsáno\. Nic se nezměnilo\./u, JSON.stringify(a) + r.out + r.err);
    assert.equal(state(w), "declined", JSON.stringify(a));
    assert.equal(signed(w), undefined, JSON.stringify(a));
  }
  // nobody at the terminal: its input ended
  await w.run(["link", "open", `strom-research://archive?tree=${Tree.open(w.cwd, w.env).config.id}&host=${HAND}&do=sign&req=${start()}`], { tty: true });
  assert.deepEqual([state(w), signed(w)], ["declined", undefined]);
});

test("each language: its question, its yes", opts, async () => {
  for (const [lang, ask, yes, done] of [["en", "Sign? [y/N]", "yes", "Signed "], ["de", "Unterschreiben? [j/N]", "J", "Unterschrieben "], ["pl", "Podpisać? [t/N]", "tak", "Podpisano "]] as const) {
    const { w, start, open } = await setUp(lang);
    const no = await open(start(), [yes === "yes" ? "ano" : "y", ""]);
    assert.ok(no.out.includes(ask), no.out);
    assert.ok(no.out.includes(QUOTE), "word for word, not translated");
    assert.equal(signed(w), undefined, lang);
    const r = await open(start(), [yes, ""]);
    assert.ok(r.out.includes(done), r.out + r.err);
    assert.ok(signed(w), lang);
  }
});

test("never an agent, one under an agent, the bridge's strom, a script, --json, --yes: no question, not a word of it, nothing written", opts, async () => {
  const { w, start, open } = await setUp();
  const req = start();
  const was = fs.readFileSync(signFile(w.env), "utf8");
  const quiet = async (what: string, more: Parameters<typeof open>[2]) => {
    const r = await open(req, ["a", "a", ""], more);
    assert.doesNotMatch(r.out + r.err, /podeps|podpis|\bsign(?:ed|ature)?\b|Žádost|prohlížeč/iu, `${what}: ${r.out}${r.err}`);
    assert.equal(signed(w), undefined, what);
    assert.equal(fs.readFileSync(signFile(w.env), "utf8"), was, what);
  };
  for (const env of [{ CLAUDECODE: "1" }, { CODEX_SANDBOX: "seatbelt" }, { STROM_FOR_APP: "1" }, { STROM_NONINTERACTIVE: "1" }, { STROM_TEST_ANCESTRY: "zsh,claude" }, { STROM_TEST_ANCESTRY: "!" }] as Record<string, string>[]) await quiet(JSON.stringify(env), { env });
  for (const args of [["--json"], ["--yes"]]) await quiet(args[0]!, { args });
  // a person after all of that: the request still waits for them
  assert.match((await open(req, ["a", ""])).out, /Podepsáno/u);
});

test("a link alone opens nothing: no request, another's id, another archive or research; its parts exactly", opts, async () => {
  const { w, tree, start, link, open } = await setUp();
  const over = /Žádost už neplatí\. Nic se nezměnilo\./u;
  assert.match((await open("7f3c9a10-5d1e", ["a", ""])).out, over);
  const req = start();
  assert.match((await open("7f3c9a10-5d1e", ["a", ""])).out, over);
  assert.match((await open(req, ["a", ""], { link: { host: "www.lhotka.example" } })).out, over);
  assert.equal(signed(w), undefined);
  assert.equal(state(w), "waiting", "the request untouched");
  const l = parseLink(link(req));
  assert.deepEqual(l, { action: "archive", tree, host: HAND, do: "sign", req });
  assert.equal(linkText(l as Parameters<typeof linkText>[0]), link(req));
  assert.deepEqual(parseLink(`strom-research://archive?tree=${tree}&host=${HAND}`), { action: "archive", tree, host: HAND });
  for (const bad of ["&do=sign", `&req=${req}`, "&do=sign&req=x", `&do=yes&req=${req}`, `&do=signed&req=${req}`, "&do=sign&req=../../../etc"]) assert.throws(() => parseLink(`strom-research://archive?tree=${tree}&host=${HAND}${bad}`), LinkError, bad);
});

test("ended before it is asked: too late, called off in the app, a newer request", opts, async () => {
  const { w, start, open } = await setUp();
  const late = start(Date.now() - 3 * 60_000);
  assert.match((await open(late, ["a", ""])).out, /Žádost už neplatí/u);
  const req = start();
  cancelAsk(w.env, HAND, req);
  assert.match((await open(req, ["a", ""])).out, /Žádost už neplatí|Zrušeno v aplikaci/u);
  const old = start();
  start();
  assert.match((await open(old, ["a", ""])).out, /Žádost už neplatí/u);
  assert.equal(signed(w), undefined);
});

test("what the archive says changed since the app asked: said, declined, nothing signed", opts, async () => {
  const { w, start, open } = await setUp();
  const list = (quote: string) => fs.writeFileSync(w.env.STROM_ARCHIVES_FILE!, JSON.stringify({ archives: LIST.map((a) => (a.host === HAND ? { ...a, quote } : a)) }));
  const a = start();
  list("Snímky jen v badatelně.");
  assert.match((await open(a, ["a", ""])).out, /už platí něco jiného než při žádosti\. Nic se nepodepsalo\./u);
  assert.equal(state(w), "declined");
  list(QUOTE);
  // it refuses nothing word for word any more: nothing there to sign
  const b = start();
  fs.writeFileSync(w.env.STROM_ARCHIVES_FILE!, JSON.stringify({ archives: LIST.map((x) => (x.host === HAND ? { ...x, refuses: undefined } : x)) }));
  assert.match((await open(b, ["a", ""])).out, /Nic se nepodepsalo/u);
  assert.equal(state(w), "declined");
  assert.equal(signed(w), undefined);
});

const CLI = path.resolve(import.meta.dirname, "..", "..", "src", "cli.ts");
const inTerminal = (w: World, link: string, env: Record<string, string> = {}) => terminal([process.execPath, CLI, "link", "open", link], { cwd: w.cwd, env: { ...w.env, ...env } as Record<string, string> });
const real = { ...opts, skip: opts.skip || !hasTerminal };

test("in a real terminal, from the app to the revocation: asked over the bridge, the window opened, signed, the row signed; taken back in the app", real, async () => {
  const { w, link } = await setUp();
  await w.ok(["live", "start", "--json"]);
  const { url } = readJsonFile(path.join(w.cwd, ".strom", "live.json")) as { url: string };
  const sign = async () => (await request("GET", `${url}/status`)).body.archives.sign;
  const row = async () => item((await request("GET", `${url}/archives`)).body, HAND);
  const { req } = (await request("POST", `${url}/archives/sign`, { key: HAND, do: "start" })).body;
  assert.equal((await sign()).state, "waiting");
  const at = inTerminal(w, link(req));
  await at.shows("Podepsat? [a/N]");
  assert.deepEqual([(await sign()).state, (await sign()).opened, (await row()).route], ["waiting", true, "manual"]);
  at.type("a\r");
  await at.shows("Podepsáno ");
  await at.shows("Enter zavře okno.");
  at.type("\r");
  assert.equal((await at.ended).code, 0);
  assert.equal((await sign()).state, "signed");
  const now = await row();
  assert.deepEqual([now.route, now.signed.quoteAtSign], ["signed", QUOTE]);
  const back = await request("POST", `${url}/archives/revoke`, { key: HAND });
  assert.deepEqual([back.status, back.body.item.route, back.body.item.signed], [200, "manual", undefined]);
  assert.equal(signed(w), undefined);
});

test("in a real terminal: a yes typed ahead is no answer; Ctrl-C and the window closed are no; called off in the app while asked, the window ends by itself", real, async () => {
  const { w, start, link } = await setUp();
  // typed before the question: thrown away, the question still stands — its Enter is no
  const ahead = inTerminal(w, link(start()));
  ahead.type("a\ra\ra\r");
  await ahead.shows("Podepsat? [a/N]");
  assert.equal(signed(w), undefined);
  ahead.type("\r");
  await ahead.shows("Nepodepsáno. Nic se nezměnilo.");
  ahead.type("\r");
  await ahead.ended;
  assert.deepEqual([state(w), signed(w)], ["declined", undefined]);

  const ctrl = inTerminal(w, link(start()));
  await ctrl.shows("Podepsat? [a/N]");
  ctrl.type("\u0003");
  await ctrl.shows("Nepodepsáno. Nic se nezměnilo.");
  ctrl.type("\r");
  await ctrl.ended;
  assert.deepEqual([state(w), signed(w)], ["declined", undefined]);

  const shut = inTerminal(w, link(start()));
  await shut.shows("Podepsat? [a/N]");
  shut.close();
  const end = await shut.ended;
  assert.deepEqual([state(w), signed(w)], ["declined", undefined], `${end.code}: ${end.text.slice(-600)}`);

  // two windows of one request: the app calls it off, both say so; a yes after it writes nothing
  const req = start();
  const two = [inTerminal(w, link(req)), inTerminal(w, link(req))];
  for (const x of two) await x.shows("Podepsat? [a/N]");
  assert.equal(cancelAsk(w.env, HAND, req), "cancelled");
  for (const x of two) {
    await x.shows("Zrušeno v aplikaci. Nic se nezměnilo.");
    x.type("a\r");
    await x.ended;
  }
  assert.deepEqual([state(w), signed(w)], ["cancelled", undefined]);

  // one of two windows answers: the other says it was, and asks no more
  const both = start();
  const first = inTerminal(w, link(both));
  await first.shows("Podepsat? [a/N]");
  const other = inTerminal(w, link(both));
  await other.shows("Podepsat? [a/N]");
  first.type("n\r");
  await other.shows("Na žádost už odpovědělo jiné okno.");
  for (const x of [first, other]) x.type("\r");
  await Promise.all([first.ended, other.ended]);
  assert.deepEqual([state(w), signed(w)], ["declined", undefined]);
});
