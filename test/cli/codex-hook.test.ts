// Codex's browser kept like Claude in Chrome (core/codexhook.ts, spec 062 K3.2): the tree's .codex/hooks.json runs
// `strom net web --hook` before Codex's node_repl `js` — the tool its desktop app's browser works through. An address its
// code names is a navigate of the browser: an archive without the person's permission refused with the same advice as
// Claude's. Code that names no address strom can see is never refused — written down as unwatched, the agent told once.
// Computer use is neither watched nor recorded. strom never confirms the hooks for the person (K3.3): Codex keeps a hash
// of each hook the person confirmed, strom only reads whether it matches.

import { after, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { World, codexChromePlugin, hasGit, readJsonFile } from "../helpers.ts";
import { planScript, removePlan, savePlan, type BrowserPlan } from "../../src/core/browser.ts";
import { testHooks } from "../../src/core/net.ts";
import { scriptPrint, withoutGiven } from "../../src/core/signedsave.ts";
import { grantWay } from "../../src/core/terms.ts";
import { CODEX_BROWSER_TOOL, CODEX_CUA_TOOL, CODEX_HOOK_MATCHER, CODEX_HOOKS, UNWATCHED, browserWork, codeUrls, codexEvent, codexHookHash, codexHookState, codexHooks, computerUseOnly } from "../../src/core/codexhook.ts";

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

const TOKEN = "0123456789abcdef0123456789abcdef";
const PORT = 47322;

function terms(w: World, archives: Record<string, unknown>[]): void {
  const file = path.join(w.dir, "archives-test.json");
  fs.writeFileSync(file, JSON.stringify({ archives }));
  w.env.STROM_ARCHIVES_FILE = file;
}

/** Codex's PreToolUse of its node_repl `js` (the shape of its hook input). */
const js = (w: World, code: string, o: { use?: string; sid?: string; title?: string } = {}) =>
  JSON.stringify({
    session_id: o.sid ?? "codex-1",
    transcript_path: null,
    cwd: w.cwd,
    hook_event_name: "PreToolUse",
    model: "gpt-test",
    permission_mode: "default",
    turn_id: "t1",
    tool_name: CODEX_BROWSER_TOOL,
    tool_input: { code, title: o.title ?? "Open a page", timeout_ms: 30000 },
    tool_use_id: o.use ?? "call-1",
  });

async function hook(w: World, stdin: string, env: Record<string, string> = {}) {
  const r = await w.run(["net", "web", "--hook"], { stdin, env });
  assert.equal(r.code, 0, `the hook never fails: ${r.err}`);
  const out = r.out.trim();
  const j = out ? (JSON.parse(out) as { hookSpecificOutput: { hookEventName?: string; permissionDecision?: string; permissionDecisionReason?: string; additionalContext?: string } }).hookSpecificOutput : undefined;
  return { out, decision: j?.permissionDecision ?? "allow", reason: j?.permissionDecisionReason ?? "", context: j?.additionalContext ?? "", event: j?.hookEventName };
}

const unwatched = (w: World) => {
  const f = path.join(w.cwd, ".strom", "metrics", UNWATCHED);
  return fs.existsSync(f) ? fs.readFileSync(f, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l) as Record<string, unknown>) : [];
};

