// The person's signature for their whole work at an archive (core/signed.ts covers, spec 211): the agent's browser
// searches, opens pages and sheets and saves the image shown, for its task alone and a step at a time — in every place
// that decides the same; a signature of before opens the images alone. And the work that waits for the person there
// (core/signedwait.ts): the agent's while the signature holds, theirs again as it was once it holds no more — never what
// they began, what is done, or what only a person does.

import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { AGENT, BOOK, MAIN, SID, UNSAID, VIEWER, all, decisions, file, hook, list, open, opts, pace, page, save, shared, sign, stored, task, world } from "../signed-world.ts";
import type { World } from "../helpers.ts";
import { shippedTerms } from "../../src/core/knownterms.ts";
import { browserPace, revokeWay } from "../../src/core/terms.ts";
import { followSigned, followSignedAll } from "../../src/core/signedwait.ts";
import { waitingFor, type ByHandSaid } from "../../src/core/waiting.ts";

const COVERS = { covers: ["search", "pages", "images"] };
const SEARCH = `https://${MAIN}/hledat?q=Lhota`;
const click = { action: "left_click", coordinate: [5, 5] };
const put = (w: World, h: Record<string, unknown>) => fs.writeFileSync(file(w), JSON.stringify({ version: 1, archives: { [MAIN]: h, [VIEWER]: h } }));
const PAUSED = { paused: { at: "2026-11-12T10:00:00.000Z", answer: "403 Forbidden", ...COVERS } };
const wide = async (started = true) => {
  const w = await world(false, {}, started);
  sign(w, COVERS);
  return w;
};
const check = async (w: World, url: string) => {
  const j = JSON.parse((await w.ok(["net", "web", "--check", url, "--browser", "--json"], { env: AGENT })).out);
  return (j.data ?? j).allow as boolean;
};
/** What waits for the person, by task: why it is by hand and at which archive. */
const hands = (w: World) => Object.fromEntries(waitingFor(open(w), { shared: shared(w), stories: false, claude: () => true }).map((x) => x.item as unknown as { id: string; byHand?: ByHandSaid }).map((x) => [x.id, x.byHand]));
const states = (w: World, ...ids: string[]) => ids.map((id) => task(w, id).state);
const commits = (w: World) => execFileSync("git", ["-C", w.cwd, "log", "--format=%H"], { encoding: "utf8" });
const follow = (w: World) => followSigned(open(w), shared(w));

test("a new signature: the run, the brief, media save, net web --check and the hook open the archive's search and pages alike; without one, with one of before, stopped, ended, taken back none does", opts, async () => {
  const w = await wide();
  try {
    const pages = async () => [await check(w, SEARCH), (await hook(w, "navigate", { url: SEARCH })).ok, await check(w, `https://${MAIN}/kniha/2`), (await hook(w, "navigate", { url: `https://${MAIN}/kniha/2` })).ok];
    const { said, ...d } = await decisions(w);
    assert.deepEqual(d, all(true));
    assert.match(said, /search, open a page or a sheet, save the image it shows/);
    assert.deepEqual(await pages(), [true, true, true, true]);
    // a file of data, a web fetch, the agent's own requests: never
    assert.equal((await hook(w, "navigate", { url: `https://${MAIN}/export/vse.zip` })).ok, false);
    const web = await w.run(["net", "web", "--hook"], { stdin: JSON.stringify({ session_id: SID, cwd: w.cwd, hook_event_name: "PreToolUse", tool_name: "WebFetch", tool_input: { url: SEARCH, prompt: "x" }, tool_use_id: "w1" }), env: AGENT });
    assert.equal(JSON.parse(web.out).hookSpecificOutput.permissionDecision, "deny");
    const was = fs.readFileSync(file(w), "utf8");
    const cases: [string, boolean, () => void][] = [
      ["a signature of before", true, () => sign(w)],
      ["covers of words not known", true, () => sign(w, { covers: ["everything"] })],
      ["none", false, () => put(w, {})],
      ["stopped", false, () => put(w, PAUSED)],
      ["ended", false, () => list(w, { quote: "Nikdy.", byDefault: { way: "manual", why: "consent", says: "Nikdy." } })],
      ["taken back", false, () => void revokeWay(w.env, [MAIN, VIEWER])],
    ];
    for (const [name, images, change] of cases) {
      fs.writeFileSync(file(w), was);
      list(w);
      change();
      assert.deepEqual(await pages(), [false, false, false, false], name);
      const { said: s, ...x } = await decisions(w);
      assert.deepEqual(x, all(images), name);
      if (!images) assert.doesNotMatch(s, UNSAID, name);
    }
  } finally {
    w.cleanup();
  }
});

