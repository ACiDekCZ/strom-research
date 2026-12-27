// An archive by hand whose images the person signed for (core/signed.ts, spec 206 U4, B8, B9), as the agent meets it:
// the run, the hook before its browser, the brief, strom net web --check and strom media save give one decision about one
// archive — signed, stopped by the archive, ended by its changed words, taken back, in settings not known as the
// person's. Only the task's images open, one after another at a person's pace; a refusal stops it and the task waits for
// the person's hand with nothing asked. How a person signs: archives-sign-window.test.ts; these put it into their settings.

import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import https from "node:https";
import path from "node:path";
import { fixedClock } from "../fixed-clock.ts";
import { World, hasGit, readJsonFile } from "../helpers.ts";
import { signBasis } from "../../src/core/signed.ts";
import { archiveLevel, browserPace, knownTerms, revokeWay } from "../../src/core/terms.ts";
import { sessionBrowser } from "../../src/core/connector.ts";
import { askTrouble, levelAt } from "../../src/core/archivetrouble.ts";
import { loadSaves } from "../../src/core/browser.ts";
import { treeBrowserArchives } from "../../src/core/browserhelp.ts";
import { testHooks } from "../../src/core/net.ts";
import { Tree } from "../../src/core/tree.ts";
import { waitingFor } from "../../src/core/waiting.ts";
import { retryOf } from "../../src/core/retry.ts";
import type { Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit };
const MAIN = "archiv.lhota.example";
const VIEWER = "snimky.lhota.example";
const BOOK = `https://${MAIN}/kniha/1`;
const page = (n: number) => `https://${MAIN}/kniha/1?snimek=${n}`;
const SID = "agent-podpis";
const AGENT = { CLAUDECODE: "1", STROM_AGENT: "claude", CLAUDE_CODE_SESSION_ID: SID };
const quote = "Automatizované stahování jen s písemným souhlasem archivu.";
const entry = (host: string, more: Record<string, unknown> = {}) => ({ host, name: "Archiv Lhota", archive: "lhota", checked: "2026-11-04", level: "restricted", browserOnly: true, quote, terms: `https://${MAIN}/pravidla`, refuses: { all: true }, byDefault: { way: "manual", why: "consent", says: quote }, ...more });

let clock: ReturnType<typeof fixedClock>;
let ahead = 0;
const pauses: number[] = [];
const net = { request: https.request, get: https.get, hrequest: http.request, hget: http.get };
const asked: string[] = [];
const refuse = (u: unknown) => {
  asked.push(String(u));
  throw new Error("no network in this test");
};
before(() => {
  clock = fixedClock();
  testHooks.now = () => Date.now() + ahead;
  testHooks.sleep = async (ms) => {
    pauses.push(ms);
    ahead += ms;
  };
  Object.assign(https, { request: refuse, get: refuse });
  Object.assign(http, { request: refuse, get: refuse });
});
after(() => {
  Object.assign(https, { request: net.request, get: net.get });
  Object.assign(http, { request: net.hrequest, get: net.hget });
  testHooks.now = undefined;
  testHooks.sleep = undefined;
  clock.stop();
  assert.deepEqual(asked, [], "nothing asked of an archive");
});

const shared = (w: World) => path.join(w.home, "shared");
const file = (w: World) => path.join(w.env.STROM_CONFIG_DIR!, "archives.json");
const stored = (w: World) => (fs.existsSync(file(w)) ? readJsonFile(file(w)) : { archives: {} });
const open = (w: World) => Tree.open(w.cwd, { ...w.env, ...AGENT });
const task = (w: World, id = "T0001") => open(w).get<Task>(id)!;
/** The test's list of archives with these of its fields changed; an undefined one is left out. */
const list = (w: World, more: Record<string, unknown> = {}) => {
  const f = path.join(w.dir, "archives-list.json");
  fs.writeFileSync(f, JSON.stringify({ archives: [entry(MAIN, more), entry(VIEWER, more)] }));
  w.env.STROM_ARCHIVES_FILE = f;
};
/** The person's signature, as the window will write it (spec 206 V4). */
function sign(w: World): void {
  const b = signBasis(knownTerms(w.env), MAIN, [path.join(shared(w), "net")])!;
  const s = stored(w);
  for (const h of b.hosts) s.archives[h] = { signed: { at: "2026-11-10T10:00:00.000Z", ...b.basis, tree: "t1" } };
  fs.writeFileSync(file(w), JSON.stringify({ version: 1, ...s }));
}

