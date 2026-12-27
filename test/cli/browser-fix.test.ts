// The one step that would let the agent save itself the images a person saves by hand now (spec 156 U2): /status
// browser.fix by agent and state (install the extension, the permission, Claude Code instead), none where nothing
// waits or it would not help, none at all with Codex (1 December 2026); the card hidden by the research through the
// bridge (POST browser/fix) until an archive comes that was not there or the step changes; the terminal (strom's
// orientation, doctor) says the same as the bridge. Also: doctor of a downloads folder set by STROM_BROWSER_DOWNLOADS
// names the variable, never `strom config unset` (1201 N1). No request leaves this computer.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { World, hasGit } from "../helpers.ts";
import { grantWay } from "../../src/core/terms.ts";
import { CLAUDE_IN_CHROME_URL } from "../../src/core/browser.ts";
import { BRIDGE_FEATURES, status } from "../../src/core/live.ts";
import { browserFixKey, browserFixWords, hideBrowserFix, type BrowserFix } from "../../src/core/browserfix.ts";
import { Tree } from "../../src/core/tree.ts";

const opts = { skip: !hasGit };
const BOOK = "https://www.mza.cz/actapublica/matrika/detail/1";
const BOOK2 = "https://vademecum.soalitomerice.cz/vademecum/permalink?xid=1";
const APP = "https://beta.stromapp.info";

