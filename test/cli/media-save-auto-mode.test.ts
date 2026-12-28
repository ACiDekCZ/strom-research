// Claude Code's auto and don't-ask modes (1130): their review of a call of Claude in Chrome comes before the tree's
// hook, and a call whose input a hook changed is refused there as not reviewed ("a hook changed this call's input after
// auto mode reviewed it"; strom run starts the agent with --permission-mode dontAsk). So there the hook never changes a
// call: a short call of strom media save (1129) or of a batch (155) is refused with the way on, and strom media save —
// the mode known from the hook, or from strom run before any hook — gives the whole script at once, a range in a row in
// batches, each batch's call from strom media save --next-batch, which the hook checks and lets go as it is. Other
// modes: as before, the hook gives the short call its script — until Claude Code refuses a call it changed (its
// PermissionDenied hook): from then on none in that session, whatever the mode is called. A save refused so saved
// nothing (the agent's to do again), and an image of a list whose script never ran is never held back by the browser
// for the person; a task whose saving stopped when its session ended goes back to the next agent. The tab is a
// stand-in: no request leaves this computer.

import { after, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { saveCall } from "../../src/core/browser.ts";
import { Tree } from "../../src/core/tree.ts";
import { waitingFor } from "../../src/core/waiting.ts";
import type { Task } from "../../src/core/model.ts";
import { batchCall, batchStarting, type BatchState } from "../../src/core/browserbatch.ts";
import { hookChangeRefused } from "../../src/core/chromehook.ts";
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
  await w.ready("research", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
    const downloads = path.join(w.dir, "Stažené soubory");
    fs.mkdirSync(downloads);
    await w.ok(["config", "set", "browser.downloads", downloads], { tty: true });
    await w.ok(["recordset", "add", "Lhota N 1850–1870", "--url", PAGE(1)]); // B1
    await w.ok(["task", "add", "Křest Jana", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T1
    await w.ok(["allow", "archive", "genbaza.pl", "--way", "browser"], { tty: true });
  });
  return w;
}

type HookOut = { updatedInput?: Record<string, unknown>; permissionDecision?: string; permissionDecisionReason?: string; additionalContext?: string };

/** Claude Code's hook before a tool of Claude in Chrome, in a permission mode: its answer (empty: let go as given). */
async function hook(w: World, mode: string, tool: string, input: Record<string, unknown>, use: string, session = "agent-1"): Promise<HookOut> {
  const stdin = JSON.stringify({ session_id: session, cwd: w.cwd, permission_mode: mode, hook_event_name: "PreToolUse", tool_name: `mcp__claude-in-chrome__${tool}`, tool_input: input, tool_use_id: use });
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

/** Claude Code refused a call (its PermissionDenied hook): the input it was given, changed by a hook or not. */
async function denied(w: World, mode: string, input: Record<string, unknown>, use: string, session = "agent-1"): Promise<void> {
  const stdin = JSON.stringify({ session_id: session, cwd: w.cwd, permission_mode: mode, hook_event_name: "PermissionDenied", tool_name: "mcp__claude-in-chrome__javascript_tool", tool_input: input, tool_use_id: use, reason: "Classifier unavailable" });
  const r = await w.run(["net", "web", "--hook"], { stdin, env: CLAUDE });
  assert.equal(r.code, 0, r.err);
  assert.equal(r.out.trim(), "", "nothing to say back");
}

type SaveRec = { task: string; n: number; held?: boolean; answers?: boolean; answer?: { at: number; saved: boolean; said?: string }; taken?: number };
const savesOf = (w: World): SaveRec[] => {
  const file = path.join(w.cwd, ".strom", "browser-saves.json");
  return fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")) as SaveRec[]) : [];
};

const js = (text: string) => ({ action: "javascript_exec", text, tabId: 7 });
const batchOf = (w: World): BatchState => (JSON.parse(fs.readFileSync(path.join(w.cwd, ".strom", "browser-batches.json"), "utf8")) as { batches: BatchState[] }).batches.find((b) => b.task === "T0001")!;

test("auto, don't-ask and full (bypassPermissions) modes, any mode not known to run a changed call: a short call is never changed by the hook — refused with the whole script's way; default, acceptEdits and plan as before", opts, async () => {
  const w = await research();
  try {
    await w.ok(["media", "save", "T1", "--image", "9-12", "--at", PAGE("{n}")], { env: CLAUDE });
    // the modes where the hook gives the short call its script (the person asks, accepts edits, plans)
    for (const [i, mode] of ["default", "acceptEdits", "plan"].entries()) {
      assert.equal((await hook(w, mode, "navigate", { url: PAGE(9), tabId: 7 }, `n${i}`)).permissionDecision, undefined);
      const given = await hook(w, mode, "javascript_tool", js(saveCall("T0001", 9)), `j${i}`);
      assert.equal(given.permissionDecision, undefined, mode);
      assert.ok(String(given.updatedInput?.text).length > 2000, `${mode}: the image's script given`);
    }
    // auto and don't-ask (strom run's): no input changed — the call refused, nothing ran, the way on said (the same
    // command with --full; the rest of a range in batches, never one image at a time)
    // full too (a subagent's browser call refused so, Claude Code 2.1.332), and a mode named otherwise by a newer one
    for (const [mode, said] of [["dontAsk", "don't-ask"], ["auto", "auto"], ["bypassPermissions", "bypassPermissions"], ["reviewEverything", "reviewEverything"]] as const) {
      assert.equal((await hook(w, mode, "navigate", { url: PAGE(10), tabId: 7 }, `n-${mode}`)).permissionDecision, undefined);
      const r = await hook(w, mode, "javascript_tool", js(saveCall("T0001", 10)), `j-${mode}`);
      assert.equal(r.updatedInput, undefined, `never an input changed in ${mode} mode`);
      assert.equal(r.permissionDecision, "deny");
      assert.match(r.permissionDecisionReason ?? "", new RegExp(`${said} mode .* strom media save T0001 --image 10 --recordset B0001 --at \"https://genbaza\\.pl/skan/4711\\?n=10\" --full`, "u"));
      assert.match(r.permissionDecisionReason ?? "", /a range of images in a row in batches \(each batch's script from strom media save T0001 --next-batch\).* never one image at a time/u);
    }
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
    const plan = String(third.json.script);
    assert.ok(plan.includes(`"n":7,`));
    // the tab keeps the batch's code since the plan before answered there: the next plan is the plan alone — the agent
    // writes ~2,000 characters for ten images, not ~18,000 (1130: a run's batches cost a whole script each)
    assert.ok(String(next.json.script).length > 10_000, "the first plan whole: it leaves the code in the tab");
    assert.match(String(next.json.script), /window\.__stromKit = \{ v: "[0-9a-f]{12}"/u);
    assert.ok(plan.length < 3000, `the plan alone: ${plan.length} characters`);
    assert.doesNotMatch(plan, /findViewer/u);
    assert.match(plan, /const k = window\.__stromKit;\nif \(!k \|\| k\.v !== "[0-9a-f]{12}"\) return "strom-batch nokit/u);
    assert.equal(/v: "([0-9a-f]{12})"/u.exec(String(next.json.script))![1], /k\.v !== "([0-9a-f]{12})"/u.exec(plan)![1], "the code of this strom");
    assert.deepEqual(await hook(w, "auto", "javascript_tool", js(plan), "b3"), {});
    // the tab reloaded meanwhile: nothing ran — its slots given back, the whole script once more, never a loss counted
    const slots = batchOf(w).plan!.items.map((i) => i.at);
    const gone = await hookAfter(w, "auto", plan, "strom-batch nokit — this tab keeps no batch code of strom's (reloaded or left)", "b3");
    assert.match(String(gone), /^strom: nothing ran — strom media save T0001 --next-batch, then the script it prints, in this tab: strom gives the batch's whole script this time$/u, gone);
    const anew = batchOf(w);
    assert.equal(anew.plan, undefined);
    assert.equal(anew.kit, undefined);
    assert.ok(!anew.lost, "no plan lost: the archive's frames are fine");
    const whole = await w.ok(["media", "save", "T1", "--next-batch", "--json"], { env: CLAUDE });
    assert.ok(String(whole.json.script).length > 10_000 && /findViewer/u.test(String(whole.json.script)), "the whole script again");
    assert.deepEqual(batchOf(w).plan!.items.map((i) => i.n).slice(0, 10), [7, 8, 9, 10, 11, 12, 13, 14, 15, 16], "the same images, planned anew");
    assert.ok(batchOf(w).plan!.items[0]!.at >= slots[0]!, "the slots given back, reserved anew from now");
  } finally {
    w.cleanup();
  }
});

/** The shared limiter's state file of the archive (every session of this computer keeps to it). */
function netFile(w: World): string {
  const found: string[] = [];
  const walk = (d: string) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name === "genbaza.pl.json" && path.basename(d) === "net") found.push(p);
    }
  };
  walk(w.dir);
  assert.equal(found.length, 1, found.join(", "));
  return found[0]!;
}

test("a batch's script begun later than strom media save --next-batch reserved its slots (the agent's turn between): the limiter's slots moved to when its pages go, each pause kept — a browser gone mid-batch leaves no slot earlier than its script's page", opts, async () => {
  const w = await research();
  try {
    await w.ok(["session", "start", "T1"]);
    const RUN = { ...CLAUDE, STROM_AGENT_MODE: "dontAsk" };
    const trial = await w.ok(["media", "save", "T1", "--image", "1-20", "--at", PAGE("{n}"), "--json"], { env: RUN });
    await hook(w, "dontAsk", "navigate", { url: PAGE(1), tabId: 7 }, "n1");
    await hook(w, "dontAsk", "javascript_tool", js(trial.json.script), "j1");
    await hookAfter(w, "dontAsk", trial.json.script, "strom-result 1:200:41234", "j1");
    await w.ok(["media", "save", "T1", "--image", "2-20", "--at", PAGE("{n}")], { env: RUN });
    await w.ok(["media", "save", "T1", "--next-batch", "--json"], { env: RUN });
    const plan = batchOf(w).plan!;
    const slots = plan.items.filter((i) => !i.here).map((i) => i.at);
    assert.ok(slots.length >= 4, JSON.stringify(plan.items));
    const pauses = slots.slice(1).map((t, x) => t - slots[x]!);
    // the script begins ~40 s after its first slot (never a multiple of the pace): every page later by as much, each pause as it was
    const late = slots[0]! + 40_123;
    batchStarting(w.cwd, path.dirname(netFile(w)), "T0001", late);
    const moved = batchOf(w).plan!.items.filter((i) => !i.here).map((i) => i.at);
    assert.equal(moved[0], late);
    assert.deepEqual(moved.slice(1).map((t, x) => t - moved[x]!), pauses, "each pause kept");
    const recent = (JSON.parse(fs.readFileSync(netFile(w), "utf8")) as { recent: number[]; last: number }).recent;
    for (const t of moved) assert.ok(recent.includes(t), `the limiter keeps ${t}`);
    for (const t of slots) assert.ok(!recent.includes(t), `no slot left at ${t}, earlier than its page`);
    // once a plan: a later call of it (attaching) moves nothing
    batchStarting(w.cwd, path.dirname(netFile(w)), "T0001", late + 60_000);
    assert.deepEqual(batchOf(w).plan!.items.filter((i) => !i.here).map((i) => i.at), moved);
  } finally {
    w.cleanup();
  }
});

test("don't-ask mode from strom run (no hook seen yet): the trial image's whole script, the rest of a range in a row in batches by strom media save --next-batch; --full with a range in a row batches too", opts, async () => {
  const w = await research();
  try {
    await w.ok(["session", "start", "T1"]);
    const RUN = { ...CLAUDE, STROM_AGENT_MODE: "dontAsk" };
    // the trial: image 1 alone, its whole script — no short call the hook would have to change
    const trial = await w.ok(["media", "save", "T1", "--image", "1-20", "--at", PAGE("{n}"), "--json"], { env: RUN });
    assert.deepEqual(trial.json.images.map((i: { n: number }) => i.n), [1]);
    assert.equal(trial.json.images[0].call, undefined, "no short call before any hook said the mode");
    await hook(w, "dontAsk", "navigate", { url: PAGE(1), tabId: 7 }, "n1");
    assert.deepEqual(await hook(w, "dontAsk", "javascript_tool", js(trial.json.script), "j1"), {});
    await hookAfter(w, "dontAsk", trial.json.script, "strom-result 1:200:41234", "j1");
    // the rest: batches, each call's script from strom media save --next-batch
    const r = await w.ok(["media", "save", "T1", "--image", "2-20", "--at", PAGE("{n}")], { env: RUN });
    assert.ok(r.out.includes("strom media save T0001 --next-batch") && !r.out.includes(batchCall("T0001")), r.out);
    assert.match(String((await w.ok(["media", "save", "T1", "--next-batch", "--json"], { env: RUN })).json.script), /^\/\* strom-batch T0001 \*\/ await /u);
  } finally {
    w.cleanup();
  }
  // the person's own mode where the hook may change calls, the agent asked for --full: a range in a row still batches
  const v = await research();
  try {
    await v.ok(["session", "start", "T1"]);
    const trial = await v.ok(["media", "save", "T1", "--image", "1-20", "--at", PAGE("{n}"), "--full", "--json"], { env: CLAUDE });
    assert.deepEqual(trial.json.images.map((i: { n: number }) => i.n), [1]);
    await hook(v, "default", "navigate", { url: PAGE(1), tabId: 7 }, "n1");
    assert.deepEqual(await hook(v, "default", "javascript_tool", js(trial.json.script), "j1"), {});
    await hookAfter(v, "default", trial.json.script, "strom-result 1:200:41234", "j1");
    const r = await v.ok(["media", "save", "T1", "--image", "2-20", "--at", PAGE("{n}"), "--full"], { env: CLAUDE });
    assert.ok(r.out.includes("strom media save T0001 --next-batch"), `never 19 whole scripts one at a time: ${r.out}`);
  } finally {
    v.cleanup();
  }
});

test("a call the hook changed, refused by Claude Code (its PermissionDenied hook): no call changed in that session any more, whatever its mode is called — whole scripts from strom media save; the image saved nothing, the agent's to do again", opts, async () => {
  const w = await research();
  try {
    await w.ok(["media", "save", "T1", "--image", "9-12", "--at", PAGE("{n}")], { env: CLAUDE });
    await hook(w, "default", "navigate", { url: PAGE(9), tabId: 7 }, "n9");
    // a refusal of a call the hook did not change: nothing of it
    await denied(w, "default", js("document.title"), "other");
    const given = await hook(w, "default", "javascript_tool", js(saveCall("T0001", 9)), "j9");
    assert.ok(String(given.updatedInput?.text).length > 2000, "the image's script given");
    // that very call refused (as auto mode's review did under another name)
    await denied(w, "default", given.updatedInput!, "j9");
    const nine = savesOf(w).find((r) => r.n === 9)!;
    assert.equal(nine.answer?.saved, false, "nothing ran: saved nothing — never held back by the browser");
    assert.match(String(nine.answer?.said), /refused by Claude Code's permission check \(Classifier unavailable\)/u);
    // the next short call: refused with the way on, never changed
    await hook(w, "default", "navigate", { url: PAGE(10), tabId: 7 }, "n10");
    const next = await hook(w, "default", "javascript_tool", js(saveCall("T0001", 10)), "j10");
    assert.equal(next.updatedInput, undefined);
    assert.equal(next.permissionDecision, "deny");
    assert.match(next.permissionDecisionReason ?? "", /Claude Code refused a call strom's hook gave its script in this session.* --full/u);
    // strom media save gives the whole script from now on
    const r = await w.ok(["media", "save", "T1", "--image", "10-12", "--at", PAGE("{n}"), "--json"], { env: CLAUDE });
    assert.equal(r.json.images[0].call, undefined);
    assert.ok(String(r.json.script).length > 2000);
  } finally {
    w.cleanup();
  }
});

test("a changed call refused in a mode where the hook changes calls: the research's next sessions in that mode start with whole scripts — no refusal each; another mode as before", opts, async () => {
  const w = await research();
  try {
    await w.ok(["media", "save", "T1", "--image", "9-12", "--at", PAGE("{n}")], { env: CLAUDE });
    await hook(w, "default", "navigate", { url: PAGE(9), tabId: 7 }, "n9");
    const given = await hook(w, "default", "javascript_tool", js(saveCall("T0001", 9)), "j9");
    assert.ok(String(given.updatedInput?.text).length > 2000, "the first session's short call changed");
    await denied(w, "default", given.updatedInput!, "j9");
    // the next session (another agent session id), the same mode: no call changed in it, the way on said — its pages
    // (an archive that restricts automated access is one session's at a time: the hook's own answer checked here)
    await hook(w, "default", "navigate", { url: PAGE(10), tabId: 7 }, "n10", "agent-2");
    assert.equal(hookChangeRefused(w.cwd, "agent-2", Date.now(), "default"), true);
    assert.equal(hookChangeRefused(w.cwd, "agent-2", Date.now(), "acceptEdits"), false, "another mode as before");
    assert.equal(hookChangeRefused(w.cwd, "agent-2", Date.now() + 15 * 24 * 3600_000, "default"), false, "a while only");
    // strom media save gives the whole script at once in it (the mode the hook saw last)
    const r = await w.ok(["media", "save", "T1", "--image", "10-12", "--at", PAGE("{n}"), "--json"], { env: CLAUDE });
    assert.equal(r.json.images[0].call, undefined);
    assert.ok(String(r.json.script).length > 2000);
    // strom run's environment says the mode before any hook: the same
    const run = await w.ok(["media", "save", "T1", "--image", "10-12", "--at", PAGE("{n}"), "--json"], { env: { ...CLAUDE, STROM_AGENT_MODE: "default" } });
    assert.equal(run.json.images[0].call, undefined);
  } finally {
    w.cleanup();
  }
});

test("saving stopped mid-way (the run stopped by hand): an image of the list whose script never ran is not held back by the browser, nothing for the person to allow; the next agent's session takes the task again and saves them anew", opts, async () => {
  const w = await research();
  try {
    await w.ok(["media", "save", "T1", "--image", "400-405", "--at", PAGE("{n}")], { env: CLAUDE });
    assert.equal((await w.ok(["task", "show", "T1", "--json"])).json.task.state, "waiting");
    // as the session left it: 400 and 402 ran, 401 skipped (and said held, as 402 came after it), the rest never ran
    const file = path.join(w.cwd, ".strom", "browser-saves.json");
    const at = Date.now();
    fs.writeFileSync(file, JSON.stringify(savesOf(w).map((r) => (r.n === 400 || r.n === 402 ? { ...r, answer: { at, saved: true } } : r.n === 401 ? { ...r, held: true } : r))));
    const tree = Tree.open(w.cwd, w.env);
    const item = waitingFor(tree).find((x) => x.task?.id === "T0001")?.item;
    assert.ok(item, "nobody holds it: in What waits");
    assert.doesNotMatch(String(item.on), /povolit stahování/u, "never the person's to allow downloads");
    assert.match(String(item.on), /^ukládání přes prohlížeč agenta zastaveno/u, String(item.on));
    // the next agent's session: the task back first, its untaken saves given anew — nobody asked
    const s = await w.ok(["session", "start", "--json"], { env: { ...CLAUDE, CLAUDE_CODE_SESSION_ID: "lhotak-dal" } });
    assert.equal(s.json.session.task, "T0001", JSON.stringify(s.json.session));
    const t = Tree.open(w.cwd, w.env).get<Task>("T0001")!;
    assert.notEqual(t.state, "waiting");
    assert.equal(t.retried?.times.length, 1, "counted: a cause that lasts never loops");
    assert.match(t.notes.at(-1)!.text, /^zpět k agentovi: sezení, které ukládalo jeho snímky přes prohlížeč, skončilo uprostřed/u);
    assert.deepEqual(savesOf(w).filter((r) => r.task === "T0001" && r.taken === undefined), [], "given anew by the next save");
  } finally {
    w.cleanup();
  }
});