test("the new signature is for a task: with no session open nothing of the archive opens", opts, async () => {
  const w = await wide(false);
  try {
    for (const url of [SEARCH, page(4)]) {
      assert.equal(await check(w, url), false, url);
      const r = await hook(w, "navigate", { url });
      assert.equal(r.ok, false, url);
      assert.match(r.reason, /strom session start/);
    }
  } finally {
    w.cleanup();
  }
});

test("on its pages a click, a key, a form go one at a time at a person's pace; no script of the agent's, no batch, no file sent", opts, async () => {
  const w = await wide();
  try {
    assert.ok((await hook(w, "navigate", { url: SEARCH })).ok);
    await hook(w, "navigate", { url: SEARCH }, { event: "PostToolUse", response: "ok" });
    for (const [name, input] of [["computer", { action: "screenshot" }], ["read_page", {}], ["get_page_text", {}], ["find", { query: "Lhota" }], ["computer", { action: "type", text: "Lhota" }]] as const) {
      pace.pauses.length = 0;
      assert.ok((await hook(w, name, input)).ok, name);
      assert.deepEqual(pace.pauses, [], `${name}: no step`);
    }
    for (const [name, input] of [["computer", click], ["computer", { action: "key", text: "Enter" }], ["form_input", { ref: "r", value: "5" }], ["computer", { action: "type", text: "Lhota\n" }]] as const) {
      const at = Date.now() + pace.ahead;
      const r = await hook(w, name, input);
      assert.ok(r.ok, r.reason);
      assert.ok(Date.now() + pace.ahead - at >= browserPace(w.env).minIntervalMs - 100, `${name}: ${Date.now() + pace.ahead - at} ms`);
      await hook(w, name, input, { event: "PostToolUse", response: "ok" });
    }
    for (const [name, input] of [["javascript_tool", { text: "document.querySelector('a').click()" }], ["javascript_tool", { text: "fetch('/kniha/1/5.jpg')" }]] as const) assert.equal((await hook(w, name, input)).ok, false, `${name} ${JSON.stringify(input)}`);
    // the image shown, by strom's own script
    const given = await save(w, 4);
    assert.ok((await hook(w, "navigate", { url: page(4) })).ok);
    assert.ok((await hook(w, "javascript_tool", { text: /\/\* strom-save [^\n]*/u.exec(given.out)![0] })).ok);
  } finally {
    w.cleanup();
  }
});

test("a click that opened a new tab: nothing is done in it until strom knows its page, from the browser's own list of tabs; a click that led to another site goes by that site", opts, async () => {
  const w = await wide();
  try {
    await hook(w, "navigate", { url: SEARCH });
    const at = (tab: number, more: Record<string, unknown> = click) => hook(w, "computer", { ...more, tabId: tab });
    const no = await at(8);
    assert.equal(no.ok, false);
    assert.match(no.reason, /tabs_context_mcp first/);
    const listed = (tabs: object[]) => hook(w, "tabs_context_mcp", {}, { event: "PostToolUse", response: JSON.stringify({ availableTabs: tabs }) });
    // a page's own words are no list of tabs
    await hook(w, "get_page_text", {}, { event: "PostToolUse", response: JSON.stringify({ availableTabs: [{ tabId: 8, title: "x", url: SEARCH }] }) });
    assert.equal((await at(8)).ok, false);
    await listed([{ tabId: 7, title: "a", url: SEARCH }, { tabId: 8, title: "b", url: page(5) }]);
    const yes = await at(8);
    assert.ok(yes.ok, yes.reason);
    // the archive taken back: the tab a click opened is closed as the one navigated to
    const was = fs.readFileSync(file(w), "utf8");
    put(w, PAUSED);
    for (const tab of [7, 8]) assert.equal((await at(tab)).ok, false, `tab ${tab}`);
    fs.writeFileSync(file(w), was);
    // the tab led on by a click to a site by hand of its own: that site's rules
    const other = "archiv.lhotka.example";
    const f = w.env.STROM_ARCHIVES_FILE!;
    const l = JSON.parse(fs.readFileSync(f, "utf8"));
    l.archives.push({ ...l.archives[0], host: other, archive: "lhotka", name: "Archiv Lhotka" });
    fs.writeFileSync(f, JSON.stringify(l));
    await hook(w, "computer", { ...click, tabId: 8 }, { event: "PostToolUse", response: `Clicked\n\nTab Context:\n- Available tabs:\n  • tabId 8: "c" ("https://${other}/kniha/9")` });
    assert.equal((await at(8)).ok, false, "another archive the person signed nothing for");
  } finally {
    w.cleanup();
  }
});