/** A research with one book of an archive only a person's browser goes to, and a task waiting for two of its images. */
async function waiting(w: World): Promise<string> {
  const tree = await w.withTree("Lhotákovi");
  w.asks();
  await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
  await w.ok(["recordset", "add", "Lhota N 1784–1820", "--kinds", "baptism", "--places", "Lhota", "--years", "1784-1820", "--access", "online-free", "--url", BOOK]); // B1
  await w.ok(["task", "add", "Křest Jan", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T1
  return tree;
}

const wait = (w: World, task: string, images: string) => w.ok(["task", "wait", task, "--images", images, "--on", "Snímky knihy Lhota N."]);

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

const fixOf = (tree: string, w: World) => (status(tree, w.env) as { browser?: { fix?: BrowserFix } }).browser?.fix;

test("/status browser.fix by agent and state: Claude Code without the extension, without the permission, another agent; none once it saves them, nothing waits, or Codex", opts, async () => {
  const w = new World();
  const tree = await waiting(w);
  try {
    assert.ok(BRIDGE_FEATURES.includes("browser.fix"));
    assert.ok((status(tree, w.env) as { features: string[] }).features.includes("browser.fix"));
    w.agentsHere("claude", "codex", "grok");
    await w.ok(["config", "set", "agent", "claude"]);
    assert.equal(fixOf(tree, w), undefined, "nothing waits: no step");
    await wait(w, "T1", "B1:1-2");

    // Claude Code without Claude in Chrome: install it
    let fix = fixOf(tree, w)!;
    assert.deepEqual(
      { kind: fix.kind, url: fix.url, images: fix.images, tasks: fix.tasks, hosts: fix.archives.map((a) => a.host), key: fix.key, dismissed: fix.dismissed },
      { kind: "install-extension", url: CLAUDE_IN_CHROME_URL, images: 2, tasks: 1, hosts: ["www.mza.cz"], key: browserFixKey("install-extension", ["www.mza.cz"]), dismissed: undefined },
    );
    assert.ok(fix.archives[0]!.title, "the archive's name from strom's list");

    // with the extension, without the permission: the permission for that archive
    extension(w.env.HOME!);
    fix = fixOf(tree, w)!;
    assert.deepEqual([fix.kind, fix.url, fix.archives.map((a) => a.host), fix.images], ["permit", undefined, ["www.mza.cz"], 2]);
    // with the permission: the agent saves them itself — nothing
    grantWay(w.env, ["www.mza.cz"], "browser", { by: "terminal" });
    assert.equal(fixOf(tree, w), undefined);

    // another agent strom keeps no browser of: Claude Code would save them
    await w.ok(["config", "set", "agent", "grok"]);
    fix = fixOf(tree, w)!;
    assert.deepEqual([fix.kind, fix.agent, fix.images, fix.tasks], ["other-agent", "grok", 2, 1]);

    // Codex: no step at all for now (spec 156, 1 December 2026), the state itself as before
    await w.ok(["config", "set", "agent", "codex"]);
    const s = status(tree, w.env) as { browser: { state: string; fix?: unknown } };
    assert.equal(s.browser.state, "agent-without-browser");
    assert.equal("fix" in s.browser, false);

  } finally {
    w.cleanup();
  }
});

test("the terminal says what the bridge says: strom's orientation and doctor give the step of browser.fix in the research language; Codex hears nothing of Claude Code", opts, async () => {
  const w = new World();
  const tree = await waiting(w);
  try {
    w.agentsHere("claude", "codex", "grok");
    await w.ok(["config", "set", "agent", "grok"]);
    await wait(w, "T1", "B1:1-2");
    const fix = fixOf(tree, w)!;
    assert.equal(fix.kind, "other-agent");
    for (const lang of ["en", "cs", "de", "pl"]) {
      const words = browserFixWords(lang, fix);
      assert.doesNotMatch(words, /(?<![\p{L}])(?:[Yy]ou|[Yy]our|[Vv]y|[Vv]áš|[Vv]aše|[Tt]y|Sie|[Dd]u|[Ww]y)(?![\p{L}])/u, `${lang}: impersonal`);
      assert.match(words, /Grok/u, lang);
      const o = (await w.ok([], { env: { STROM_LANG: lang } })).out.replace(/\s+/gu, " ");
      assert.ok(o.includes(words.replace(/\s+/gu, " ")), `${lang}: orientation: ${o}`);
      const d = ((await w.run(["doctor", "--json"], { env: { STROM_LANG: lang } })).json.checks as { name: string; status: string; detail: string; fix?: string }[]).filter((c) => c.name === "browser");
      assert.ok(d.some((c) => c.status === "warn" && c.detail.endsWith(words) && c.fix === "strom agents use claude"), `${lang}: doctor: ${JSON.stringify(d)}`);
    }
    // install-extension: doctor's hint is where to install it
    await w.ok(["config", "set", "agent", "claude"]);
    const ext = fixOf(tree, w)!;
    const d = ((await w.run(["doctor", "--json"], { env: { STROM_LANG: "en" } })).json.checks as { name: string; status: string; detail: string; fix?: string }[]).filter((c) => c.name === "browser");
    assert.ok(d.some((c) => c.status === "warn" && c.detail.endsWith(browserFixWords("en", ext)) && c.fix === CLAUDE_IN_CHROME_URL), JSON.stringify(d));

    // Codex: neither orientation, doctor nor the brief names Claude Code — nothing in its place
    await w.ok(["config", "set", "agent", "codex"]);
    const o = (await w.ok([], { env: { STROM_LANG: "en" } })).out;
    assert.doesNotMatch(o, /Claude Code|Claude in Chrome|would save them itself/);
    const all = (await w.run(["doctor", "--json"], { env: { STROM_LANG: "en" } })).json.checks as { name: string; detail: string; fix?: string }[];
    assert.ok(!all.some((c) => c.name === "browser" && (/Claude Code/.test(c.detail) || c.fix === "strom agents use claude")), JSON.stringify(all.filter((c) => c.name === "browser")));
    assert.doesNotMatch((await w.ok(["brief", "T1"])).out, /strom agents use claude/);
  } finally {
    w.cleanup();
  }
});

test("the card hidden kept by the research: hidden for its step and archives, back once another archive waits or the step changes; shown again", opts, async () => {
  const w = new World();
  const tree = await waiting(w);
  try {
    w.agentsHere("claude", "grok");
    await w.ok(["config", "set", "agent", "claude"]);
    await wait(w, "T1", "B1:1-2");
    const fix = fixOf(tree, w)!;
    assert.equal(hideBrowserFix(tree, "maybe:www.mza.cz"), false, "not a step: nothing written");
    assert.equal(hideBrowserFix(tree, fix.key), true);
    assert.equal(fixOf(tree, w)!.dismissed, true);
    // the note in the terminal stays only while shown (What waits, orientation)
    assert.ok(!(await w.ok([], { env: { STROM_LANG: "en" } })).out.includes(browserFixWords("en", fix)));
    // the step changes (the extension now): shown
    extension(w.env.HOME!);
    assert.equal(fixOf(tree, w)!.kind, "permit");
    assert.equal(fixOf(tree, w)!.dismissed, undefined);
    hideBrowserFix(tree, fixOf(tree, w)!.key);
    assert.equal(fixOf(tree, w)!.dismissed, true);
    // fewer images of the same archive: still hidden; another archive waits: shown
    await w.ok(["recordset", "add", "Praha Z 1800–1830", "--kinds", "burial", "--places", "Praha", "--years", "1800-1830", "--access", "online-free", "--url", BOOK2]); // B2
    await w.ok(["task", "add", "Pohřeb Jan", "--level", "link", "--where", "B2", "--why", "a", "--done-when", "b"]); // T2
    await wait(w, "T2", "B2:5");
    const two = fixOf(tree, w)!;
    assert.deepEqual([two.kind, two.archives.map((a) => a.host).sort(), two.images, two.tasks, two.dismissed], ["permit", ["vademecum.soalitomerice.cz", "www.mza.cz"], 3, 2, undefined]);
    hideBrowserFix(tree, two.key);
    assert.equal(fixOf(tree, w)!.dismissed, true);
    // one archive gone (its permission given): the hide still covers the rest
    grantWay(w.env, ["vademecum.soalitomerice.cz"], "browser", { by: "terminal" });
    assert.deepEqual([fixOf(tree, w)!.archives.map((a) => a.host), fixOf(tree, w)!.dismissed], [["www.mza.cz"], true]);
    // shown again
    hideBrowserFix(tree, undefined);
    assert.equal(fixOf(tree, w)!.dismissed, undefined);
    assert.equal(fs.existsSync(path.join(Tree.open(tree, w.env).root, ".strom", "browser-fix.json")), false);
  } finally {
    w.cleanup();
  }
});

function ask(url: string, body?: unknown): Promise<{ status: number; body: any }> {
  return new Promise((resolve, reject) => {
    const headers: Record<string, string> = { Origin: APP };
    if (body !== undefined) headers["Content-Type"] = "text/plain; charset=utf-8";
    const req = http.request(url, { agent: false, method: body === undefined ? "GET" : "POST", headers }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", (d) => (text += d));
      res.on("end", () => {
        let b: any = text;
        try {
          b = JSON.parse(text);
        } catch {
          // not JSON
        }
        resolve({ status: res.statusCode ?? 0, body: b });
      });
    });
    req.on("error", reject);
    req.end(body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body));
  });
}