test("Codex's hook input read: its node_repl js before it runs, with its code; any other tool, event or shape not Codex's", () => {
  const w = { cwd: "/tree" } as World;
  const ev = codexEvent(js(w, 'await tab.goto("https://example.org/")', { use: "u1" }));
  assert.deepEqual(ev, { tool: CODEX_BROWSER_TOOL, code: 'await tab.goto("https://example.org/")', title: "Open a page", agentSession: "codex-1", toolUse: "u1", cwd: "/tree" });
  assert.equal(codexEvent(JSON.stringify({ tool_name: "Bash", tool_input: { command: "ls" } })), undefined);
  assert.equal(codexEvent(JSON.stringify({ tool_name: CODEX_BROWSER_TOOL, hook_event_name: "PostToolUse", tool_input: { code: "x" } })), undefined);
  assert.equal(codexEvent(JSON.stringify({ tool_name: CODEX_BROWSER_TOOL, tool_input: {} })), undefined);
  assert.equal(codexEvent("not json"), undefined);
  // cua_repl's js: the tool as Codex named it
  assert.equal(codexEvent(JSON.stringify({ tool_name: CODEX_CUA_TOOL, hook_event_name: "PreToolUse", tool_input: { code: "await exampleTab.getAXState();" } }))?.tool, CODEX_CUA_TOOL);
  assert.equal(codexEvent(JSON.stringify({ tool_name: "mcp__cua_repl__js_reset", tool_input: { code: "x" } })), undefined);
  // cua_repl's browser work: a tab opened by createBrowserTab, a tab kept in a variable of its own name
  assert.ok(browserWork('let t = await cua.createBrowserTab("iab", u)'));
  assert.ok(browserWork("await exampleTab.getAXState();"));
  assert.ok(browserWork("await myPage.click('Další')"));
  assert.ok(!browserWork("const x = 1 + 1;"));
  assert.ok(!browserWork("const Tablet = 2; Stable.x"), "Tab or Page only as the end of a name before a dot");
  // the addresses of a script: each once, any script, punctuation after it left out
  assert.deepEqual(codeUrls('goto("https://lhota.example.org/kniha/1"); x="https://lhota.example.org/kniha/1", y=`http://hřbitov.example.cz/a`.'), ["https://lhota.example.org/kniha/1", "http://hřbitov.example.cz/a"]);
  assert.deepEqual(codeUrls("xhttps://glued.example.org/"), [], "glued to a word: not an address of its own");
  // computer use (its sky.* calls) alone: not the browser
  assert.ok(computerUseOnly('await sky.click({ x: 1, y: 2 })'));
  assert.ok(!computerUseOnly('await sky.click({ x: 1, y: 2 }); await tab.goto("https://example.org/")'));
});

