// Images whose pages are each their own address, as an archive's viewer names them — the number written its own way
// (MZA's …-00620.jp2 for image 62: times 10, five digits), ranges with a gap between them (1-5,62-66): strom media
// save gives them in batches as a range (spec 155 K6.2, 1130: such a list went a page each, ~54 s an image, for the gap
// alone), whether the agent gives one --at each or one address with a mark ({n*10:5}). The tab is a stand-in (the
// script's answers as the browser tool gives them): no request leaves this computer.

import { after, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, codexChromePlugin, hasGit } from "../helpers.ts";
import { saveCall } from "../../src/core/browser.ts";
import { batchCall, type BatchState } from "../../src/core/browserbatch.ts";
import { testHooks } from "../../src/core/net.ts";
import { CODEX_HOOKS, codexHookHash } from "../../src/core/codexhook.ts";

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

/** An image's page as a viewer of MZA's shape names it: the image's number times 10, five digits with zeros in front. */
const PAGE = (n: number) => `https://genbaza.pl/actapublica/matrika/detail/4711?image=216000010-000253-003368-000000-000077-000000-00-B04711-${String(n * 10).padStart(5, "0")}.jp2`;
const MARKED = "https://genbaza.pl/actapublica/matrika/detail/4711?image=216000010-000253-003368-000000-000077-000000-00-B04711-{n*10:5}.jp2";
const CLAUDE = { CLAUDECODE: "1", STROM_TEST_HUMAN_PACE_MS: "1000" };
const RUN = { ...CLAUDE, STROM_AGENT_MODE: "dontAsk" };
const GAP = [1, 2, 3, 4, 5, 62, 63, 64, 65, 66];
const each = (ns: number[]) => ns.flatMap((n) => ["--at", PAGE(n)]);

