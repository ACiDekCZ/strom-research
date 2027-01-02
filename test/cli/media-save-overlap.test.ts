// A batch of images strom paces (strom media save --image a-b) given once more while it is at work in the agent's tab —
// the agent's helper repeating its call, another list of the same book: found 2026-11-30, images 150 and 151 of 141–151
// never came. The second joins the first: the plan running in the tab goes on, no image is saved twice, none is
// forgotten, and what is not saved yet is said with its numbers. The tab is a stand-in: no request leaves this computer.

import { after, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fixedClock } from "../fixed-clock.ts";
import { World, hasGit } from "../helpers.ts";
import { saveCall, storeSaves } from "../../src/core/browser.ts";
import { batchCall, giveBatch, putBatch, type BatchState } from "../../src/core/browserbatch.ts";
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

async function research(): Promise<{ w: World; downloads: string }> {
  const w = new World();
  const { downloads } = await w.ready("research", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
    const downloads = path.join(w.dir, "Stažené soubory");
    fs.mkdirSync(downloads);
    await w.ok(["config", "set", "browser.downloads", downloads], { tty: true });
    await w.ok(["recordset", "add", "Lhota N 1850–1870", "--url", PAGE(1)]); // B1
    await w.ok(["task", "add", "Křest Jana", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T1
    await w.ok(["allow", "archive", "genbaza.pl", "--way", "browser"], { tty: true });
    await w.ok(["session", "start", "T1"]);
    return { downloads };
  });
  return { w, downloads };
}

type HookOut = { updatedInput?: Record<string, unknown>; permissionDecision?: string; permissionDecisionReason?: string; additionalContext?: string };

/** Claude Code's hook before a tool of Claude in Chrome: its answer (empty: let go as given). */
async function hook(w: World, tool: string, input: Record<string, unknown>, use: string): Promise<HookOut> {
  const stdin = JSON.stringify({ session_id: "agent-1", cwd: w.cwd, hook_event_name: "PreToolUse", tool_name: `mcp__claude-in-chrome__${tool}`, tool_input: input, tool_use_id: use });
  const r = await w.run(["net", "web", "--hook"], { stdin, env: CLAUDE });
  assert.equal(r.code, 0, r.err);
  return r.out.trim() ? (JSON.parse(r.out) as { hookSpecificOutput: HookOut }).hookSpecificOutput : {};
}

/** …and after the browser's JavaScript tool ran: the note strom gives beside its answer (none: nothing). */
async function hookAfter(w: World, text: string, answer: string, use: string): Promise<string | undefined> {
  const stdin = JSON.stringify({ session_id: "agent-1", cwd: w.cwd, hook_event_name: "PostToolUse", tool_name: "mcp__claude-in-chrome__javascript_tool", tool_input: { action: "javascript_exec", text, tabId: 7 }, tool_response: [{ type: "text", text: `${answer}\n\nTab Context:\n- Executed on tabId: 7` }], tool_use_id: use });
  const r = await w.run(["net", "web", "--hook"], { stdin, env: CLAUDE });
  assert.equal(r.code, 0, r.err);
  return r.out.trim() ? (JSON.parse(r.out) as { hookSpecificOutput: HookOut }).hookSpecificOutput.additionalContext : undefined;
}

const batchOf = (w: World): BatchState => (JSON.parse(fs.readFileSync(path.join(w.cwd, ".strom", "browser-batches.json"), "utf8")) as { batches: BatchState[] }).batches.find((b) => b.task === "T0001")!;
const ok = (ns: number[]) => `strom-batch over ${ns.map((n) => `${n}:200:41234`).join(" ")}`;

/** strom media save 1-40: image 1 alone (the trial), saved; then 2-40 as a batch, the first page opened. */
async function begun(w: World): Promise<void> {
  const trial = await w.ok(["media", "save", "T1", "--image", "1-40", "--at", PAGE("{n}"), "--json"], { env: CLAUDE });
  assert.deepEqual(trial.json.images.map((i: { n: number }) => i.n), [1], "the first image of the book in this session alone, one at a time");
  assert.equal(trial.json.rest, "2-40");
  assert.equal(trial.json.trial, 1);
  assert.equal(trial.json.batch, undefined);
  await hook(w, "navigate", { url: PAGE(1), tabId: 7 }, "n1");
  const one = await hook(w, "javascript_tool", { action: "javascript_exec", text: saveCall("T0001", 1), tabId: 7 }, "j1");
  await hookAfter(w, String(one.updatedInput?.text), "strom-result 1:200:41234", "j1");
  const r = await w.ok(["media", "save", "T1", "--image", "2-40", "--at", PAGE("{n}"), "--json"], { env: CLAUDE });
  assert.equal(r.json.batch.call, batchCall("T0001"));
  assert.equal(r.json.batch.first, PAGE(2));
  assert.equal(r.json.images.length, 39);
  const text = await w.ok(["media", "save", "T1", "--image", "2-40", "--at", PAGE("{n}")], { env: CLAUDE });
  assert.match(text.out, /in batches strom gives and paces/u);
  assert.match(text.out, /navigate your tab to the page of image 2, once: https:\/\/genbaza\.pl\/skan\/4711\?n=2/u);
  assert.ok(text.out.includes(batchCall("T0001")));
  assert.match(text.out, /repeat the same call until it answers "strom-batch done …"/u);
  await hook(w, "navigate", { url: PAGE(2), tabId: 7 }, "n2");
}

const call = (w: World, use: string) => hook(w, "javascript_tool", { action: "javascript_exec", text: batchCall("T0001"), tabId: 7 }, use);


type Rec = { n: number; file: string; at: number; answer?: { saved: boolean }; taken?: number };
const recs = (w: World): Rec[] => JSON.parse(fs.readFileSync(path.join(w.cwd, ".strom", "browser-saves.json"), "utf8")) as Rec[];
const range = (a: number, z: number) => Array.from({ length: z - a + 1 }, (_, i) => a + i);
const save = (w: World, list: string) => w.ok(["media", "save", "T1", "--image", list, "--recordset", "B1", "--at", PAGE("{n}")], { env: CLAUDE });
const working = (ns: number[]) => `strom-batch working ${ns.map((n) => `${n}:200:41234`).join(" ")} — the same call again`;

/** The batch 2–40 at work: its first plan 2–6 running in the tab, images 2 and 3 of it saved. */
async function atWork(w: World): Promise<void> {
  await begun(w);
  const given = await call(w, "b0");
  assert.deepEqual(batchOf(w).plan!.items.map((i) => i.n), range(2, 6));
  assert.equal(await hookAfter(w, String(given.updatedInput?.text), working([2, 3]), "b0"), undefined);
}

for (const [second, all] of [["2-40", 40], ["20-40", 40], ["41-50", 50]] as const)
  test(`images ${second} given while the batch 2–40 is at work join it: the plan in the tab goes on, every image given once`, opts, async () => {
    const { w } = await research();
    try {
      await atWork(w);
      const plan = batchOf(w).plan!;
      const at4 = recs(w).find((r) => r.n === 4)!.at;
      const r = await save(w, second);
      assert.match(r.out, new RegExp(`a batch of T0001 is at work already: these images joined it \\(images 2–${all}; still to save 4–${all}, the page of the first: `, "u"));
      assert.match(r.out, /Go on in its tab, no navigate there/u);
      const st = batchOf(w);
      assert.equal(st.plan!.key, plan.key, "the plan running in the tab goes on");
      assert.deepEqual(st.items.map((i) => i.n), range(2, all));
      assert.deepEqual(recs(w).filter((x) => x.answer?.saved).map((x) => x.n).sort((a, b) => a - b), [1, 2, 3], "what the tab answered is kept");
      assert.equal(recs(w).find((x) => x.n === 4)!.at, at4, "an image at work in the tab keeps its slot");
      const given: number[] = [];
      let said: string | undefined;
      for (let i = 0; i < 8 && !/^strom: all/u.test(said ?? ""); i++) {
        const c = await call(w, `c${i}`);
        const p = batchOf(w).plan!;
        const ns = p.items.map((x) => x.n);
        if (i === 0) assert.equal(p.key, plan.key, "the call attaches to it");
        else given.push(...ns);
        said = await hookAfter(w, String(c.updatedInput?.text), ok(ns), `c${i}`);
      }
      assert.equal(said, `strom: all ${all - 1} images saved — now strom media add --inbox --waiting (once)`);
      assert.deepEqual(given, range(7, all), "each image given once, none left out");
    } finally {
      w.cleanup();
    }
  });

const scan = (n: number) => path.join(import.meta.dirname, "..", "fixtures", "images", `s000${n}.jpg`);
const taskOf = async (w: World): Promise<{ state: string; postponed?: { tries: number; why: string }; notes: { text: string }[] }> => {
  const t = (await w.ok(["task", "show", "T1", "--json"])).json;
  return t.task ?? t;
};

test("a batch's images named in its command are no try of theirs: given its first plan and nothing answered, the session over — tried again at once, and only after that put aside", opts, async () => {
  const { w } = await research();
  try {
    await begun(w);
    await call(w, "a0");
    fs.writeFileSync(path.join(w.cwd, ".strom", "browser-saves.json"), JSON.stringify(recs(w).filter((x) => x.n > 1)));
    await w.ok(["session", "close", "--summary", "karta zavřená", "--next", "zbytek B0001"], { env: CLAUDE });
    let t = await taskOf(w);
    assert.equal(t.state, "open", JSON.stringify(t));
    assert.equal(t.postponed?.tries, 0);
    await w.ok(["session", "start", "T1"]);
    await save(w, "2-9");
    await w.ok(["session", "close", "--summary", "karta zavřená", "--next", "zbytek B0001"], { env: CLAUDE });
    t = await taskOf(w);
    assert.equal(t.state, "parked", JSON.stringify(t));
    assert.deepEqual([t.postponed?.tries, t.postponed?.why], [1, "stopped"]);
  } finally {
    w.cleanup();
  }
});

test("a batch not over is said with its numbers: by strom media add --inbox --waiting, and beside an image saved alone; another book opened in its tab — the batch planned anew, nothing lost", opts, async () => {
  const { w, downloads } = await research();
  try {
    await atWork(w);
    // what the tab said it saved is there
    for (const r of recs(w).filter((x) => x.answer?.saved)) fs.copyFileSync(scan(r.n), path.join(downloads, `${r.file}.jpg`));
    const waits = await w.ok(["media", "add", "--inbox", "--waiting"], { env: CLAUDE });
    assert.match(waits.out, /⚠ the batch of T0001 is not over: images 4–40 not saved yet — go on with it: the call /u);
    assert.ok(waits.out.includes(batchCall("T0001")));
    const alone = await save(w, "45");
    assert.match(alone.out, /A batch of T0001 is not over \(images 4–40 still to save\): never navigate its tab away before it is/u);
    // the agent opened another book in the tab: the script there is gone, the plan's answers with it
    const lost = await call(w, "l0");
    const said = await hookAfter(w, String(lost.updatedInput?.text), "strom-batch lost — this batch is no longer at work in this tab (the tab was reloaded or left): the same call again", "l0");
    assert.match(String(said), /strom plans the batch anew/u);
    await call(w, "l1");
    assert.equal(batchOf(w).plan!.items[0]!.n, 4, "from the first image not saved");
    // the session ends with the batch not over: the task back in the queue, its images named
    await w.ok(["session", "close", "--summary", "snímky 2–3", "--next", "zbytek B0001"], { env: CLAUDE });
    const task = await taskOf(w);
    assert.equal(task.state, "open");
    assert.ok(task.notes!.some((n) => /image 4–40, 45 of B0001 still to be saved/u.test(n.text)), JSON.stringify(task.notes));
  } finally {
    w.cleanup();
  }
});

test("a batch over, or one whose records are gone (its task was returned to the queue), is never joined: the new one alone", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "strom-batch-join-"));
  const now = Date.UTC(2026, 10, 30, 2, 0, 0);
  const clock = fixedClock(now);
  try {
    const st = (ns: number[], more: Partial<BatchState> = {}): BatchState => ({ task: "T0001", recordset: "B0001", host: "genbaza.pl", origin: "https://genbaza.pl", items: ns.map((n) => ({ n, url: PAGE(n), file: `f${n}` })), at: [PAGE("{n}")], given: now, until: now + 3_600_000, size: 5, okRun: 0, last: now, ...more });
    const plan = { key: "k", items: [{ n: 2, at: now }], seen: [], given: 1, until: now + 60_000 };
    const rec = (n: number) => ({ task: "T0001", n, recordset: "B0001", host: "genbaza.pl", url: PAGE(n), file: `f${n}`, at: now, batch: true });
    const waits = new Set([2, 3, 4, 5]);
    fs.mkdirSync(path.join(root, ".strom"));
    for (const [why, old, saves] of [
      ["over", st([2, 3], { plan, over: { at: now, why: "done", said: "x" } }), [rec(2), rec(3)]],
      ["no records", st([2, 3], { plan }), []],
      ["another book", st([2, 3], { plan, recordset: "B0002" }), [rec(2), rec(3)]],
      ["its time over", st([2, 3], { plan, until: now - 1 }), [rec(2), rec(3)]],
    ] as const) {
      putBatch(root, old);
      storeSaves(root, [...saves]);
      const got = giveBatch(root, st([4, 5]), waits);
      assert.equal(got.joined, false, why);
      assert.deepEqual(got.st.items.map((i) => i.n), [4, 5], why);
    }
    // an image the task waits for no more is left out of the one joined, never one at work in the tab
    putBatch(root, st([2, 3, 9], { plan, lost: 1 }));
    storeSaves(root, [rec(2), rec(3), rec(9)]);
    const got = giveBatch(root, st([4, 5]), new Set([3, 4, 5]));
    assert.deepEqual([got.joined, got.st.items.map((i) => i.n), [...got.stay], got.st.lost], [true, [2, 3, 4, 5], [2, 3], undefined]);
  } finally {
    clock.stop();
    fs.rmSync(root, { recursive: true, force: true });
  }
});