test("a page that sent the tab on to a site by hand is known from the navigate's own answer: nothing there, a look neither; no list, one strom does not know, another tab, the archive itself: as before", opts, async () => {
  const w = await wide();
  try {
    const other = "archiv.lhotka.example";
    const free = "obec.lhotka.example";
    const f = w.env.STROM_ARCHIVES_FILE!;
    const l = JSON.parse(fs.readFileSync(f, "utf8"));
    l.archives.push({ ...l.archives[0], host: other, archive: "lhotka", name: "Archiv Lhotka" });
    fs.writeFileSync(f, JSON.stringify(l));
    const tabs = (...of: [number, string][]) => `Navigated to ${SEARCH}\n\nTab Context:\n- Executed on tabId: 7\n- Available tabs:\n${of.map(([id, url]) => `  • tabId ${id}: "Lhotka (1)" ("${url}")`).join("\n")}`;
    const go = async (response: string) => {
      const yes = await hook(w, "navigate", { url: SEARCH });
      assert.ok(yes.ok, yes.reason);
      await hook(w, "navigate", { url: SEARCH }, { event: "PostToolUse", response });
    };
    const does = [["read_page", {}], ["get_page_text", {}], ["find", { query: "Lhota" }], ["computer", { action: "screenshot" }], ["computer", click], ["form_input", { ref: "r", value: "5" }]] as const;
    const each = async () => {
      const out: boolean[] = [];
      for (const [name, input] of does) out.push((await hook(w, name, input)).ok);
      return out;
    };
    const open = does.map(() => true);
    const none = does.map(() => false);

    await go(tabs([7, `https://${other}/kniha/9`], [8, SEARCH]));
    const no = await hook(w, "read_page", {});
    assert.match(no.reason, /sent this tab on to another site \(archiv\.lhotka\.example\)/);
    assert.deepEqual(await each(), none);
    // the list of tabs asked for says the same, or another page of that site: still shut
    await hook(w, "tabs_context_mcp", {}, { event: "PostToolUse", response: JSON.stringify({ availableTabs: [{ tabId: 7, title: "a", url: `https://${other}/kniha/10` }] }) });
    assert.deepEqual(await each(), none);
    // back at the archive
    await go(tabs([7, SEARCH]));
    assert.deepEqual(await each(), open);

    const as: [string, string][] = [
      ["no list", "Navigated"],
      ["a list strom does not know", `Tabs: 7 = https://${other}/kniha/9`],
      ["a list without this tab", tabs([9, `https://${other}/kniha/9`])],
      ["the archive's own viewer", tabs([7, `https://${VIEWER}/kniha/1`])],
      ["a site open to it", tabs([7, `https://${free}/`])],
      ["a page of the browser itself", tabs([7, "chrome://newtab/"])],
    ];
    for (const [name, response] of as) {
      pace.ahead += 3600_000; // (past the pause a person's pace keeps)
      await go(response);
      assert.deepEqual(await each(), open, name);
    }
  } finally {
    w.cleanup();
  }
});