async function research(): Promise<World> {
  const w = new World();
  await w.ready("research", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
    const downloads = path.join(w.dir, "Stažené soubory");
    fs.mkdirSync(downloads);
    await w.ok(["config", "set", "browser.downloads", downloads], { tty: true });
    await w.ok(["recordset", "add", "Lhota N 1863–1882", "--url", "https://genbaza.pl/actapublica/matrika/detail/4711"]); // B1
    await w.ok(["task", "add", "Křest Jana", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T1
    await w.ok(["allow", "archive", "genbaza.pl", "--way", "browser"], { tty: true });
    await w.ok(["session", "start", "T1"]);
  });
  return w;
}

type HookOut = { updatedInput?: Record<string, unknown>; permissionDecision?: string; permissionDecisionReason?: string; additionalContext?: string };

async function hook(w: World, mode: string, tool: string, input: Record<string, unknown>, use: string): Promise<HookOut> {
  const stdin = JSON.stringify({ session_id: "agent-1", cwd: w.cwd, permission_mode: mode, hook_event_name: "PreToolUse", tool_name: `mcp__claude-in-chrome__${tool}`, tool_input: input, tool_use_id: use });
  const r = await w.run(["net", "web", "--hook"], { stdin, env: CLAUDE });
  assert.equal(r.code, 0, r.err);
  return r.out.trim() ? (JSON.parse(r.out) as { hookSpecificOutput: HookOut }).hookSpecificOutput : {};
}

async function hookAfter(w: World, mode: string, text: string, answer: string, use: string): Promise<string | undefined> {
  const stdin = JSON.stringify({ session_id: "agent-1", cwd: w.cwd, permission_mode: mode, hook_event_name: "PostToolUse", tool_name: "mcp__claude-in-chrome__javascript_tool", tool_input: { action: "javascript_exec", text, tabId: 7 }, tool_response: [{ type: "text", text: `${answer}\n\nTab Context:\n- Executed on tabId: 7` }], tool_use_id: use });
  const r = await w.run(["net", "web", "--hook"], { stdin, env: CLAUDE });
  assert.equal(r.code, 0, r.err);
  return r.out.trim() ? (JSON.parse(r.out) as { hookSpecificOutput: HookOut }).hookSpecificOutput.additionalContext : undefined;
}

const js = (text: string) => ({ action: "javascript_exec", text, tabId: 7 });
const batchOf = (w: World): BatchState => (JSON.parse(fs.readFileSync(path.join(w.cwd, ".strom", "browser-batches.json"), "utf8")) as { batches: BatchState[] }).batches.find((b) => b.task === "T0001")!;
const ok = (ns: number[]) => `strom-batch over ${ns.map((n) => `${n}:200:41234`).join(" ")}`;

/** Image 1 alone (the book's first in the session: the trial), saved in don't-ask mode (strom run's). */
async function trial(w: World, at: string[]): Promise<{ rest: string; out: string }> {
  const text = await w.ok(["media", "save", "T1", "--image", "1-5,62-66", ...at], { env: RUN });
  const t = await w.ok(["media", "save", "T1", "--image", "1-5,62-66", ...at, "--json"], { env: RUN });
  assert.deepEqual(t.json.images.map((i: { n: number }) => i.n), [1], "the trial: the book's first image alone");
  assert.equal(t.json.images[0].url, PAGE(1));
  assert.equal(t.json.trial, 1);
  await hook(w, "dontAsk", "navigate", { url: PAGE(1), tabId: 7 }, "n1");
  await hook(w, "dontAsk", "javascript_tool", js(t.json.script), "j1");
  await hookAfter(w, "dontAsk", t.json.script, "strom-result 1:200:41234", "j1");
  return { rest: t.json.rest, out: text.out };
}

test("1130: pages of their own in MZA's shape (the number times 10, five digits), ranges with a gap (1-5,62-66), one --at each, don't-ask mode: the trial image alone, then one batch of the other nine by each page as given — never a page each", opts, async () => {
  const w = await research();
  try {
    const t = await trial(w, each(GAP));
    assert.equal(t.rest, "2-5,62-66");
    const r = await w.ok(["media", "save", "T1", "--image", "2-5,62-66", ...each(GAP.slice(1)), "--json"], { env: RUN });
    assert.ok(r.json.batch, `a batch, never a page each: ${JSON.stringify(r.json).slice(0, 300)}`);
    assert.equal(r.json.batch.next, "strom media save T0001 --next-batch");
    assert.equal(r.json.batch.first, PAGE(2));
    assert.deepEqual(r.json.images.map((i: { n: number; url: string }) => [i.n, i.url]), GAP.slice(1).map((n) => [n, PAGE(n)]), "each image its page as given");
    await hook(w, "dontAsk", "navigate", { url: PAGE(2), tabId: 7 }, "n2");
    // the plans: 5, then the rest — the gap is nothing to them: each image's frame opens its own page
    const plans: number[][] = [];
    for (let i = 0; i < 2; i++) {
      const s = await w.ok(["media", "save", "T1", "--next-batch", "--json"], { env: RUN });
      const script = String(s.json.script);
      const ns = batchOf(w).plan!.items.map((x) => x.n);
      plans.push(ns);
      for (const n of ns) if (n !== 2) assert.ok(script.includes(PAGE(n).split("?")[1]!.slice(0, 20)) && script.includes(String(n * 10).padStart(5, "0")), `image ${n}'s own page in the script`);
      assert.deepEqual(await hook(w, "dontAsk", "javascript_tool", js(script), `b${i}`), {}, "let go as it is: no call changed in don't-ask mode");
      const said = await hookAfter(w, "dontAsk", script, ok(ns), `b${i}`);
      if (i === 1) assert.match(String(said), /^strom: all 9 images saved/u, said);
    }
    assert.deepEqual(plans, [[2, 3, 4, 5, 62], [63, 64, 65, 66]]);
  } finally {
    w.cleanup();
  }
});

test("1130: one address with a mark of the number as the archive writes it ({n*10:5}) gives each image's page — a batch the same; strom's command for the rest says the pages so, one --at", opts, async () => {
  const w = await research();
  try {
    const t = await trial(w, ["--at", MARKED]);
    assert.ok(t.out.includes(`--at "${MARKED}"`), t.out);
    const r = await w.ok(["media", "save", "T1", "--image", "2-5,62-66", "--at", MARKED, "--json"], { env: RUN });
    assert.ok(r.json.batch, "a batch");
    assert.deepEqual(r.json.images.map((i: { url: string }) => i.url), GAP.slice(1).map(PAGE));
    // one image alone with the same address: its page
    const one = await w.ok(["media", "save", "T1", "--image", "70", "--at", MARKED, "--json"], { env: RUN });
    assert.equal(one.json.images?.[0]?.url ?? one.json.url, PAGE(70));
  } finally {
    w.cleanup();
  }
  // the pages one --at each: strom's command for the rest gives them as one address with the mark it found
  const v = await research();
  try {
    const t = await trial(v, each(GAP));
    assert.ok(t.out.includes(`--image 2-5,62-66 --recordset B0001 --at "${MARKED}"`), t.out);
  } finally {
    v.cleanup();
  }
});

test("1130: one --at each goes with the images in the order they were given (62-66,1-5; 5,4,3,2), never with them sorted; an image given twice with a list of --at is refused", opts, async () => {
  const w = await research();
  try {
    const given = [62, 63, 64, 65, 66, 1, 2, 3, 4, 5];
    const t = await w.ok(["media", "save", "T1", "--image", "62-66,1-5", ...each(given), "--json"], { env: RUN });
    assert.deepEqual(t.json.images.map((i: { n: number; url: string }) => [i.n, i.url]), [[1, PAGE(1)]], "the trial image 1 with its own page, not 62's");
    await hook(w, "dontAsk", "navigate", { url: PAGE(1), tabId: 7 }, "n1");
    await hook(w, "dontAsk", "javascript_tool", js(t.json.script), "j1");
    await hookAfter(w, "dontAsk", t.json.script, "strom-result 1:200:41234", "j1");
    const back = [5, 4, 3, 2];
    const r = await w.ok(["media", "save", "T1", "--image", "5,4,3,2", ...each(back), "--json"], { env: RUN });
    const pages = (r.json.images as { n: number; url: string }[]).map((i) => [i.n, i.url]);
    assert.ok(pages.length > 0, JSON.stringify(r.json).slice(0, 300));
    for (const [n, url] of pages) assert.equal(url, PAGE(Number(n)), `image ${n} its own page`);
    const twice = await w.run(["media", "save", "T1", "--image", "2,3,3", ...each([2, 3, 3])], { env: RUN });
    assert.notEqual(twice.code, 0);
    assert.match(twice.err, /image 3 given twice/u);
  } finally {
    w.cleanup();
  }
});

test("1130: a mark strom does not know is said, never taken as text; a list one short is refused as ever", opts, async () => {
  const w = await research();
  try {
    const bad = await w.run(["media", "save", "T1", "--image", "1-5,62-66", "--at", MARKED.replace("{n*10:5}", "{N*10}")], { env: RUN });
    assert.notEqual(bad.code, 0);
    assert.match(bad.err + bad.out, /"\{N\*10\}" is no mark strom knows/u);
    const short = await w.run(["media", "save", "T1", "--image", "1-5,62-66", ...each(GAP.slice(1))], { env: RUN });
    assert.notEqual(short.code, 0);
    assert.match(short.err + short.out, /the page of each image \(10\), one --at each/u);
  } finally {
    w.cleanup();
  }
});

test("1130: ranges with a gap in the person's mode (the hook gives the short call its batch): a failed image goes once more alone, the batch one at a time until three came — then it grows again, across the gap", opts, async () => {
  const w = await research();
  try {
    const t = await w.ok(["media", "save", "T1", "--image", "1-5,62-66", ...each(GAP), "--json"], { env: CLAUDE });
    assert.deepEqual(t.json.images.map((i: { n: number }) => i.n), [1]);
    await hook(w, "default", "navigate", { url: PAGE(1), tabId: 7 }, "n1");
    const one = await hook(w, "default", "javascript_tool", js(saveCall("T0001", 1)), "j1");
    await hookAfter(w, "default", String(one.updatedInput?.text), "strom-result 1:200:41234", "j1");
    const r = await w.ok(["media", "save", "T1", "--image", "2-5,62-66", ...each(GAP.slice(1)), "--json"], { env: CLAUDE });
    assert.equal(r.json.batch?.call, batchCall("T0001"), "a batch for the list with its gap");
    await hook(w, "default", "navigate", { url: PAGE(2), tabId: 7 }, "n2");
    const call = (use: string) => hook(w, "default", "javascript_tool", js(batchCall("T0001")), use);
    const g = await call("b0");
    assert.deepEqual(batchOf(w).plan!.items.map((x) => x.n), [2, 3, 4, 5, 62]);
    const said = await hookAfter(w, "default", String(g.updatedInput?.text), "strom-batch over 2:200:41234 3:failed — image 3: no image viewer on its page", "b0");
    assert.match(String(said), /^strom: image 3 did not save .*once more, alone/u, said);
    const sizes: number[][] = [];
    for (let i = 1; i <= 4; i++) {
      const x = await call(`b${i}`);
      const ns = batchOf(w).plan!.items.map((y) => y.n);
      sizes.push(ns);
      await hookAfter(w, "default", String(x.updatedInput?.text), ok(ns), `b${i}`);
    }
    assert.deepEqual(sizes, [[3], [4], [5], [62, 63, 64, 65, 66]], "one at a time after the problem, then a batch over the gap");
  } finally {
    w.cleanup();
  }
});

test("1130: Codex (strom's hook confirmed in it): ranges with a gap and a mark of MZA's shape give each image its page — one at a time as ever, never a batch", opts, async () => {
  const w = await research();
  try {
    const codexHome = path.join(w.dir, "codex-home");
    fs.mkdirSync(codexHome, { recursive: true });
    const key = `${path.join(w.cwd, CODEX_HOOKS)}:pre_tool_use:0:0`;
    fs.writeFileSync(path.join(codexHome, "config.toml"), `[projects.${JSON.stringify(w.cwd)}]\ntrust_level = "trusted"\n\n[hooks.state.${JSON.stringify(key)}]\ntrusted_hash = "${codexHookHash(w.cwd)}"\n${codexChromePlugin(codexHome)}`);
    const env = { CODEX_SANDBOX: "seatbelt", CODEX_HOME: codexHome };
    const r = await w.ok(["media", "save", "T1", "--image", "1-5,62-66", "--at", MARKED, "--json"], { env });
    assert.equal(r.json.batch, undefined, "Codex: no batch");
    assert.deepEqual(r.json.images.map((i: { n: number; url: string }) => [i.n, i.url]), GAP.map((n) => [n, PAGE(n)]), "each image its page from the mark");
  } finally {
    w.cleanup();
  }
});
