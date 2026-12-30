// What the tests of an archive the person signed for share (test/cli/signed-archive.test.ts, signed-work.test.ts): a
// made-up archive by hand with its book and task, the person's signature put into their settings, the hook before the
// agent's browser, and what each place that decides says. No network: any request fails the file.

import { after, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import https from "node:https";
import path from "node:path";
import { fixedClock } from "./fixed-clock.ts";
import { World, hasGit, readJsonFile } from "./helpers.ts";
import { signBasis } from "../src/core/signed.ts";
import { knownTerms } from "../src/core/terms.ts";
import { sessionBrowser } from "../src/core/connector.ts";
import { testHooks } from "../src/core/net.ts";
import { Tree } from "../src/core/tree.ts";
import type { Task } from "../src/core/model.ts";

export const opts = { skip: !hasGit };
export const MAIN = "archiv.lhota.example";
export const VIEWER = "snimky.lhota.example";
export const BOOK = `https://${MAIN}/kniha/1`;
export const page = (n: number) => `https://${MAIN}/kniha/1?snimek=${n}`;
export const SID = "agent-podpis";
export const AGENT = { CLAUDECODE: "1", STROM_AGENT: "claude", CLAUDE_CODE_SESSION_ID: SID };
export const quote = "Automatizované stahování jen s písemným souhlasem archivu.";
export const entry = (host: string, more: Record<string, unknown> = {}) => ({ host, name: "Archiv Lhota", archive: "lhota", checked: "2026-11-04", level: "restricted", browserOnly: true, quote, terms: `https://${MAIN}/pravidla`, refuses: { all: true }, byDefault: { way: "manual", why: "consent", says: quote }, ...more });

let clock: ReturnType<typeof fixedClock>;
/** How far the limiter's clock is moved ahead, and what it waited. */
export const pace = { ahead: 0, pauses: [] as number[] };
const net = { request: https.request, get: https.get, hrequest: http.request, hget: http.get };
const asked: string[] = [];
const refuse = (u: unknown) => {
  asked.push(String(u));
  throw new Error("no network in this test");
};
before(() => {
  clock = fixedClock();
  testHooks.now = () => Date.now() + pace.ahead;
  testHooks.sleep = async (ms) => {
    pace.pauses.push(ms);
    pace.ahead += ms;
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

export const shared = (w: World) => path.join(w.home, "shared");
export const file = (w: World) => path.join(w.env.STROM_CONFIG_DIR!, "archives.json");
export const stored = (w: World) => (fs.existsSync(file(w)) ? readJsonFile(file(w)) : { archives: {} });
export const open = (w: World) => Tree.open(w.cwd, { ...w.env, ...AGENT });
export const task = (w: World, id = "T0001") => open(w).get<Task>(id)!;
/** The test's list of archives with these of its fields changed; an undefined one is left out. */
export const list = (w: World, more: Record<string, unknown> = {}) => {
  const f = path.join(w.dir, "archives-list.json");
  fs.writeFileSync(f, JSON.stringify({ archives: [entry(MAIN, more), entry(VIEWER, more)] }));
  w.env.STROM_ARCHIVES_FILE = f;
};
/** The person's signature, as the window will write it (spec 206 V4). */
export function sign(w: World, more: Record<string, unknown> = {}): void {
  const b = signBasis(knownTerms(w.env), MAIN, [path.join(shared(w), "net")])!;
  const s = stored(w);
  for (const h of b.hosts) s.archives[h] = { signed: { at: "2026-11-10T10:00:00.000Z", ...b.basis, tree: "t1", ...more } };
  fs.writeFileSync(file(w), JSON.stringify({ version: 1, ...s }));
}

/** The browser's extension in this computer's Chrome: the agent has a browser. */
export function browserHere(w: World): void {
  const home = w.env.HOME ?? w.home;
  const profile = process.platform === "darwin" ? path.join(home, "Library", "Application Support", "Google", "Chrome") : process.platform === "win32" ? path.join(w.env.LOCALAPPDATA ?? path.join(home, "AppData", "Local"), "Google", "Chrome", "User Data") : path.join(home, ".config", "google-chrome");
  fs.mkdirSync(path.join(profile, "Default", "Extensions", "fcoeoabgfenejglbffodgkkbkcdhcgfn"), { recursive: true });
}

export async function world(signed = true, more: Record<string, unknown> = {}, started = true): Promise<World> {
  const w = new World();
  await w.withTree("Lhotákovi");
  list(w, more);
  await w.ok(["recordset", "add", "Lhota N 1784–1820", "--kinds", "baptism", "--url", BOOK]); // B0001
  await w.ok(["task", "add", "Křest Jana", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T0001
  browserHere(w);
  if (signed) sign(w);
  if (started) await w.ok(["session", "start", "T1"], { env: AGENT });
  return w;
}

const CHROME = "mcp__claude-in-chrome__";
let uses = 0;
/** The tree's hook at a call of the agent's browser. */
export async function hook(w: World, name: string, input: Record<string, unknown>, o: { event?: string; response?: string; env?: Record<string, string> } = {}) {
  const r = await w.run(["net", "web", "--hook"], {
    stdin: JSON.stringify({ session_id: SID, cwd: w.cwd, hook_event_name: o.event ?? "PreToolUse", tool_name: `${CHROME}${name}`, tool_input: { tabId: 7, ...input }, tool_use_id: `u${++uses}`, ...(o.response !== undefined ? { tool_response: [{ type: "text", text: o.response }] } : {}) }),
    env: { ...AGENT, ...o.env },
  });
  assert.equal(r.code, 0, r.err);
  const j = r.out.trim() ? JSON.parse(r.out).hookSpecificOutput : {};
  return { ok: (j.permissionDecision ?? "allow") === "allow", reason: String(j.permissionDecisionReason ?? ""), input: j.updatedInput as { text?: string } | undefined, said: String(j.additionalContext ?? "") };
}
export const save = (w: World, n: number, more: string[] = [], env: Record<string, string> = {}) => w.run(["media", "save", "T1", "--image", String(n), "--at", page(n), ...more], { env: { ...AGENT, ...env }, choice: null });

/** What each place that decides says of the archive's image for the task: may the agent's browser open it. */
export async function decisions(w: World, env: Record<string, string> = {}): Promise<{ run: boolean; brief: boolean; save: boolean; check: boolean; hook: boolean; said: string }> {
  const tree = Tree.open(w.cwd, { ...w.env, ...AGENT, ...env });
  const run = sessionBrowser(tree, shared(w), tree.get<Task>("T0001")!).on;
  const brief = await w.ok(["brief", "T1"], { env: { ...AGENT, ...env } });
  const saved = await save(w, 4, [], env);
  const check = await w.ok(["net", "web", "--check", page(4), "--browser", "--json"], { env: { ...AGENT, ...env } });
  const nav = await hook(w, "navigate", { url: page(4) }, { env });
  return { run, brief: /the person let your browser (?:save|work)/.test(brief.out), save: saved.code === 0, check: JSON.parse(check.out).data?.allow ?? JSON.parse(check.out).allow, hook: nav.ok, said: [brief.out, saved.out, saved.err, check.out, nav.reason].join("\n") };
}
export const all = (v: boolean) => ({ run: v, brief: v, save: v, check: v, hook: v });
export const UNSAID = /podpis|\bsigned?\b(?! of the time)|signature|--refused|let your browser (?:save|work)/iu;
