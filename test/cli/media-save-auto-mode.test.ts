// Claude Code's auto mode (1130): its review of a call comes before the tree's hook, and a call whose input a hook
// changed is refused there as not reviewed ("a hook changed this call's input after auto mode reviewed it"). So in auto
// mode the hook never changes a call: a short call of strom media save (1129) or of a batch (155) is refused with the
// way on, and strom media save — the mode known from the hook — gives the whole script at once, a batch's each call
// from strom media save --next-batch, which the hook checks and lets go as it is. Other modes: as before, the hook gives
// the short call its script. The tab is a stand-in: no request leaves this computer.

import { after, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { saveCall } from "../../src/core/browser.ts";
import { batchCall, type BatchState } from "../../src/core/browserbatch.ts";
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

const PAGE = (n: number | string) => `https://genbaza.pl/skan/4711?n=${n}`;
const CLAUDE = { CLAUDECODE: "1", STROM_TEST_HUMAN_PACE_MS: "1000" };

async function research(): Promise<World> {
  const w = new World();
  await w.withTree("Lhotákovi");
  await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
  const downloads = path.join(w.dir, "Stažené soubory");
  fs.mkdirSync(downloads);
  await w.ok(["config", "set", "browser.downloads", downloads]);
  await w.ok(["recordset", "add", "Lhota N 1850–1870", "--url", PAGE(1)]); // B1
  await w.ok(["task", "add", "Křest Jana", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T1
  await w.ok(["allow", "archive", "genbaza.pl", "--way", "browser"], { tty: true });
  return w;
}

type HookOut = { updatedInput?: Record<string, unknown>; permissionDecision?: string; permissionDecisionReason?: string; additionalContext?: string };

/** Claude Code's hook before a tool of Claude in Chrome, in a permission mode: its answer (empty: let go as given). */
async function hook(w: World, mode: string, tool: string, input: Record<string, unknown>, use: string): Promise<HookOut> {
  const stdin = JSON.stringify({ session_id: "agent-1", cwd: w.cwd, permission_mode: mode, hook_event_name: "PreToolUse", tool_name: `mcp__claude-in-chrome__${tool}`, tool_input: input, tool_use_id: use });
  const r = await w.run(["net", "web", "--hook"], { stdin, env: CLAUDE });
  assert.equal(r.code, 0, r.err);
  return r.out.trim() ? (JSON.parse(r.out) as { hookSpecificOutput: HookOut }).hookSpecificOutput : {};
}

/** …and after the browser's JavaScript tool ran: the note strom gives beside its answer. */
async function hookAfter(w: World, mode: string, text: string, answer: string, use: string): Promise<string | undefined> {
  const stdin = JSON.stringify({ session_id: "agent-1", cwd: w.cwd, permission_mode: mode, hook_event_name: "PostToolUse", tool_name: "mcp__claude-in-chrome__javascript_tool", tool_input: { action: "javascript_exec", text, tabId: 7 }, tool_response: [{ type: "text", text: `${answer}\n\nTab Context:\n- Executed on tabId: 7` }], tool_use_id: use });
  const r = await w.run(["net", "web", "--hook"], { stdin, env: CLAUDE });
  assert.equal(r.code, 0, r.err);
  return r.out.trim() ? (JSON.parse(r.out) as { hookSpecificOutput: HookOut }).hookSpecificOutput.additionalContext : undefined;
}

const js = (text: string) => ({ action: "javascript_exec", text, tabId: 7 });
const batchOf = (w: World): BatchState => (JSON.parse(fs.readFileSync(path.join(w.cwd, ".strom", "browser-batches.json"), "utf8")) as { batches: BatchState[] }).batches.find((b) => b.task === "T0001")!;

test("auto mode: a short call is never changed by the hook — refused with the whole script's way; other modes as before", opts, async () => {
  const w = await research();
  try {
    await w.ok(["media", "save", "T1", "--image", "9-12", "--at", PAGE("{n}")], { env: CLAUDE });
    // the modes where the hook gives the short call its script (the person asks, a run's rules, full)
    for (const [i, mode] of ["default", "dontAsk", "bypassPermissions", "acceptEdits"].entries()) {
      assert.equal((await hook(w, mode, "navigate", { url: PAGE(9), tabId: 7 }, `n${i}`)).permissionDecision, undefined);
      const given = await hook(w, mode, "javascript_tool", js(saveCall("T0001", 9)), `j${i}`);
      assert.equal(given.permissionDecision, undefined, mode);
      assert.ok(String(given.updatedInput?.text).length > 2000, `${mode}: the image's script given`);
    }
    // auto: no input changed — the call refused, nothing ran, the way on said (the same command with --full)
    assert.equal((await hook(w, "auto", "navigate", { url: PAGE(10), tabId: 7 }, "na")).permissionDecision, undefined);
    const auto = await hook(w, "auto", "javascript_tool", js(saveCall("T0001", 10)), "ja");
    assert.equal(auto.updatedInput, undefined, "never an input changed in auto mode");
    assert.equal(auto.permissionDecision, "deny");
    assert.match(auto.permissionDecisionReason ?? "", /auto mode .* strom media save T0001 --image 10 --recordset B0001 --at https:\/\/genbaza\.pl\/skan\/4711\?n=10 --full/u);
    // strom media save knows the mode now: the whole script at once, no short call
    const r = await w.ok(["media", "save", "T1", "--image", "10-12", "--at", PAGE("{n}"), "--json"], { env: CLAUDE });
    assert.equal(r.json.images[0].call, undefined);
    const text = await w.ok(["media", "save", "T1", "--image", "10-12", "--at", PAGE("{n}")], { env: CLAUDE });
    assert.ok(!text.out.includes(saveCall("T0001", 10)) && /findViewer/u.test(text.out), "the whole script, no call");
    const one = await w.ok(["media", "save", "T1", "--image", "10", "--at", PAGE(10), "--json"], { env: CLAUDE });
    assert.equal(one.json.call, undefined);
    // that script in the call: checked and let go as it is
    assert.deepEqual(await hook(w, "auto", "javascript_tool", js(one.json.script), "jb"), {});
    // back in another mode (the person switched): short calls again
    await hook(w, "default", "navigate", { url: PAGE(11), tabId: 7 }, "nc");
    const back = await w.ok(["media", "save", "T1", "--image", "11", "--at", PAGE(11), "--json"], { env: CLAUDE });
    assert.equal(back.json.call, saveCall("T0001", 11));
  } finally {
    w.cleanup();
  }
});

test("auto mode: batches go by strom media save --next-batch — its script let go unchanged, each answer kept, a call attaching to the plan at work short", opts, async () => {
  const w = await research();
  try {
    await w.ok(["session", "start", "T1"]);
    await hook(w, "auto", "navigate", { url: PAGE(1), tabId: 7 }, "n1");
    // the trial: image 1 alone, its whole script (auto), its answer kept after it
    const trial = await w.ok(["media", "save", "T1", "--image", "1-20", "--at", PAGE("{n}"), "--json"], { env: CLAUDE });
    assert.deepEqual(trial.json.images.map((i: { n: number }) => i.n), [1]);
    assert.equal(trial.json.images[0].call, undefined);
    assert.deepEqual(await hook(w, "auto", "javascript_tool", js(trial.json.script), "j1"), {});
    await hookAfter(w, "auto", trial.json.script, "strom-result 1:200:41234", "j1");
    // the rest in batches: the command for each call, not a short call
    const r = await w.ok(["media", "save", "T1", "--image", "2-20", "--at", PAGE("{n}")], { env: CLAUDE });
    assert.ok(r.out.includes("strom media save T0001 --next-batch") && !r.out.includes(batchCall("T0001")), r.out);
    await hook(w, "auto", "navigate", { url: PAGE(2), tabId: 7 }, "n2");
    // a batch's short call anyway (a conversation switched to auto): refused, never changed
    const short = await hook(w, "auto", "javascript_tool", js(batchCall("T0001")), "s1");
    assert.equal(short.updatedInput, undefined);
    assert.equal(short.permissionDecision, "deny");
    assert.match(short.permissionDecisionReason ?? "", /strom media save T0001 --next-batch/u);
    // the next batch's script from strom: the tab's own page first, the rest with slots of the limiter
    const next = await w.ok(["media", "save", "T1", "--next-batch", "--json"], { env: CLAUDE });
    const script = String(next.json.script);
    assert.match(script, /^\/\* strom-batch T0001 \*\/ await /u);
    const st = batchOf(w);
    assert.deepEqual(st.plan!.items.map((i) => i.n), [2, 3, 4, 5, 6]);
    assert.equal(st.plan!.items[0]!.here, true, "the tab's page (the hook let it go after the batch was given) needs no slot");
    // its script runs well after the command reserved its slots (the agent's turn between): each pause its own as the
    // limiter reserved it, the floor the shortest of them — never the time from the tab's page to the first slot, never
    // shorter than the pace
    const shape = JSON.parse(/const plan = (\{.*?\});\n/u.exec(script)![1]!) as { gap: number; items: { n: number; pause?: number }[] };
    const at = st.plan!.items.map((i) => i.at);
    const reserved = [undefined, undefined, ...at.slice(2).map((t, i) => t - at[i + 1]!)];
    assert.deepEqual(shape.items.map((i) => i.pause), reserved);
    assert.equal(shape.gap, Math.min(...reserved.filter((p): p is number => p !== undefined)));
    // the hook before the tool: checked, let go as it is — no input changed, no decision
    assert.deepEqual(await hook(w, "auto", "javascript_tool", js(script), "b1"), {});
    // still at work: strom says the way on in auto mode's words; the next call attaches with a short script
    assert.match(String(await hookAfter(w, "auto", script, "strom-batch working 2:200:41234 — 1 of 5 so far: the same call again in this tab", "b1")), /strom media save T0001 --next-batch, then the script it prints/u);
    const again = await w.ok(["media", "save", "T1", "--next-batch", "--json"], { env: CLAUDE });
    assert.match(String(again.json.script), /^\/\* strom-batch T0001 \*\/ /u);
    assert.ok(String(again.json.script).length < 2500, `attaching: ${String(again.json.script).length} characters, no capture code`);
    assert.doesNotMatch(String(again.json.script), /findViewer/u);
    assert.deepEqual(await hook(w, "auto", "javascript_tool", js(String(again.json.script)), "b2"), {});
    // over: the answer kept on each image's record, the next batch said in auto mode's words
    const said = await hookAfter(w, "auto", String(again.json.script), `strom-batch over ${[2, 3, 4, 5, 6].map((n) => `${n}:200:41234`).join(" ")}`, "b2");
    assert.match(String(said), /^strom: 5 saved in this batch, 14 left — strom media save T0001 --next-batch, then the script it prints, in this tab/u, said);
    const saves = JSON.parse(fs.readFileSync(path.join(w.cwd, ".strom", "browser-saves.json"), "utf8")) as { n: number; answer?: { saved: boolean } }[];
    assert.ok([2, 3, 4, 5, 6].every((n) => saves.find((x) => x.n === n)?.answer?.saved), "each image's answer kept");
    const third = await w.ok(["media", "save", "T1", "--next-batch", "--json"], { env: CLAUDE });
    assert.equal(batchOf(w).plan!.items.length, 10, "the next batch, larger");
    assert.ok(String(third.json.script).includes(`"n":7,`));
  } finally {
    w.cleanup();
  }
});