test("bridge: POST /browser/fix hides the card of the step shown ({key}), shows it again ({do: \"show\"}); a step changed meanwhile 409 with the step now, a wrong body 400", { ...opts, skip: !hasGit || process.platform === "win32", timeout: 120_000 }, async () => {
  const w = new World();
  const tree = await waiting(w);
  try {
    w.agentsHere("claude");
    await w.ok(["config", "set", "agent", "claude"]);
    await wait(w, "T1", "B1:1-2");
    const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const s = (await ask(`${info.url}/status`)).body;
    assert.ok(s.features.includes("browser.fix"));
    const key = s.browser.fix.key as string;
    assert.equal(s.browser.fix.kind, "install-extension");
    for (const body of ["[]", "{}", JSON.stringify({ key: 1 }), JSON.stringify({ do: "maybe" })]) {
      const r = await ask(`${info.url}/browser/fix`, body);
      assert.equal(r.status, 400, body);
      assert.equal(r.body.code, "browser.fix.body", body);
    }
    const stale = await ask(`${info.url}/browser/fix`, { key: browserFixKey("permit", ["www.mza.cz"]) });
    assert.equal(stale.status, 409);
    assert.equal(stale.body.code, "browser.fix.stale");
    assert.equal(stale.body.fix.key, key, "the step now, for the app to show");
    const hid = await ask(`${info.url}/browser/fix`, { key });
    assert.equal(hid.status, 200, JSON.stringify(hid.body));
    assert.equal(hid.body.browser.fix.dismissed, true);
    assert.equal((await ask(`${info.url}/status`)).body.browser.fix.dismissed, true, "/status after the hide");
    const shown = await ask(`${info.url}/browser/fix`, { do: "show" });
    assert.equal(shown.status, 200);
    assert.equal(shown.body.browser.fix.dismissed, undefined);
    assert.equal((await ask(`${info.url}/status`)).body.browser.fix.dismissed, undefined);
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

test("doctor: a downloads folder set by STROM_BROWSER_DOWNLOADS that is not there names the variable — never `strom config unset` (1201 N1)", opts, async () => {
  const w = new World();
  await w.withTree("Lhotákovi");
  try {
    const gone = path.join(w.dir, "Stažené-Lhota");
    const checks = (await w.run(["doctor", "--json"], { env: { STROM_LANG: "en", STROM_BROWSER_DOWNLOADS: gone } })).json.checks as { name: string; label?: string; status: string; detail: string; fix?: string }[];
    const row = checks.find((c) => c.detail.includes(gone));
    assert.ok(row && row.status === "warn", JSON.stringify(checks.filter((c) => /download/i.test(c.label ?? c.name + c.detail))));
    assert.match(row.detail, /the environment variable STROM_BROWSER_DOWNLOADS/);
    assert.ok(row.fix && /STROM_BROWSER_DOWNLOADS/.test(row.fix) && !/config unset/.test(row.fix), JSON.stringify(row));
  } finally {
    w.cleanup();
  }
});