async function world(signed = true, more: Record<string, unknown> = {}, started = true): Promise<World> {
  const w = new World();
  await w.withTree("Lhotákovi");
  list(w, more);
  await w.ok(["recordset", "add", "Lhota N 1784–1820", "--kinds", "baptism", "--url", BOOK]); // B0001
  await w.ok(["task", "add", "Křest Jana", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T0001
  const home = w.env.HOME ?? w.home;
  const profile = process.platform === "darwin" ? path.join(home, "Library", "Application Support", "Google", "Chrome") : process.platform === "win32" ? path.join(w.env.LOCALAPPDATA ?? path.join(home, "AppData", "Local"), "Google", "Chrome", "User Data") : path.join(home, ".config", "google-chrome");
  fs.mkdirSync(path.join(profile, "Default", "Extensions", "fcoeoabgfenejglbffodgkkbkcdhcgfn"), { recursive: true });
  if (signed) sign(w);
  if (started) await w.ok(["session", "start", "T1"], { env: AGENT });
  return w;
}

const CHROME = "mcp__claude-in-chrome__";
let uses = 0;
/** The tree's hook at a call of the agent's browser. */
async function hook(w: World, name: string, input: Record<string, unknown>, o: { event?: string; response?: string; env?: Record<string, string> } = {}) {
  const r = await w.run(["net", "web", "--hook"], {
    stdin: JSON.stringify({ session_id: SID, cwd: w.cwd, hook_event_name: o.event ?? "PreToolUse", tool_name: `${CHROME}${name}`, tool_input: { tabId: 7, ...input }, tool_use_id: `u${++uses}`, ...(o.response !== undefined ? { tool_response: [{ type: "text", text: o.response }] } : {}) }),
    env: { ...AGENT, ...o.env },
  });
  assert.equal(r.code, 0, r.err);
  const j = r.out.trim() ? JSON.parse(r.out).hookSpecificOutput : {};
  return { ok: (j.permissionDecision ?? "allow") === "allow", reason: String(j.permissionDecisionReason ?? ""), input: j.updatedInput as { text?: string } | undefined, said: String(j.additionalContext ?? "") };
}
const save = (w: World, n: number, more: string[] = [], env: Record<string, string> = {}) => w.run(["media", "save", "T1", "--image", String(n), "--at", page(n), ...more], { env: { ...AGENT, ...env }, choice: null });

/** What each place that decides says of the archive's image for the task: may the agent's browser open it. */
async function decisions(w: World, env: Record<string, string> = {}): Promise<{ run: boolean; brief: boolean; save: boolean; check: boolean; hook: boolean; said: string }> {
  const tree = Tree.open(w.cwd, { ...w.env, ...AGENT, ...env });
  const run = sessionBrowser(tree, shared(w), tree.get<Task>("T0001")!).on;
  const brief = await w.ok(["brief", "T1"], { env: { ...AGENT, ...env } });
  const saved = await save(w, 4, [], env);
  const check = await w.ok(["net", "web", "--check", page(4), "--browser", "--json"], { env: { ...AGENT, ...env } });
  const nav = await hook(w, "navigate", { url: page(4) }, { env });
  return { run, brief: /the person let your browser save/.test(brief.out), save: saved.code === 0, check: JSON.parse(check.out).data?.allow ?? JSON.parse(check.out).allow, hook: nav.ok, said: [brief.out, saved.out, saved.err, check.out, nav.reason].join("\n") };
}
const all = (v: boolean) => ({ run: v, brief: v, save: v, check: v, hook: v });
const UNSAID = /podpis|\bsigned?\b(?! of the time)|signature|--refused|let your browser save/iu;

test("signed, stopped, ended, taken back, settings not the person's: the run, the brief, media save, net web --check and the hook decide the same", opts, async () => {
  const w = await world();
  try {
    const { said: _s, ...signed } = await decisions(w);
    assert.deepEqual(signed, all(true), "signed");
    // settings not known as the person's: as if there were none
    const strange = { STROM_TEST_V2: "1", STROM_TEST_REAL_HOME: path.join(w.dir, "real home"), STROM_TEST_ANCESTRY: "" };
    const { said: s1, ...unverified } = await decisions(w, strange);
    assert.deepEqual(unverified, all(false), "settings not verified");
    assert.doesNotMatch(s1, UNSAID);
    const was = fs.readFileSync(file(w), "utf8");
    const cases: [string, () => void][] = [
      ["stopped by the archive", () => { const s = stored(w); for (const h of [MAIN, VIEWER]) s.archives[h] = { paused: { at: "2026-11-12T10:00:00.000Z", answer: "403 Forbidden" } }; fs.writeFileSync(file(w), JSON.stringify(s)); }],
      ["ended by its changed words", () => list(w, { quote: "Nikdy.", byDefault: { way: "manual", why: "consent", says: "Nikdy." } })],
      ["taken back", () => void revokeWay(w.env, [MAIN, VIEWER])],
      ["a broken field", () => { const s = stored(w); for (const h of [MAIN, VIEWER]) s.archives[h].signed.terms = "sha256:1"; fs.writeFileSync(file(w), JSON.stringify(s)); }],
    ];
    for (const [name, change] of cases) {
      fs.writeFileSync(file(w), was);
      list(w);
      change();
      const { said, ...d } = await decisions(w);
      assert.deepEqual(d, all(false), name);
      assert.doesNotMatch(said, UNSAID, name);
    }
    // only the date of the check moved: it holds
    fs.writeFileSync(file(w), was);
    list(w, { checked: "2026-11-17" });
    const { said: _d, ...dated } = await decisions(w);
    assert.deepEqual(dated, all(true), "a new date of the check alone");
  } finally {
    w.cleanup();
  }
});

test("signed, the task's session not open: media save says to start it, never to open a page the hook would refuse", opts, async () => {
  const w = await world(true, {}, false);
  try {
    const { said, ...none } = await decisions(w);
    assert.deepEqual([none.save, none.check, none.hook], [false, false, false], "no session: all of them the same");
    const r = await save(w, 4);
    assert.match(r.err, /none is open\. Nothing opened yet\.[\s\S]*strom session start T0001 — then the same strom media save again/);
    assert.doesNotMatch(r.out + r.err, /podpis|\bsigned?\b|signature/iu);
    assert.match(said, /strom session start T0001/);
    assert.equal(fs.existsSync(path.join(w.cwd, ".strom", "browser-saves.json")), false, "nothing kept of it");
    // another task's session: said which
    await w.ok(["task", "add", "Křest Marie", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T0002
    await w.ok(["session", "start", "T2"], { env: AGENT });
    const other = await save(w, 4);
    assert.notEqual(other.code, 0);
    assert.match(other.err, /this one works on T0002[\s\S]*close it first \(strom session close\), then strom session start T0001/);
    await w.ok(["session", "close", "--summary", "x", "--next", "y", "--continue"], { env: AGENT });
    await w.ok(["session", "start", "T1"], { env: AGENT });
    const { said: _s, ...signed } = await decisions(w);
    assert.deepEqual(signed, all(true), "started: open everywhere");
  } finally {
    w.cleanup();
  }
});

test("an archive nobody signed for: by hand everywhere, and nothing hints there is another way; signed, the bridge's archives of the browser do not name it", opts, async () => {
  const w = await world(false);
  try {
    const { said, ...d } = await decisions(w);
    assert.deepEqual(d, all(false));
    assert.doesNotMatch(said, UNSAID);
    const r = await w.ok(["media", "save", "T1", "--refused", "--at", page(4)], { env: AGENT });
    assert.doesNotMatch(r.out, /podpis|\bsign/iu);
    assert.equal(fs.existsSync(file(w)) && !!stored(w).archives[MAIN], false, "nothing kept of it");
    sign(w);
    assert.deepEqual(treeBrowserArchives(open(w), shared(w)), []);
  } finally {
    w.cleanup();
  }
});

test("signed: the image given and the task's book open, nothing else — no other page, no click, no script of the agent's, no web fetch, no strom fetch", opts, async () => {
  const w = await world();
  try {
    assert.ok((await hook(w, "navigate", { url: BOOK })).ok, "the task's book");
    assert.equal((await hook(w, "navigate", { url: page(5) })).ok, false, "an image not asked for");
    const given = await save(w, 4);
    assert.equal(given.code, 0, given.err);
    assert.ok((await hook(w, "navigate", { url: page(4) })).ok);
    for (const url of [page(5), `https://${MAIN}/hledat?q=Lhota`, `https://${MAIN}/kniha/2`, `https://${VIEWER}/`]) assert.equal((await hook(w, "navigate", { url })).ok, false, url);
    // on the image's page: a look and strom's save
    for (const [name, input] of [["computer", { action: "screenshot" }], ["read_page", {}], ["get_page_text", {}]] as const) assert.ok((await hook(w, name, input)).ok, name);
    for (const [name, input] of [["computer", { action: "left_click", coordinate: [5, 5] }], ["computer", { action: "key", text: "ArrowRight" }], ["computer", { action: "scroll" }], ["form_input", { ref: "r", value: "5" }], ["javascript_tool", { text: "location.href = '/kniha/1?snimek=5'" }]] as const) {
      const r = await hook(w, name, input);
      assert.equal(r.ok, false, `${name} ${JSON.stringify(input)}`);
      assert.match(r.reason, /only opens the page of an image this task needs/);
    }
    const call = /\/\* strom-save [^\n]*/u.exec(given.out)![0];
    const run = await hook(w, "javascript_tool", { text: call });
    assert.ok(run.ok, run.reason);
    assert.match(run.input?.text ?? "", /strom-result/);
    // the whole script as strom printed it, its lines broken anew; one letter of it changed: not strom's
    const full = JSON.parse((await w.ok(["media", "save", "T1", "--image", "4", "--at", page(4), "--full", "--json"], { env: AGENT })).out);
    const script: string = (full.data ?? full).script;
    assert.ok((await hook(w, "javascript_tool", { text: script.replace(/\n\s*/gu, "\n") })).ok);
    assert.equal((await hook(w, "javascript_tool", { text: script.replace("location.origin", "location.host") })).ok, false);
    assert.equal((await hook(w, "javascript_tool", { text: `${script}\nlocation.href = "/kniha/1?snimek=5"` })).ok, false);
    // the web fetch and strom's own way stay closed
    const web = await w.run(["net", "web", "--hook"], { stdin: JSON.stringify({ session_id: SID, cwd: w.cwd, hook_event_name: "PreToolUse", tool_name: "WebFetch", tool_input: { url: page(4), prompt: "x" }, tool_use_id: "w1" }), env: AGENT });
    assert.equal(JSON.parse(web.out).hookSpecificOutput.permissionDecision, "deny");
    const a = archiveLevel(w.env, { url: BOOK, net: path.join(shared(w), "net"), readOnly: true });
    assert.equal(a.level === "restricted" || a.level === "manual", true, "its level never moved");
  } finally {
    w.cleanup();
  }
});

test("signed: a person's pace between the pages and its pause after twenty in a row; several images each on its own page, never a batch", opts, async () => {
  const w = await world();
  try {
    const many = await w.run(["media", "save", "T1", "--image", "10-19", "--at", `https://${MAIN}/kniha/1?snimek={n}`], { env: AGENT, choice: null });
    assert.equal(many.code, 0, many.err);
    assert.doesNotMatch(many.out, /strom-batch/);
    assert.ok(loadSaves(w.cwd).every((r) => r.consent && !r.batch));
    pauses.length = 0;
    let opened = 0;
    let held = "";
    for (let n = 10; n < 40 && !held; n++) {
      assert.equal((await save(w, n)).code, 0);
      const at = Date.now() + ahead;
      const r = await hook(w, "navigate", { url: page(n) });
      if (!r.ok) held = r.reason;
      else {
        opened++;
        if (opened > 1) assert.ok(Date.now() + ahead - at >= browserPace(w.env).minIntervalMs - 100, `image ${n}: ${Date.now() + ahead - at} ms`);
        // (a navigate that ran)
        await hook(w, "navigate", { url: page(n) }, { event: "PostToolUse", response: "ok" });
      }
    }
    assert.equal(opened, 20, held);
    assert.match(held, /pace|again|until/);
  } finally {
    w.cleanup();
  }
});

test("the archive refuses an image at work: the signature stops at every host, the task waits for the person's hand, no question, no way back but a new one", opts, async () => {
  const w = await world();
  try {
    const given = await save(w, 4);
    await hook(w, "navigate", { url: page(4) });
    const call = /\/\* strom-save [^\n]*/u.exec(given.out)![0];
    const text = (await hook(w, "javascript_tool", { text: call })).input!.text!;
    const after = await hook(w, "javascript_tool", { text }, { event: "PostToolUse", response: "strom-result 4:403" });
    assert.match(after.said, /refused \(403\)/);
    const s = stored(w);
    for (const h of [MAIN, VIEWER]) {
      assert.equal(s.archives[h].signed, undefined);
      assert.equal(s.archives[h].paused.answer, "403 Forbidden");
    }
    assert.deepEqual((s.pending ?? []).filter((q: { kind: string }) => q.kind === "permission"), [], "nobody asked a way");
    const t = task(w);
    assert.equal(t.state, "waiting");
    assert.equal(t.awaits?.images, "4");
    assert.match(t.waitingOn!, /uložit ručně/);
    assert.deepEqual(loadSaves(w.cwd), []);
    const r = retryOf(open(w), t, { shared: shared(w) })!;
    assert.deepEqual([r.why, r.can, r.until, r.host], ["archive-refused", false, undefined, MAIN]);
    assert.doesNotMatch(r.says, /podpis|\bsign/iu);
    const item = waitingFor(open(w), { shared: shared(w), stories: false, claude: () => true }).find((x) => (x.item as { id?: string }).id === "T0001");
    assert.ok(item, "it waits for the person");
    // neither the person's return, nor done, nor the refusal lifted starts it again
    const wake = await w.run(["task", "wake", "T1", "--retry"], { tty: true });
    assert.notEqual(wake.code, 0);
    assert.doesNotMatch(wake.err, /undefined/);
    assert.equal((await hook(w, "navigate", { url: page(4) })).ok, false);
    await w.run(["allow", "host", MAIN, "--unblock"], { tty: true });
    assert.equal((await save(w, 4)).code !== 0, true);
    assert.ok(stored(w).archives[MAIN].paused);
    // the session closed: it waits on for the person, never back in the queue for the browser
    await w.ok(["session", "close", "--summary", "x", "--next", "y"], { env: AGENT });
    assert.equal(task(w).state, "waiting");
  } finally {
    w.cleanup();
  }
});

test("the agent says the page refused it: the same, and only stricter", opts, async () => {
  const w = await world();
  try {
    await save(w, 4);
    const r = await w.ok(["media", "save", "T1", "--refused", "--at", page(4)], { env: AGENT });
    assert.match(r.out, /waits for images 4 of B0001, saved by the person/);
    assert.equal(stored(w).archives[VIEWER].paused.answer, "access denied");
    assert.equal(task(w).state, "waiting");
    assert.match(task(w).waitingOn!, /ručně/);
    assert.equal((await save(w, 4)).code !== 0, true);
  } finally {
    w.cleanup();
  }
});

test("a login, a check whether a person is there, downloads held back: the person's to do there — asked once, the signature stands", opts, async () => {
  for (const kind of ["login", "check", "downloads"] as const) {
    const w = await world();
    try {
      await save(w, 4);
      const tree = open(w);
      assert.ok(askTrouble({ ...w.env, ...AGENT }, tree, levelAt(tree, BOOK, shared(w))!, { kind, host: MAIN }, { task: "T0001" }), kind);
      const q = (stored(w).pending ?? []).find((x: { trouble?: { kind: string } }) => x.trouble?.kind === kind);
      assert.ok(q, kind);
      assert.deepEqual(q.choices, ["manual"], "no way is offered");
      assert.ok(stored(w).archives[MAIN].signed, kind);
      assert.equal(stored(w).archives[MAIN].paused, undefined);
    } finally {
      w.cleanup();
    }
  }
});

test("taken back or ended while the browser saves: the images not saved are the person's by hand, never resumed for the browser", opts, async () => {
  for (const how of ["back", "ended"]) {
    const w = await world();
    try {
      await save(w, 4);
      if (how === "back") revokeWay(w.env, [MAIN, VIEWER]);
      else list(w, { quote: "Nikdy.", byDefault: { way: "manual", why: "consent", says: "Nikdy." } });
      await w.ok(["session", "close", "--summary", "x", "--next", "y"], { env: AGENT });
      const t = task(w);
      assert.equal(t.state, "waiting", how);
      assert.match(t.waitingOn!, /ručně/, how);
      assert.equal(retryOf(open(w), t, { shared: shared(w) }), undefined, "no return offered, nothing said of why");
      await w.run(["session", "start"], { env: AGENT });
      assert.equal(task(w).state, "waiting", how);
    } finally {
      w.cleanup();
    }
  }
});

test("a catalogue the agent's browser goes through without a signature stays as it was with one: only what the signature opens is kept to the save", opts, async () => {
  // its images by hand, its pages open to the browser
  const more = { browserOnly: undefined };
  const catalogue = `https://${MAIN}/hledat?q=Lhota`;
  const click = { action: "left_click", coordinate: [5, 5] };
  const seen: Record<string, boolean[]> = {};
  for (const signed of [false, true]) {
    const w = await world(signed, more);
    try {
      const at: boolean[] = [];
      at.push((await hook(w, "navigate", { url: catalogue })).ok, (await hook(w, "computer", click)).ok, (await hook(w, "javascript_tool", { text: "document.title" })).ok);
      seen[String(signed)] = at;
      if (!signed) continue;
      await save(w, 4);
      assert.ok((await hook(w, "navigate", { url: page(4) })).ok);
      assert.equal((await hook(w, "computer", click)).ok, false, "on the page of an image");
    } finally {
      w.cleanup();
    }
  }
  assert.deepEqual(seen["true"], seen["false"]);
  assert.deepEqual(seen["false"], [true, true, true]);
});

test("Codex's code that opens a page itself: strom's save alone with it, nothing more of the page; another page refused", opts, async () => {
  const w = await world();
  const env = { CODEX_THREAD_ID: "codex-podpis", STROM_AGENT: "codex", CLAUDECODE: "", CLAUDE_CODE_SESSION_ID: "", STROM_SESSION: "N0001" };
  const js = async (code: string) => {
    const r = await w.run(["net", "web", "--hook"], { stdin: JSON.stringify({ session_id: "codex-podpis", cwd: w.cwd, hook_event_name: "PreToolUse", tool_name: "mcp__node_repl__js", tool_input: { code, title: "x" }, tool_use_id: `c${++uses}` }), env });
    assert.equal(r.code, 0, r.err);
    const j = r.out.trim() ? JSON.parse(r.out).hookSpecificOutput : {};
    return { ok: (j.permissionDecision ?? "allow") === "allow", reason: String(j.permissionDecisionReason ?? "") };
  };
  try {
    const full = JSON.parse((await w.ok(["media", "save", "T1", "--image", "4", "--at", page(4), "--full", "--json"], { env: AGENT })).out);
    const script: string = (full.data ?? full).script;
    const go = `await tab.goto(${JSON.stringify(page(4))});`;
    for (const more of [`await tab.getByText("Další").click();`, `await tab.keyboard.press("ArrowRight");`, `await tab.evaluate(() => fetch("/kniha/1/5.jpg"));`]) {
      const r = await js(`${go} ${more}`);
      assert.equal(r.ok, false, more);
      assert.match(r.reason, /only opens the page of an image this task needs/);
    }
    assert.equal((await js(`await tab.goto(${JSON.stringify(page(5))});`)).ok, false);
    assert.ok((await js(go)).ok);
    const r = await js(`await tab.evaluate(${script});`);
    assert.ok(r.ok, r.reason);
    assert.equal((await js(`await tab.evaluate(${script}); await tab.getByText("Další").click();`)).ok, false);
  } finally {
    w.cleanup();
  }
});

test("a wait for the person's hand where the browser may save the images: refused once with the way on, never for what it may not open", opts, async () => {
  const w = await world();
  try {
    const images = await w.run(["task", "wait", "T1", "--images", "B1:4", "--on", "snímek 4 knihy Lhota"], { env: AGENT, choice: null });
    assert.notEqual(images.code, 0);
    assert.match(images.err, /strom media save T0001 --image <n>/);
    assert.doesNotMatch(images.err, /through the browser"/);
    // the catalogue there is the person's: no browser said to go
    const check = await w.run(["task", "wait", "T1", "--check", `https://${MAIN}/hledat`, "--on", "která kniha Lhoty 1784–1820"], { env: AGENT, choice: null });
    assert.doesNotMatch(check.err, /is ready|media save/);
  } finally {
    w.cleanup();
  }
});

test("no command gives a signature: every way, level and answer the person has leaves none", opts, async () => {
  const w = await world(false);
  try {
    for (const cmd of [["allow", "archive", MAIN], ["allow", "archive", MAIN, "--way", "browser"], ["allow", "archive", MAIN, "--way", "slow"], ["allow", "archive", MAIN, "--way", "manual"], ["config", "set", "archives.mode", "browser"], ["media", "save", "T1", "--image", "4", "--at", page(4)]])
      await w.run(cmd, { tty: true, answers: ["y"] });
    assert.doesNotMatch(fs.existsSync(file(w)) ? fs.readFileSync(file(w), "utf8") : "", /"signed"/);
  } finally {
    w.cleanup();
  }
});
