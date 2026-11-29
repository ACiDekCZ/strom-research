// A short call per image (1129): in Claude Code, strom media save --image gives each image's page and, under it, a call
// of a few hundred characters for the browser's JavaScript tool — never the whole script (~12,000 characters of capture
// code the agent wrote out again for every image: ~50 s and ~5,000 tokens of its output each, measured on 60 images). The
// tree's hook before the tool gives it the script of that one image as strom media save recorded it (its page, its
// file, the check of the tab's address); run without the hook, the call only says what to do instead (--full: the whole
// script, as other agents get it). Nothing of it reaches the archive's page but that script — no storage, no eval.
// No request leaves this computer: the tab is a stand-in.

import { after, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { SETTLE_MS } from "../../src/core/inboxwait.ts";
import { parseSaveCall, saveCall, SAVE_PAGES_MAX, waitFileBase } from "../../src/core/browser.ts";
import { testHooks } from "../../src/core/net.ts";

const opts = { skip: !hasGit };
let ahead = 0;
testHooks.now = () => Date.now() + ahead;
testHooks.sleep = async (ms) => {
  ahead += ms;
};
after(() => {
  testHooks.sleep = undefined;
  testHooks.now = undefined;
});

const fixtures = path.join(import.meta.dirname, "..", "fixtures", "images");
// an archive strom's list keeps as only a person's browser's (as test/cli/media-save-pages.test.ts), a page of one scan
const PAGE = (n: number | string) => `https://genbaza.pl/skan/4711?n=${n}`;
const CLAUDE = { CLAUDECODE: "1", STROM_TEST_HUMAN_PACE_MS: "1000" };
/** The most a call of one image may be (the card of 1129: hundreds of characters, ≤ ~1,500 even for 10 pages). */
const CALL_MAX = 1500;

const named = (w: World, task: string, n: number) => waitFileBase((JSON.parse(fs.readFileSync(path.join(w.cwd, "strom.json"), "utf8")) as { id: string }).id, task, n);

/** The script run as the tab runs it on `href` (a page showing one image), its download written into the folder. */
async function tab(script: string, href: string, downloads: string, from = "s0001.jpg"): Promise<string> {
  const blobs = new Map<string, Blob>();
  const saves: Promise<void>[] = [];
  const img = { complete: true, naturalWidth: 1600, naturalHeight: 1200, src: `${new URL(href).origin}/img/x.jpg`, currentSrc: "" };
  const document = {
    body: { appendChild: () => undefined },
    images: [img],
    createElement: (kind: string) => {
      if (kind === "canvas") return { width: 0, height: 0, getContext: () => ({ drawImage: () => undefined }), toBlob: (cb: (b: Blob) => void) => cb(new Blob([fs.readFileSync(path.join(fixtures, from))], { type: "image/jpeg" })) };
      const a = { href: "", download: "", remove: () => undefined, click: () => saves.push((async () => fs.writeFileSync(path.join(downloads, a.download), Buffer.from(await blobs.get(a.href)!.arrayBuffer())))()) };
      return a;
    },
  };
  const URLs = { createObjectURL: (b: Blob) => (blobs.set(`blob:${blobs.size}`, b), `blob:${blobs.size - 1}`), revokeObjectURL: () => undefined };
  const u = new URL(href);
  // the page's storage: the script must keep nothing there (the next page of the archive would find it)
  const storage = { setItem: () => assert.fail("the script wrote to the page's storage"), getItem: () => null };
  const AsyncFunction = Object.getPrototypeOf(async () => undefined).constructor;
  const run = new AsyncFunction("location", "fetch", "document", "URL", "setTimeout", "window", "requestAnimationFrame", "localStorage", "sessionStorage", `return ${script}`);
  const line = await run({ origin: u.origin, pathname: u.pathname, search: u.search, hash: u.hash, href }, async (x: string) => assert.fail(`the script asked ${x}`), document, URLs, (f: () => void) => f(), {}, (f: () => void) => f(), storage, storage);
  await Promise.all(saves);
  const past = new Date(Date.now() - 2 * SETTLE_MS);
  for (const f of fs.readdirSync(downloads)) fs.utimesSync(path.join(downloads, f), past, past);
  return String(line);
}

async function research(): Promise<{ w: World; downloads: string }> {
  const w = new World();
  await w.withTree("Lhotákovi");
  await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
  const downloads = path.join(w.dir, "Stažené soubory");
  fs.mkdirSync(downloads);
  await w.ok(["config", "set", "browser.downloads", downloads]);
  await w.ok(["recordset", "add", "Lhota N 1850–1870", "--url", PAGE(1)]); // B1
  await w.ok(["task", "add", "Křest Jana", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T1
  await w.ok(["allow", "archive", "genbaza.pl", "--way", "browser"], { tty: true });
  return { w, downloads };
}

/** Claude Code's hook before a tool of Claude in Chrome, as the tree's settings run it: its answer (empty: let go as given). */
async function hook(w: World, tool: string, input: Record<string, unknown>, use: string): Promise<{ updatedInput?: Record<string, unknown>; permissionDecision?: string; permissionDecisionReason?: string }> {
  const stdin = JSON.stringify({ session_id: "agent-1", cwd: w.cwd, hook_event_name: "PreToolUse", tool_name: `mcp__claude-in-chrome__${tool}`, tool_input: input, tool_use_id: use });
  const r = await w.run(["net", "web", "--hook"], { stdin, env: CLAUDE });
  assert.equal(r.code, 0, r.err);
  return r.out.trim() ? (JSON.parse(r.out) as { hookSpecificOutput: Record<string, never> }).hookSpecificOutput : {};
}

test("ten images, and sixty in six calls: each image's call under ~1,500 characters, never the whole script in the text", opts, async () => {
  const { w } = await research();
  try {
    // the call of one image: hundreds of characters, whatever the batch
    assert.ok(saveCall("T0001", 9).length <= 300, saveCall("T0001", 9));
    const calls: string[] = [];
    for (let from = 1; from <= 60; from += SAVE_PAGES_MAX) {
      const r = await w.ok(["media", "save", "T1", "--image", `${from}-${from + SAVE_PAGES_MAX - 1}`, "--at", PAGE("{n}")], { env: CLAUDE });
      // the capture code is the hook's to give: none of it in what the agent reads and would copy
      assert.doesNotMatch(r.out, /findViewer|createElement|strom-result " \+/u);
      for (let n = from; n < from + SAVE_PAGES_MAX; n++) {
        const at = r.out.indexOf(`   ${n}  ${PAGE(n)}\n`);
        assert.ok(at >= 0, `the page of image ${n}`);
        const call = r.out.slice(at).split("\n")[1]!.trim();
        assert.equal(call, saveCall("T0001", n));
        assert.ok(call.length <= CALL_MAX, `image ${n}: ${call.length} characters`);
        assert.deepEqual(parseSaveCall(call), { task: "T0001", n });
        calls.push(call);
      }
    }
    assert.equal(new Set(calls).size, 60);
    // --json says each image's call too; the whole script stays there for --full's readers
    const j = await w.ok(["media", "save", "T1", "--image", "51-60", "--at", PAGE("{n}"), "--json"], { env: CLAUDE });
    assert.deepEqual(j.json.images.map((i: { call: string }) => i.call), [51, 52, 53, 54, 55, 56, 57, 58, 59, 60].map((n) => saveCall("T0001", n)));
    // one image alone: its call too
    const one = await w.ok(["media", "save", "T1", "--image", "61", "--at", PAGE(61)], { env: CLAUDE });
    assert.ok(one.out.includes(`\n${saveCall("T0001", 61)}\n`), one.out);
    assert.doesNotMatch(one.out, /findViewer/u);
  } finally {
    w.cleanup();
  }
});

test("the hook gives a short call its image's script: it saves that image on its page, refuses another page, and media add takes them", opts, async () => {
  const { w, downloads } = await research();
  try {
    await w.ok(["media", "save", "T1", "--image", "9-18", "--at", PAGE("{n}")], { env: CLAUDE });
    // image 10: its page opened by the agent's navigate (the hook lets it go), then its call — expanded, the tab kept
    assert.equal((await hook(w, "navigate", { url: PAGE(10), tabId: 7 }, "u1")).permissionDecision, undefined);
    const ten = await hook(w, "javascript_tool", { action: "javascript_exec", text: saveCall("T0001", 10), tabId: 7 }, "u2");
    assert.equal(ten.permissionDecision, undefined, "no decision: the agent's permissions decide");
    assert.equal(ten.updatedInput?.tabId, 7);
    assert.equal(ten.updatedInput?.action, "javascript_exec");
    const script = String(ten.updatedInput?.text);
    assert.ok(script.length > 2000 && script.includes(PAGE(10)) && !script.includes(PAGE(11)), "the script of image 10 alone");
    assert.match(await tab(script, PAGE(10), downloads), /^strom-result 10:200:\d+$/u);
    // the same call on another image's page: nothing saved
    assert.match(await tab(script, PAGE(11), downloads), /^strom: this tab shows .* another image than 10 .*nothing saved/u);
    // a tab the hook knows nothing of: kept by its image's page (the same checks of the archive), then expanded
    const nine = await hook(w, "javascript_tool", { action: "javascript_exec", text: saveCall("T0001", 9), tabId: 8 }, "u3");
    assert.match(await tab(String(nine.updatedInput?.text), PAGE(9), downloads, "s0002.jpg"), /^strom-result 9:200:\d+$/u);
    assert.deepEqual(fs.readdirSync(downloads).sort(), [9, 10].map((n) => `${named(w, "T0001", n)}.jpg`).sort());
    // the same call again (the viewer's tiles: strom-wait): the same script, word for word
    assert.equal((await hook(w, "javascript_tool", { action: "javascript_exec", text: saveCall("T0001", 10), tabId: 7 }, "u4")).updatedInput?.text, script);
    const taken = await w.ok(["media", "add", "--inbox", "--waiting"]);
    assert.match(taken.out, /image(s)? 9–10 of B0001 registered/u);
    // an image never given to the browser to save: refused, with what to run
    const none = await hook(w, "javascript_tool", { action: "javascript_exec", text: saveCall("T0001", 40), tabId: 7 }, "u5");
    assert.equal(none.permissionDecision, "deny");
    assert.match(none.permissionDecisionReason ?? "", /image 40 of T0001 was not given to your browser to save .* strom media save T0001 --image 40 --at/u);
    // another script, the old long one of a session begun before: let go as given
    const long = await w.ok(["media", "save", "T1", "--image", "11-12", "--at", PAGE("{n}"), "--full", "--json"], { env: CLAUDE });
    assert.deepEqual(await hook(w, "javascript_tool", { action: "javascript_exec", text: long.json.script, tabId: 7 }, "u6"), {});
    assert.match(await tab(long.json.script, PAGE(12), downloads, "s0003.jpg"), /^strom-result 12:200:\d+$/u);
  } finally {
    w.cleanup();
  }
});

function hostState(w: World, host: string, s: Record<string, unknown>): void {
  const dir = path.join(w.home, "shared", "net");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${host}.json`), JSON.stringify({ recent: [], ...s }));
}

test("a short call strom cannot stand for is never expanded: another task, more code in it, an archive left alone or closed (a tab the hook knows nothing of too); a script past its end saves nothing", opts, async () => {
  const { w, downloads } = await research();
  try {
    await w.ok(["media", "save", "T1", "--image", "9-18", "--at", PAGE("{n}")], { env: CLAUDE });
    await hook(w, "navigate", { url: PAGE(10), tabId: 7 }, "n1");
    const js = (text: string, tabId: number, use: string) => hook(w, "javascript_tool", { action: "javascript_exec", text, tabId }, use);
    // another task with the image's number: no record of it, refused with what to run
    const other = await js(saveCall("T0002", 10), 7, "n2");
    assert.equal(other.permissionDecision, "deny");
    assert.equal(other.updatedInput, undefined);
    assert.match(other.permissionDecisionReason ?? "", /image 10 of T0002 was not given to your browser to save/u);
    // more code than strom gave, or two calls in one: the agent's own script, let go as given (its permissions decide)
    assert.deepEqual(await js(`${saveCall("T0001", 10)}; fetch("https://elsewhere.example/")`, 7, "n3"), {});
    assert.deepEqual(await js("/* strom-save T0001 10 */ /* strom-save T0001 11 */", 7, "n4"), {});
    // the archive left alone now (its limit, a refusal): refused before any script, in the tab the hook knows and in one it does not
    hostState(w, "genbaza.pl", { blockedUntil: Date.now() + 3600_000, reason: "it answered 429" });
    for (const [tabId, use] of [[7, "n5"], [99, "n6"]] as const) {
      const left = await js(saveCall("T0001", 10), tabId, use);
      assert.equal(left.permissionDecision, "deny", `tab ${tabId}`);
      assert.equal(left.updatedInput, undefined, `tab ${tabId}`);
      assert.match(left.permissionDecisionReason ?? "", /genbaza\.pl is left alone until .* it answered 429/u);
    }
    hostState(w, "genbaza.pl", {});
    // its terms forbid automated access now: refused the same way, before any script
    const list = path.join(w.dir, "archives-test.json");
    fs.writeFileSync(list, JSON.stringify({ archives: [{ host: "genbaza.pl", level: "forbidden", terms: "https://genbaza.pl/terms" }] }));
    w.env.STROM_ARCHIVES_FILE = list;
    for (const [tabId, use] of [[7, "n7"], [99, "n8"]] as const) {
      const closed = await js(saveCall("T0001", 10), tabId, use);
      assert.equal(closed.permissionDecision, "deny", `tab ${tabId}`);
      assert.equal(closed.updatedInput, undefined, `tab ${tabId}`);
      assert.match(closed.permissionDecisionReason ?? "", /allow no automated access/u);
    }
    delete w.env.STROM_ARCHIVES_FILE;
    // a record of no page the checks can go by, in a tab the hook knows nothing of: refused, navigate first
    const savesFile = path.join(w.cwd, ".strom", "browser-saves.json");
    const recs = JSON.parse(fs.readFileSync(savesFile, "utf8")) as Record<string, unknown>[];
    fs.writeFileSync(savesFile, JSON.stringify(recs.map((r) => (r.n === 13 ? { ...r, url: "file:///skan/4711?n=13" } : r))));
    const nowhere = await js(saveCall("T0001", 13), 99, "n9");
    assert.equal(nowhere.permissionDecision, "deny");
    assert.equal(nowhere.updatedInput, undefined);
    assert.match(nowhere.permissionDecisionReason ?? "", /navigate to the page of image 13 first/u);
    // the script's end past: given, but it saves nothing and says to run strom media save again
    fs.writeFileSync(savesFile, JSON.stringify(recs.map((r) => (r.n === 12 ? { ...r, until: Date.now() - 1000 } : r))));
    await hook(w, "navigate", { url: PAGE(12), tabId: 7 }, "n10");
    const over = await js(saveCall("T0001", 12), 7, "n11");
    assert.match(await tab(String(over.updatedInput?.text), PAGE(12), downloads), /^strom: this script is over — run strom media save again$/u);
    assert.deepEqual(fs.readdirSync(downloads), []);
  } finally {
    w.cleanup();
  }
});

test("a short call run without the hook says what to do; --full and other agents get the whole script as before", opts, async () => {
  const { w, downloads } = await research();
  try {
    assert.match(await tab(saveCall("T0001", 9), PAGE(9), downloads), /^strom: nothing ran — .* --full prints the whole script$/u);
    assert.deepEqual(fs.readdirSync(downloads), []);
    // not Claude Code (here none: strom run by hand; Codex's browser is code of its own, its hook gives nothing back)
    const r = await w.ok(["media", "save", "T1", "--image", "9-10", "--at", PAGE("{n}")]);
    assert.match(r.out, /the same script for every image of the list/u);
    assert.doesNotMatch(r.out, /strom-save/u);
    const full = await w.ok(["media", "save", "T1", "--image", "9", "--at", PAGE(9), "--full"], { env: CLAUDE });
    assert.match(full.out, /2\. Run this script in that tab/u);
    assert.doesNotMatch(full.out, /strom-save/u);
    // a call with more in it than strom gave is not a call of strom's
    assert.equal(parseSaveCall(`${saveCall("T0001", 9)}; fetch("https://elsewhere.example/")`), undefined);
    assert.equal(parseSaveCall("/* strom-save T0001 0 */"), undefined);
  } finally {
    w.cleanup();
  }
});
