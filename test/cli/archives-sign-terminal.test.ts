// A signed archive in the terminal (spec 206 V4, B7): taken back in one step, nothing asked, by anybody — and the
// signature offered nowhere (§9.2): with an archive that may be signed for, even while the app's request waits, no
// command, help, brief, log or list of what waits has a word of it.

import { after, afterEach, before, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit, readJsonFile } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { archivesWorld, item, request, SIGN_WORDS } from "../archives-app.ts";
import { openAsk, readAsk, startAsk, writeSigned } from "../../src/core/archivesign.ts";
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

const opts = { skip: !hasGit, timeout: 240_000 };
const HAND = "rucni.example";
const AGENT = { CLAUDECODE: "1", STROM_AGENT: "claude", CLAUDE_CODE_SESSION_ID: "agent-odvolani" };
const setUp = async () => {
  const w = new World();
  made.push(w);
  const { url } = await archivesWorld(w, clock.env);
  w.env.STROM_TEST_ANCESTRY = "";
  const tree = Tree.open(w.cwd, w.env).config.id;
  const b = signBasis(knownTerms(w.env), HAND)!;
  const ask = () => startAsk(w.env, { key: HAND, host: HAND, tree, terms: b.basis.terms, hosts: b.hosts, seen: keptOf(loadArchives(w.env), b.hosts) })!.req;
  // as the person's own window writes it (core/archivesign.ts; the window itself: archives-sign-window.test.ts)
  const sign = () => {
    const req = ask();
    openAsk(w.env, req);
    assert.equal(writeSigned(w.env, { req, seen: keptOf(loadArchives(w.env), b.hosts), hosts: b.hosts, nets: [] }), "signed");
  };
  return { w, url, ask, sign };
};
const file = (w: World) => path.join(w.env.STROM_CONFIG_DIR!, "archives.json");
const signed = (w: World) => (fs.existsSync(file(w)) ? readJsonFile(file(w)).archives[HAND]?.signed : undefined);

test("strom allow archive --revoke of a signed archive: the signature alone, nothing asked, an agent's too; a request that waits ends", opts, async () => {
  const { w, url, ask, sign } = await setUp();
  for (const env of [undefined, AGENT]) {
    sign();
    assert.ok(signed(w));
    const r = await w.ok(["allow", "archive", HAND, "--revoke", "--json"], env ? { env } : {});
    assert.deepEqual([JSON.parse(r.out).hosts, signed(w)], [[HAND], undefined]);
    assert.doesNotMatch(r.out + r.err, /podpis|\bsign/iu);
    assert.equal(item((await request("GET", `${url}/archives`)).body, HAND).route, "manual");
  }
  sign();
  ask();
  await w.ok(["allow", "archive", HAND, "--revoke"]);
  assert.deepEqual([signed(w), readAsk(w.env)?.state], [undefined, "cancelled"]);
});

test("the menu's archives: a signed one with since when, taken back by one choice; Enter leaves it; unsigned, no word of it", opts, async () => {
  const { w, sign } = await setUp();
  const WORD = /podpis|podeps|odvolat/iu;
  const settings = async () => (await w.run([], { tty: true, answers: ["8", "4", "0", "0", "0"] })).out;
  assert.doesNotMatch(await settings(), WORD);
  sign();
  const key = /\[(\w+)\] {2}Svolení ke stahování z archivů/u.exec(await settings())?.[1];
  assert.ok(key, await settings());
  const go = async (...answers: string[]) => (await w.run([], { tty: true, answers: ["8", "4", key, "1", ...answers, "0", "0", "0", "0"] })).out;
  const left = await go("");
  assert.match(left, /Archiv Ruční Lhota +Podepsáno [^\n]*: hledání, stránky i snímky přes prohlížeč na vlastní odpovědnost/u);
  assert.match(left, /\[1\] {2}Odvolat – platí hned; práce je pak zase jen ručně/u);
  assert.ok(signed(w), "Enter leaves it");
  const back = await go("1");
  assert.match(back, /Odvoláno \d[^\n]*\. Práce na webu Archiv Ruční Lhota je zase jen ručně\./u, back);
  assert.doesNotMatch(back, /\[a\/N\]|\[A\/n\]/u, "nothing asked");
  assert.equal(signed(w), undefined);
  assert.doesNotMatch(await settings(), WORD);
});