test("a path strom's list alone keeps off is never said to be the site's robots.txt's", opts, async () => {
  const w = await world(false);
  try {
    delete w.env.STROM_ARCHIVES_FILE;
    const PATH = /^\/[\p{L}\p{N}/_-]+$/u;
    const paths = shippedTerms().filter((x) => !x.host.startsWith("*")).flatMap((x) => (x.disallow ?? []).filter((d) => PATH.test(d)).slice(0, 1).map((d) => `https://${x.host}${d}`));
    const said = await Promise.all(paths.slice(0, 12).map(async (u) => (await w.run(["net", "web", "--check", u], { env: AGENT })).out));
    assert.ok(said.some((x) => /strom's list of archives keeps automated tools off/.test(x)), said.join("\n").slice(0, 2000));
    for (const x of said) assert.doesNotMatch(x, /robots\.txt keeps automated tools off \//);
  } finally {
    w.cleanup();
  }
});

/** Tasks that wait for the person at the archive, as an agent without a signature leaves them. */
async function waiting(w: World): Promise<void> {
  await w.ok(["task", "wait", "T1", "--on", "uložit snímky", "--images", "B1:4-5"]);
  for (const what of ["Úkol dva", "Úkol tři", "Úkol čtyři", "Úkol pět"]) await w.ok(["task", "add", what, "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T0002–T0005
  await w.ok(["search", "add", `Křest v rejstříku ${MAIN}`, "--recordset", "B1", "--method", "web", "--result", "negative", "--task", "T2"]);
  await w.ok(["task", "wait", "T2", "--on", "ověřit rejstřík", "--check", SEARCH]);
  await w.ok(["task", "wait", "T3", "--on", "uložit snímek", "--images", "B1:9", "--by-hand", "login"]);
  await w.ok(["task", "wait", "T4", "--on", "prohledat web", "--kind", "web", "--url", SEARCH]);
  await w.ok(["task", "wait", "T5", "--on", "zajít tam", "--kind", "web", "--url", BOOK, "--by-hand", "place"]);
}

test("signed: what waited for the person at the archive is the agent's, the same task; taken back it waits as before — by hand said why; what only a person does never moves", opts, async () => {
  const w = await world(false, {}, false);
  try {
    await waiting(w);
    const before = ["T0001", "T0002", "T0003", "T0004", "T0005"].map((id) => task(w, id));
    const why = hands(w);
    assert.deepEqual([why.T0001, why.T0002, why.T0004].map((x) => x?.why), ["terms", "terms", "terms"]);
    assert.deepEqual([why.T0003?.why, why.T0005?.why], ["login", "place"]);
    assert.equal(typeof why.T0001?.archive, "string");
    assert.deepEqual(follow(w), { back: [], taken: [] }, "nothing signed: nothing moves");
    // a signature of before opens the images alone: the work stays the person's
    sign(w);
    assert.deepEqual(follow(w), { back: [], taken: [] });
    put(w, {});
    sign(w, COVERS);
    assert.deepEqual(follow(w), { back: [], taken: ["T0001", "T0002", "T0004"] });
    assert.deepEqual(states(w, "T0001", "T0002", "T0003", "T0004", "T0005"), ["open", "open", "waiting", "open", "waiting"]);
    assert.equal(task(w).waitingOn, undefined);
    assert.deepEqual(follow(w), { back: [], taken: [] }, "once");
    // one done meanwhile stays done
    await w.ok(["session", "start", "T4"], { env: AGENT });
    await w.ok(["task", "done", "T4", "--result", "nic"], { env: AGENT });
    await w.ok(["session", "close", "--summary", "x", "--next", "y"], { env: AGENT });
    revokeWay(w.env, [MAIN, VIEWER]);
    assert.deepEqual(follow(w), { back: ["T0001", "T0002"], taken: [] });
    assert.equal(task(w, "T0004").state, "done");
    for (const [i, id] of [[0, "T0001"], [1, "T0002"]] as const) assert.deepEqual({ ...task(w, id), updated: "" }, { ...before[i], updated: "" }, id);
    assert.deepEqual(hands(w).T0001, why.T0001);
  } finally {
    w.cleanup();
  }
});

test("stopped by the archive, ended by its changed words: the tasks wait for the person again", opts, async () => {
  for (const [name, change] of [["stopped", (w: World) => put(w, PAUSED)], ["ended", (w: World) => list(w, { quote: "Nikdy.", byDefault: { way: "manual", why: "consent", says: "Nikdy." } })]] as const) {
    const w = await world(false, {}, false);
    try {
      await waiting(w);
      sign(w, COVERS);
      assert.equal(follow(w).taken.length, 3, name);
      change(w);
      // any command of strom's that found it out does it; here the research's next start of an agent
      await w.ok(["session", "start"], { env: AGENT }).catch(() => undefined);
      assert.deepEqual(states(w, "T0001", "T0002", "T0004"), ["waiting", "waiting", "waiting"], name);
      assert.equal(hands(w).T0001?.why, name === "stopped" ? "refused" : "terms");
    } finally {
      w.cleanup();
    }
  }
});

test("a task the person began, one an agent works on, a busy research, no browser of the agent's: left as they are until they may move", opts, async () => {
  const w = await world(false, {}, false);
  try {
    await waiting(w);
    await w.ok(["task", "add", "Matrika v jiné obci", "--level", "link", "--where", "matriky v archivu", "--why", "a", "--done-when", "b"]); // T0006
    await w.ok(["task", "wait", "T6", "--on", "prohledat web", "--kind", "web", "--url", `${SEARCH}2`]);
    const folder = path.join(shared(w), "inbox", task(w).awaits!.folder);
    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(path.join(folder, "0004.jpg"), "x");
    sign(w, COVERS);
    // no browser of the agent's: the person's still, and why
    const ext = fs.readdirSync(w.dir, { recursive: true, withFileTypes: true }).find((e) => e.isDirectory() && e.name === "fcoeoabgfenejglbffodgkkbkcdhcgfn")!;
    const dir = path.join(ext.parentPath, ext.name);
    fs.renameSync(dir, `${dir}-off`);
    assert.deepEqual(follow(w).taken, []);
    assert.equal(hands(w).T0002?.why, "browser");
    fs.renameSync(`${dir}-off`, dir);
    // a research an agent writes into now: not counted, caught up with later
    const lock = path.join(w.cwd, ".strom", "tree.lock");
    fs.writeFileSync(lock, JSON.stringify({ pid: process.ppid, host: os.hostname(), at: new Date().toISOString(), owner: "strom" }));
    assert.deepEqual(followSignedAll({ ...w.env, ...AGENT }, [w.cwd], shared(w), "take"), []);
    fs.rmSync(lock);
    assert.deepEqual(followSignedAll({ ...w.env, ...AGENT }, [w.cwd], shared(w), "take").map((m) => m.ids), [["T0002", "T0006"]]);
    assert.deepEqual(states(w, "T0001", "T0004"), ["waiting", "waiting"], "a file of the person's lies in the book's folder");
    // the agent works on one when it is taken back: its session's end gives it back
    await w.ok(["session", "start", "T2"], { env: AGENT });
    revokeWay(w.env, [MAIN, VIEWER]);
    assert.deepEqual(followSignedAll({ ...w.env, ...AGENT }, [w.cwd], shared(w), "back").map((m) => m.ids), [["T0006"]]);
    assert.notEqual(task(w, "T0002").state, "waiting");
    await w.ok(["session", "close", "--summary", "x", "--next", "y", "--continue"], { env: AGENT });
    assert.equal(task(w, "T0002").state, "waiting");
    assert.equal(task(w, "T0002").awaitsCheck?.url, SEARCH);
  } finally {
    w.cleanup();
  }
});

test("signed, an agent cannot leave the archive's work to the person without a reason only a person can deal with; with it the signature takes it over no more, a new one does", opts, async () => {
  const w = await wide();
  try {
    const no = await w.run(["task", "wait", "T1", "--on", "uložit snímky", "--images", "B1:4"], { env: AGENT });
    assert.equal(no.code !== 0, true);
    assert.match(no.err, /--by-hand login\|paid\|human-check/);
    assert.doesNotMatch(no.err, /podpis|\bsigned?\b|signature/iu);
    assert.match((await w.run(["task", "wait", "T1", "--on", "x", "--by-hand", "lazy"], { env: AGENT })).err, /--by-hand is one of login, paid, human-check, panorama, place/);
    await w.ok(["task", "wait", "T1", "--on", "přihlásit se a uložit", "--images", "B1:4", "--by-hand", "login"], { env: AGENT });
    assert.deepEqual([task(w).state, task(w).wait?.byHand], ["waiting", "login"]);
    assert.equal(hands(w).T0001?.why, "login");
    await w.ok(["session", "close", "--summary", "x", "--next", "y"], { env: AGENT });
    assert.deepEqual(follow(w).taken, []);
    assert.equal(task(w).state, "waiting");
    assert.match((await w.ok(["task", "show", "T1"], { env: AGENT })).out, /byhand login/);
  } finally {
    w.cleanup();
  }
});

test("no signature on the computer: neither look reads a task, nothing is written", opts, async () => {
  const w = await world(false, {}, false);
  try {
    await waiting(w);
    const head = commits(w);
    assert.deepEqual(followSignedAll({ ...w.env, ...AGENT }, [w.cwd], shared(w), "take"), []);
    assert.deepEqual(followSignedAll({ ...w.env, ...AGENT }, [w.cwd], shared(w), "back"), []);
    assert.equal(commits(w), head);
    assert.deepEqual(Object.keys(stored(w).archives), []);
  } finally {
    w.cleanup();
  }
});