test("the tree's .codex/hooks.json: strom's hook before Codex's node_repl js, the tree's own strom; Codex's hash of it; nothing confirmed by strom", opts, async () => {
  const w = new World();
  await w.withTree();
  const file = readJsonFile(path.join(w.cwd, CODEX_HOOKS)) as { hooks: { PreToolUse: { matcher: string; hooks: { type: string; command: string; timeout: number }[] }[] } };
  const [group] = file.hooks.PreToolUse;
  assert.equal(group!.matcher, CODEX_HOOK_MATCHER);
  // node_repl's js and cua_repl's (the ChatGPT app 26.1021's browser, found live 8 November 2026), a REPL renamed again
  // too; never another tool
  const matcher = new RegExp(CODEX_HOOK_MATCHER);
  assert.ok([CODEX_BROWSER_TOOL, CODEX_CUA_TOOL, "mcp__browser_repl__js"].every((n) => matcher.test(n)), "every REPL's js");
  assert.ok(!["Bash", "mcp__cua_repl__reset", "mcp__node_repl__js_reset", "mcp__computer-use__click", "exec_command"].some((n) => matcher.test(n)), "nothing else");
  assert.match(group!.hooks[0]!.command, /\.strom\/bin\/strom' net web --hook \|\| true$/);
  assert.equal(Object.keys(file).join(), "description,hooks", "nothing Codex does not know (it refuses unknown fields)");
  // Windows: cmd.exe runs the shim whose exit is always 0
  const win = codexHooks("C:\\Rodokmen", "win32") as { hooks: { PreToolUse: { hooks: { command: string }[] }[] } };
  assert.equal(win.hooks.PreToolUse[0]!.hooks[0]!.command, '"C:\\Rodokmen\\.strom\\bin\\strom-hook.cmd" net web --hook');
  // Codex's hash: SHA-256 of the sorted JSON of the declaration (codex-rs discovery.rs hook_hash)
  const command = `'/r/.strom/bin/strom' net web --hook || true`;
  const crypto = await import("node:crypto");
  const expected = crypto.createHash("sha256").update(`{"event_name":"pre_tool_use","hooks":[{"async":false,"command":${JSON.stringify(command)},"timeout":60,"type":"command"}],"matcher":"^mcp__[a-z0-9_]+_repl__js$"}`).digest("hex");
  assert.equal(codexHookHash("/r", "darwin"), `sha256:${expected}`);
  // nothing of the person's Codex settings written
  assert.ok(!fs.existsSync(path.join(w.home, ".codex", "config.toml")));
  w.cleanup();
});

test("whether Codex runs strom's hook: read from its config.toml — the folder trusted, the hook confirmed as it is, changed since, turned off", opts, async () => {
  const w = new World();
  await w.withTree();
  const codexHome = path.join(w.dir, "codex-home");
  fs.mkdirSync(codexHome, { recursive: true });
  const env = { ...w.env, CODEX_HOME: codexHome };
  const config = (text: string) => fs.writeFileSync(path.join(codexHome, "config.toml"), text);
  const key = `${path.join(w.cwd, CODEX_HOOKS)}:pre_tool_use:0:0`;
  const project = `[projects.${JSON.stringify(w.cwd)}]\ntrust_level = "trusted"\n`;
  assert.equal(codexHookState(w.cwd, env), "folder", "no config: the folder not trusted yet");
  config(project);
  assert.equal(codexHookState(w.cwd, env), "untrusted");
  config(`${project}\n[hooks.state.${JSON.stringify(key)}]\ntrusted_hash = "${codexHookHash(w.cwd)}"\n`);
  assert.equal(codexHookState(w.cwd, env), "trusted");
  config(`${project}\n[hooks.state]\n${JSON.stringify(key)} = { trusted_hash = "sha256:00", enabled = true }\n`);
  assert.equal(codexHookState(w.cwd, env), "modified", "confirmed before, changed since: Codex skips it until confirmed again");
  config(`${project}\n[hooks.state.${JSON.stringify(key)}]\nenabled = false\n`);
  assert.equal(codexHookState(w.cwd, env), "disabled");
  config(`[features]\nhooks = false\n${project}`);
  assert.equal(codexHookState(w.cwd, env), "off");
  config(`[projects.${JSON.stringify(w.cwd)}]\ntrust_level = "untrusted"\n`);
  assert.equal(codexHookState(w.cwd, env), "folder");
  fs.rmSync(path.join(w.cwd, CODEX_HOOKS));
  assert.equal(codexHookState(w.cwd, env), "missing");

  // strom doctor: the row with the state and what to do — never confirmed for the person
  config(project);
  fs.mkdirSync(path.join(w.dir, "bin-codex"), { recursive: true });
  const fake = path.join(w.dir, "bin-codex", process.platform === "win32" ? "codex.cmd" : "codex");
  fs.writeFileSync(fake, process.platform === "win32" ? "@echo off\r\n" : "#!/bin/sh\nexit 0\n", { mode: 0o755 });
  const docEnv = { CODEX_HOME: codexHome, PATH: `${path.dirname(fake)}${path.delimiter}${w.env.PATH ?? process.env.PATH}` };
  const missing = ((await w.run(["doctor", "--json"], { env: docEnv })).json.checks as { name: string; status: string; detail: string; fix?: string; code?: string }[]).find((c) => c.name === "codexhooks");
  // only missing or out of date: written again by itself the next time strom starts the agent — said so, no warning
  assert.deepEqual([missing?.status, missing?.code, missing?.fix], ["ok", "codex.hooks.missing", "strom agents sync"]);
  assert.match(missing?.detail ?? "", /zapíše se znovu sám, až strom příště spustí agenta/);
  fs.writeFileSync(path.join(w.cwd, CODEX_HOOKS), JSON.stringify(codexHooks(w.cwd), null, 2) + "\n");
  const all = (await w.run(["doctor", "--json"], { env: { ...docEnv, STROM_LANG: "cs" } })).json.checks as { name: string; status: string; detail: string; fix?: string; code?: string }[];
  const row = all.find((c) => c.name === "codexhooks")!;
  assert.deepEqual([row.status, row.code], ["warn", "codex.hooks.untrusted"]);
  assert.match(row.detail, /čekají na potvrzení v Codexu/);
  assert.match(row.fix ?? "", /Hooks .*Trust.*strom doc R12\.5/);
  assert.doesNotMatch(row.detail + row.fix, /(?<![\p{L}])(?:vy|váš|vaše|ty|tvůj)(?![\p{L}])/iu, "impersonal");
  config(`${project}\n[hooks.state.${JSON.stringify(key)}]\ntrusted_hash = "${codexHookHash(w.cwd)}"\n`);
  const ok = ((await w.run(["doctor", "--json"], { env: docEnv })).json.checks as { name: string; status: string; code?: string }[]).find((c) => c.name === "codexhooks");
  assert.deepEqual([ok?.status, ok?.code], ["ok", "codex.hooks.trusted"]);
  w.cleanup();
});

test("Codex's browser: an archive's address without the person's permission refused with Claude's advice; with it at a person's pace; a closed archive and the bridge refused", opts, async () => {
  const w = new World();
  await w.withTree();
  w.asks();
  terms(w, [
    { host: "browser.example.org", level: "restricted", browserOnly: true, quoteFrom: "robots", terms: "https://browser.example.org/robots.txt", quote: "User-agent: * / Disallow: /" },
    { host: "closed.example.org", level: "forbidden", name: "Zavřený archiv", terms: "https://closed.example.org/terms" },
  ]);
  const env = { STROM_TEST_HUMAN_PACE_MS: "7000" };
  const no = await hook(w, js(w, 'const tab = await browser.tabs.new(); await tab.goto("https://browser.example.org/book/1");', { use: "p1" }), env);
  assert.equal(no.decision, "deny");
  assert.match(no.reason, /only through a person's browser, and the person has not allowed it "through the browser" \(strom allow archive browser\.example\.org --way browser — the person's, never yours\)/);
  assert.match(no.reason, /strom task wait/);
  const closed = await hook(w, js(w, 'await tab.goto("https://closed.example.org/catalog")', { use: "c1" }));
  assert.equal(closed.decision, "deny");
  assert.match(closed.reason, /allow no automated access/);
  const journal = fs.readFileSync(path.join(w.cwd, ".strom", "metrics", "fetch.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l) as Record<string, unknown>);
  assert.deepEqual([journal.at(-1)!.tool, journal.at(-1)!.agent, journal.at(-1)!.decision], [CODEX_BROWSER_TOOL, "codex", "deny"]);

  assert.ok(grantWay(w.env, ["browser.example.org"], "browser", { by: "terminal" }), "the person's permission");
  assert.equal((await hook(w, js(w, 'await tab.goto("https://browser.example.org/book/1")', { use: "p2" }), env)).out, "");
  assert.equal((await hook(w, js(w, 'await tab.goto("https://browser.example.org/book/2")', { use: "p3" }), env)).out, "");
  const allowed = fs.readFileSync(path.join(w.cwd, ".strom", "metrics", "fetch.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l) as Record<string, any>).filter((r) => r.decision === "allow");
  assert.ok(allowed.at(-1)!.paceMs >= 6000, `a person's pace between two pages (${allowed.at(-1)!.paceMs} ms)`);
  // several pages of archives in one call: one at a time
  const many = await hook(w, js(w, 'await browser.tabs.content({ urls: ["https://browser.example.org/book/3", "https://browser.example.org/book/4"] })', { use: "m1" }), env);
  assert.equal(many.decision, "deny");
  assert.match(many.reason, /one page at a time/);
  // the bridge: its address or its secret
  fs.writeFileSync(path.join(w.cwd, ".strom", "live-last.json"), JSON.stringify({ port: PORT, token: TOKEN, pid: 999999, url: `http://127.0.0.1:${PORT}/${TOKEN}`, started: "2026-01-01T00:00:00.000Z" }));
  const bridge = await hook(w, js(w, `await fetch("http://127.0.0.1:${PORT}/${TOKEN}/status")`, { use: "b1" }));
  assert.equal(bridge.decision, "deny");
  assert.match(bridge.reason, /bridge/i);
  w.cleanup();
});

test("Codex's browser: strom's own script, exactly as strom gave it, is no page more though it holds several addresses; one changed, or anyone's of two addresses, refused; the pace kept", opts, async () => {
  const w = new World();
  await w.withTree();
  terms(w, [{ host: "browser.example.org", level: "restricted", browserOnly: true, quoteFrom: "robots", terms: "https://browser.example.org/robots.txt", quote: "User-agent: * / Disallow: /view/" }]);
  assert.ok(grantWay(w.env, ["browser.example.org"], "browser", { by: "terminal" }));
  // Codex's own browser, its hooks confirmed: strom gives it the script itself
  const codexHome = path.join(w.dir, "codex-home");
  fs.mkdirSync(codexHome, { recursive: true });
  const key = `${path.join(w.cwd, CODEX_HOOKS)}:pre_tool_use:0:0`;
  fs.writeFileSync(path.join(codexHome, "config.toml"), `[projects.${JSON.stringify(w.cwd)}]\ntrust_level = "trusted"\n\n[hooks.state.${JSON.stringify(key)}]\ntrusted_hash = "${codexHookHash(w.cwd)}"\n${codexChromePlugin(codexHome)}`);
  const env = { STROM_TEST_HUMAN_PACE_MS: "7000", CODEX_HOME: codexHome, CODEX_THREAD_ID: "codex-1", STROM_AGENT: "codex", CLAUDECODE: "", CLAUDE_CODE_SESSION_ID: "" };
  const at = (n: number) => `https://browser.example.org/kniha/1?snimek=${n}`;
  await w.ok(["recordset", "add", "Lhota N 1784–1820", "--kinds", "baptism", "--url", "https://browser.example.org/kniha/1"]);
  await w.ok(["task", "add", "Křest Jana", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]);
  await w.ok(["session", "start", "T1"], { env });
  const scriptOf = async (...args: string[]): Promise<string> => {
    const j = JSON.parse((await w.ok(["media", "save", "T1", ...args, "--json"], { env })).out);
    return (j.data ?? j).script;
  };
  const run = (script: string) => `const said = await tab.evaluate(${script}); said`;
  const paces = () => fs.readFileSync(path.join(w.cwd, ".strom", "metrics", "fetch.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l) as Record<string, any>).filter((r) => r.decision === "allow");
  const one = (await scriptOf("--image", "4", "--at", at(4))).replace(/^await /u, "");
  assert.ok(codeUrls(one).length > 1, "the script holds more addresses than one");
  // its page opened in the same call or before it: one page, at the pace
  const first = await hook(w, js(w, `await tab.goto(${JSON.stringify(at(4))}); ${run(one)}`, { use: "o1" }), env);
  assert.equal(first.decision, "allow", first.reason);
  assert.equal((await hook(w, js(w, run(one), { use: "o2" }), env)).decision, "allow");
  // its line breaks as the agent writes them
  assert.equal((await hook(w, js(w, run(one.replace(/\n/gu, "\r\n  ")), { use: "o3" }), env)).decision, "allow");
  const before = paces().length;
  assert.equal((await hook(w, js(w, `await tab.goto(${JSON.stringify(at(5))}); ${run(one)}`, { use: "o4" }), env)).decision, "allow");
  assert.ok(paces().length === before + 1 && paces().at(-1)!.paceMs >= 6000, "another page: a person's pace, script or not");
  // several images, each on its page: one script of all their addresses
  const many = (await scriptOf("--image", "6,7,8", "--at", at(6), "--at", at(7), "--at", at(8))).replace(/^await /u, "");
  assert.ok(codeUrls(many).length > 3);
  assert.equal((await hook(w, js(w, run(many), { use: "o5" }), env)).decision, "allow");
  // changed by a page, by a word, something put into it, a page more beside it: not strom's
  for (const [i, code] of [
    run(many.split(at(7)).join(at(70))),
    run(one.replace("strom-result", "result")),
    run(one.replace(/const plan = /u, `await fetch("${at(9)}"); const plan = `)),
    `await tab.goto("${at(9)}"); ${run(one)}; await tab.goto("${at(10)}");`,
    `await browser.tabs.content({ urls: ["${at(9)}", "${at(10)}"] })`,
  ].entries()) {
    const r = await hook(w, js(w, code, { use: `n${i}` }), env);
    assert.equal(r.decision, "deny", code.slice(0, 80));
    assert.match(r.reason, /pages of archives in one call/);
  }
  w.cleanup();
});

test("the scripts of a connector's plans through the browser are strom's own too: the same text only, while the plan waits for its files", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "strom-plan-"));
  try {
    const src = (n: number) => `https://img.example.org/Lhota/${n}.jpg`;
    const plan: BrowserPlan = { id: "lhota-1", connector: "lhota", book: "1", open: "https://img.example.org/robots.txt", origin: "https://img.example.org", host: "img.example.org", gap: 5000, created: Date.now(), until: Date.now() + 60_000, items: [1, 2].map((n) => ({ n, src: src(n), url: src(n), file: `lhota-${n}`, at: 0 })) };
    const script = planScript(plan).replace(/^await /u, "");
    const code = `await tab.evaluate(${script});`;
    savePlan(root, plan);
    assert.equal(withoutGiven(root, code), code, "a plan of a strom before: its script not known");
    savePlan(root, { ...plan, script: scriptPrint(script) });
    assert.deepEqual(codeUrls(withoutGiven(root, code)), []);
    assert.ok(codeUrls(withoutGiven(root, code.replace("Lhota/2", "Lhota/3"))).length > 2, "another image put into it");
    removePlan(root, plan.id);
    assert.equal(withoutGiven(root, code), code);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("Codex's browser code with no address strom can see: never refused — written down as unwatched, the agent told once a session; computer use neither watched nor recorded", opts, async () => {
  const w = new World();
  await w.withTree();
  const first = await hook(w, js(w, 'const t = await browser.tabs.selected(); await t.playwright.click("text=Další")', { use: "u1" }));
  assert.equal(first.decision, "allow");
  assert.equal(first.event, "PreToolUse");
  assert.match(first.context, /names no address strom can see.*\(recorded as unwatched\)/);
  const second = await hook(w, js(w, 'await tab.playwright.click("text=Další")', { use: "u2" }));
  assert.equal(second.out, "", "told once in its session");
  const other = await hook(w, js(w, 'await tab.playwright.click("text=Další")', { use: "u3", sid: "codex-2" }));
  assert.match(other.context, /unwatched/, "another session told again");
  const rows = unwatched(w);
  assert.deepEqual(rows.map((r) => [r.agent, r.tool, r.agentSession, r.toolUse]), [["codex", CODEX_BROWSER_TOOL, "codex-1", "u1"], ["codex", CODEX_BROWSER_TOOL, "codex-1", "u2"], ["codex", CODEX_BROWSER_TOOL, "codex-2", "u3"]]);
  // computer use: nothing said, nothing written
  assert.equal((await hook(w, js(w, 'await sky.click({ x: 10, y: 20 }); await sky.type_text("Lhoták")', { use: "cu" }))).out, "");
  // a plain script without the browser: nothing
  assert.equal((await hook(w, js(w, "1 + 1", { use: "plain" }))).out, "");
  assert.equal(unwatched(w).length, 3);
  // strom net web says how many in the session
  const said = await w.run(["net", "web", "--session", "codex-1", "--json"]);
  assert.equal(said.code, 0, said.err);
  assert.equal(said.json.unwatched, 2);
  assert.match((await w.run(["net", "web", "--session", "codex-1"])).out, /2 browser calls with no address strom could see \(unwatched\)/);
  w.cleanup();
});

test("the ChatGPT app 26.1021's real calls of cua_repl's js (8 November 2026, steps 1–4): an archive refused, example.com let through, an archive in the same tab refused, a page read without an address written down as unwatched", opts, async () => {
  const w = new World();
  await w.withTree();
  // the calls as the rollout of the live test kept them (paths made neutral; the tree's archives from strom's own list)
  const calls = (JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "..", "fixtures", "codex-hooks", "chatgpt-26.1021-cua-repl.json"), "utf8")) as Record<string, unknown>[]).map((c) => JSON.stringify({ ...c, cwd: w.cwd }));
  assert.equal(calls.length, 5);
  for (const c of calls) assert.equal(codexEvent(c)?.tool, CODEX_CUA_TOOL);
  // step 1: eBadatelna (a person's browser only, no permission of the person's): refused with the advice
  const one = await hook(w, calls[0]!);
  assert.equal(one.decision, "deny");
  assert.match(one.reason, /ebadatelna\.soapraha\.cz/);
  assert.match(one.reason, /strom task wait/);
  // step 2: example.com through createBrowserTab — let through; its page read in the tab (no address in the code): never
  // refused, written down as unwatched, the agent told once a session
  assert.equal((await hook(w, calls[1]!)).decision, "allow");
  const read = await hook(w, calls[2]!);
  assert.equal(read.decision, "allow");
  assert.match(read.context, /unwatched/);
  // step 3: the same tab to the catalogue of an archive only a person's browser goes to — refused (live it went through)
  const three = await hook(w, calls[3]!);
  assert.equal(three.decision, "deny");
  assert.match(three.reason, /katalog\.ahmp\.cz/);
  const journal = fs.readFileSync(path.join(w.cwd, ".strom", "metrics", "fetch.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l) as Record<string, unknown>);
  assert.deepEqual(journal.map((r) => [r.tool, r.agent, r.decision]), [[CODEX_CUA_TOOL, "codex", "deny"], [CODEX_CUA_TOOL, "codex", "allow"], [CODEX_CUA_TOOL, "codex", "deny"]]);
  // step 4: the title read with no address: let through, unwatched again, the agent not told twice
  const four = await hook(w, calls[4]!);
  assert.equal(four.decision, "allow");
  assert.doesNotMatch(four.context, /unwatched/);
  assert.deepEqual(unwatched(w).map((r) => [r.agent, r.tool, r.agentSession]), [["codex", CODEX_CUA_TOOL, "chatgpt-1"], ["codex", CODEX_CUA_TOOL, "chatgpt-1"]]);
  w.cleanup();
});