test("never offered: an archive that may be signed for, its request waiting — no output, help, brief, log or waiting has a word of it", opts, async () => {
  const { w, url, ask } = await setUp();
  await w.ok(["recordset", "add", "Ruční Lhota N 1784–1820", "--kinds", "baptism", "--url", `https://${HAND}/kniha/1`]);
  await w.ok(["task", "add", "Křest Anny Lhotákové", "--level", "link", "--where", "B2", "--why", "a", "--done-when", "b"]);
  assert.equal(item((await request("GET", `${url}/archives`)).body, HAND).signable, true);
  ask();
  const quiet = (what: string, said: string) => assert.doesNotMatch(said, SIGN_WORDS, `${what}: ${SIGN_WORDS.exec(said)?.[0]}`);
  const langs = ["cs", "en", "de", "pl"];
  const cases: [string[], Record<string, string>?][] = [
    [["commands", "--json"]],
    [["guide"]],
    [["help", "allow"]],
    [["help", "allow", "archive"]],
    [["help", "archives"]],
    [["help", "link"]],
    [["help", "link", "open"]],
    [["help", "live"]],
    [["recent"]],
    [["session", "list"]],
    [["net", "web", "--check", `https://${HAND}/kniha/1?snimek=2`], AGENT],
    [["brief", "T2"], AGENT],
    [["brief"], AGENT],
    [["allow", "archive"]],
    [["allow", "archive", HAND, "--way", "browser"]],
    [["allow", "archive", HAND, "--way", "browser"], AGENT],
    [["task", "show", "T2", "--json"]],
    ...langs.flatMap((l): [string[], Record<string, string>?][] => [[["help", "--human"], { STROM_LANG: l }], [["doctor"], { STROM_LANG: l }], [[], { STROM_LANG: l }]]),
  ];
  const said = await Promise.all(cases.map(async ([args, env]) => [args.join(" "), await w.run(args, env ? { env } : {})] as const));
  for (const [what, r] of said) {
    // each said something of its own; only the way of an archive no downloader reaches is refused
    assert.equal(r.code, what.includes("--way") ? 2 : 0, `${what}: ${r.err}`);
    quiet(what, r.out + r.err);
  }
  // the hook at the agent's browser, before the page and after it, the archive refusing among them
  await w.ok(["session", "start", "T2"], { env: AGENT });
  for (const [event, response] of [["PreToolUse"], ["PostToolUse", "Kniha 1"], ["PostToolUse", "403 Forbidden"]] as const) {
    const hook = await w.run(["net", "web", "--hook"], {
      env: AGENT,
      stdin: JSON.stringify({ session_id: AGENT.CLAUDE_CODE_SESSION_ID, cwd: w.cwd, hook_event_name: event, tool_name: "mcp__claude-in-chrome__navigate", tool_input: { tabId: 7, url: `https://${HAND}/kniha/1?snimek=2` }, tool_use_id: "u1", ...(response ? { tool_response: [{ type: "text", text: response }] } : {}) }),
    });
    assert.equal(hook.code, 0, hook.err);
    quiet(`the hook ${event} ${response ?? ""}`, hook.out + hook.err);
  }
  // the menu: what waits, the task there, the settings of archives
  for (const l of langs) quiet(`menu ${l}`, (await w.run([], { tty: true, answers: ["3", "1", "0", "0", "8", "4", "0", "0", "0"], env: { STROM_LANG: l } })).out);
  const status = (await request("GET", `${url}/status`)).body;
  assert.equal(status.archives.sign.state, "waiting", "to the person's own browser, in its one place");
  const { sign: _, ...archives } = status.archives;
  quiet("/status", JSON.stringify({ ...status, archives }));
  quiet("/log", (await request("GET", `${url}/log`)).text);
  for (const l of langs) {
    const news = await request("GET", `${url}/whats-new?lang=${l}`);
    assert.equal(news.status, 200);
    quiet(`/whats-new ${l}`, news.text);
  }
  // a way refused, an archive not here: the error and its command
  for (const [p, b, code] of [["route", { key: HAND, route: "browser" }, 409], ["route", { key: "nikde.example", route: "slow" }, 404], ["common", { value: "slow" }, 400]] as const) {
    const no = await request("POST", `${url}/archives/${p}`, b);
    assert.equal(no.status, code, no.text);
    if (no.body.item) delete no.body.item.signable;
    quiet(`archives/${p}`, JSON.stringify(no.body));
  }
  const live = path.join(w.cwd, ".strom", "live.log");
  if (fs.existsSync(live)) quiet("live.log", fs.readFileSync(live, "utf8"));
});
