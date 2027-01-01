// Batches of images strom paces (spec 155 story 6): strom media save --image a-b in Claude Code, in a session, gives
// the first image one at a time (the trial that saving works there), then the rest in batches — the agent opens the
// first page once and repeats one short call; the tree's hook gives each call its batch (its size, its slots reserved
// in the shared limiter), keeps each image's answer after it, gives back the slots a batch did not use, and stops all
// at the archive's refusal. The tab is a stand-in (the script's answers as the browser tool gives them): no request
// leaves this computer.

import { after, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { saveCall, waitFileBase } from "../../src/core/browser.ts";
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

const fixtures = path.join(import.meta.dirname, "..", "fixtures", "images");
const PAGE = (n: number | string) => `https://genbaza.pl/skan/4711?n=${n}`;
const CLAUDE = { CLAUDECODE: "1", STROM_TEST_HUMAN_PACE_MS: "1000" };

const named = (w: World, n: number) => waitFileBase((JSON.parse(fs.readFileSync(path.join(w.cwd, "strom.json"), "utf8")) as { id: string }).id, "T0001", n);

async function research(env: Record<string, string> = {}): Promise<{ w: World; downloads: string }> {
  const w = new World();
  const { downloads } = await w.ready(`research ${JSON.stringify([env])}`, async () => {
    Object.assign(w.env, env);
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
const netState = (w: World): { recent: number[]; blockedUntil?: number } => JSON.parse(fs.readFileSync(netFile(w), "utf8"));
/** The browser saved these images (the files Chrome wrote into the downloads folder). */
const downloaded = (w: World, downloads: string, ns: number[]) => {
  for (const n of ns) fs.copyFileSync(path.join(fixtures, "s0001.jpg"), path.join(downloads, `${named(w, n)}.jpg`));
};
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

test("K6.2/K6.3/K6.1: the first image alone, then batches of 5, 10, 20 and the rest — each batch's slots reserved in the shared limiter at once, strom's script given for the same short call, each answer kept; over, the call refused with what next", opts, async () => {
  const { w, downloads } = await research();
  try {
    await begun(w);
    const sizes: number[] = [];
    let first = true;
    for (let i = 0; i < 4; i++) {
      const given = await call(w, `b${i}`);
      const text = String(given.updatedInput?.text);
      assert.match(text, /^\/\* strom-batch T0001 \*\/ await /u, "strom's script for the call, its mark first");
      assert.equal(given.permissionDecision, undefined, "no decision with it: the agent's permissions decide as for any call");
      const st = batchOf(w);
      const ns = st.plan!.items.map((x) => x.n);
      sizes.push(ns.length);
      // the tab's own page needs no slot; every other image's slot reserved in the shared limiter
      assert.equal(!!st.plan!.items[0]!.here, first);
      const recent = netState(w).recent;
      for (const it of st.plan!.items.filter((x) => !x.here)) assert.ok(recent.includes(it.at), `the slot of image ${it.n} reserved`);
      for (const it of st.plan!.items) assert.ok(text.includes(`"n":${it.n},`), `image ${it.n} in the script`);
      first = false;
      downloaded(w, downloads, ns);
      const said = await hookAfter(w, text, ok(ns), `b${i}`);
      if (i < 3) assert.match(String(said), /^strom: \d+ saved in this batch, \d+ left — the same call again in this tab/u, said);
      else assert.match(String(said), /^strom: all 39 images saved — now strom media add --inbox --waiting \(once\)/u, said);
    }
    assert.deepEqual(sizes, [5, 10, 20, 4]);
    const saves = JSON.parse(fs.readFileSync(path.join(w.cwd, ".strom", "browser-saves.json"), "utf8")) as { n: number; batch?: boolean; answer?: { saved: boolean } }[];
    assert.ok(saves.filter((r) => r.n >= 2).every((r) => r.batch && r.answer?.saved), "each image's answer kept on its record");
    // over: the same call once more is refused, what next said — no script for nothing
    const over = await call(w, "b9");
    assert.equal(over.permissionDecision, "deny");
    assert.match(String(over.permissionDecisionReason), /^strom: this batch is over — all 39 images saved — now strom media add --inbox --waiting/u);
  } finally {
    w.cleanup();
  }
});

test("K6.3: an image that did not save is given once more, alone; the batch one image at a time until three came in a row, then it grows again — and an image failing twice ends the batch", opts, async () => {
  const { w, downloads } = await research();
  try {
    await begun(w);
    const g = await call(w, "b0");
    downloaded(w, downloads, [2, 3]);
    const said = await hookAfter(w, String(g.updatedInput?.text), "strom-batch over 2:200:41234 3:200:41234 4:failed — image 4: no image viewer on its page", "b0");
    assert.match(String(said), /^strom: image 4 did not save \(image 4: no image viewer on its page\) — the same call again in this tab: strom gives it once more, alone/u);
    // the slots of 5 and 6 given back
    const st0 = batchOf(w);
    assert.equal(st0.plan, undefined);
    const sizes: number[][] = [];
    for (let i = 1; i <= 4; i++) {
      const x = await call(w, `b${i}`);
      const ns = batchOf(w).plan!.items.map((y) => y.n);
      sizes.push(ns);
      downloaded(w, downloads, ns);
      await hookAfter(w, String(x.updatedInput?.text), ok(ns), `b${i}`);
    }
    assert.deepEqual(sizes, [[4], [5], [6], [7, 8, 9, 10, 11]]);
    // an image failing twice: the batch is over, the user told which and why
    const y = await call(w, "c1");
    const ys = batchOf(w).plan!.items.map((z) => z.n);
    assert.equal(ys[0], 12);
    await hookAfter(w, String(y.updatedInput?.text), "strom-batch over 12:failed — image 12: its page did not load in 30 s", "c1");
    const z = await call(w, "c2");
    assert.deepEqual(batchOf(w).plan!.items.map((q) => q.n), [12], "once more, alone");
    const twice = await hookAfter(w, String(z.updatedInput?.text), "strom-batch over 12:failed — image 12: its page did not load in 30 s", "c2");
    assert.match(String(twice), /^strom: image 12 did not save twice .*strom media add --inbox --waiting takes what came; then tell the user which image and why/u);
  } finally {
    w.cleanup();
  }
});

for (const [what, answer, kind] of [
  ["a login", "3:login — image 3: the archive asks for a login", "login"],
  ["its check whether a person is there", "3:check — image 3: a check whether a person is there", "check"],
  ["a refusal", "3:403 — image 3: the archive answered HTTP 403", "refused"],
  ["slow down", "3:429 — image 3: the archive answered HTTP 429", undefined],
] as const)
  test(`spec 205 K2: ${what} in the agent's browser — ${kind ? "the archive's one question for the person, with the task" : "nobody asked anything"}`, opts, async () => {
    const { w } = await research();
    try {
      await begun(w);
      const g = await call(w, "b0");
      await hookAfter(w, String(g.updatedInput?.text), `strom-batch over 2:200:41234 ${answer}`, "b0");
      const f = path.join(w.env.STROM_CONFIG_DIR!, "archives.json");
      const asked = ((JSON.parse(fs.readFileSync(f, "utf8")) as { pending?: { trouble?: { kind: string }; tasks?: { task: string }[]; choices?: string[] }[] }).pending ?? []).filter((p) => p.trouble);
      assert.deepEqual(asked.map((p) => [p.trouble!.kind, p.choices]), kind ? [[kind, kind === "refused" ? ["manual"] : ["browser", "manual"]]] : []);
      if (kind === "login" || kind === "check") {
        // done by the person: the hour's pause strom kept for it goes with the question
        assert.ok((netState(w).blockedUntil ?? 0) > Date.now());
        await w.ok(["allow", "archive", "genbaza.pl", "--done"], { tty: true });
        assert.ok(!((netState(w).blockedUntil ?? 0) > Date.now()));
      }
    } finally {
      w.cleanup();
    }
  });

for (const status of [401, 403, 429, 451] as const)
  test(`the archive's answer ${status} to an image saved alone and to one of a batch: the same pause, the same question, the same words, the task left the same`, opts, async () => {
    const seen: unknown[] = [];
    for (const alone of [true, false]) {
      const { w } = await research();
      try {
        let said: string | undefined;
        if (alone) {
          await w.ok(["media", "save", "T1", "--image", "3", "--at", PAGE(3)], { env: CLAUDE });
          await hook(w, "navigate", { url: PAGE(3), tabId: 7 }, "n1");
          const one = await hook(w, "javascript_tool", { action: "javascript_exec", text: saveCall("T0001", 3), tabId: 7 }, "j1");
          said = await hookAfter(w, String(one.updatedInput?.text), `strom-result 3:${status}`, "j1");
          // never told to go to that page once more
          const look = await w.ok(["media", "add", "--inbox", "--waiting"], { env: CLAUDE });
          assert.doesNotMatch(look.out, /Navigate to its page once more/u, look.out);
        } else {
          await begun(w);
          const g = await call(w, "b0");
          said = await hookAfter(w, String(g.updatedInput?.text), `strom-batch over 2:200:41234 3:${status} — the archive answered HTTP ${status}`, "b0");
        }
        const hours = ((netState(w).blockedUntil ?? 0) - Date.now()) / 3600_000;
        const f = path.join(w.env.STROM_CONFIG_DIR!, "archives.json");
        const asked = ((JSON.parse(fs.readFileSync(f, "utf8")) as { pending?: { trouble?: { kind: string; status?: number }; tasks?: { task: string }[]; choices?: string[] }[] }).pending ?? []).filter((p) => p.trouble);
        await w.ok(["session", "close", "--summary", "x", "--next", "y"], { env: CLAUDE });
        const t = (await w.ok(["task", "show", "T1", "--json"])).json.task;
        seen.push({
          said: String(said).replace(/\d{1,2}:\d{2}(?::\d{2})?/gu, "…"),
          hours: Math.round(hours),
          asked: asked.map((p) => [p.trouble!.kind, p.trouble!.status, p.choices, p.tasks?.map((x) => x.task)]),
          task: [t.state, t.awaitsPermission?.hosts],
        });
      } finally {
        w.cleanup();
      }
    }
    assert.deepEqual(seen[0], seen[1]);
    const one = seen[0] as { said: string; hours: number; asked: unknown[] };
    assert.match(one.said, /^strom: genbaza\.pl stopped your browser at image 3 .*then tell the user, and go on with other work — never try another way$/u);
    assert.equal(one.hours, status === 429 ? 1 : 24);
    assert.equal(one.asked.length, status === 429 ? 0 : 1);
  });

test("K6.4: the archive's refusal in a batch (HTTP 429) stops everything — the host left alone (the browser too), the slots not used given back, the next call refused; never another way", opts, async () => {
  const { w } = await research();
  try {
    await begun(w);
    const g = await call(w, "b0");
    const plan = batchOf(w).plan!;
    const later = plan.items.filter((x) => x.n > 3).map((x) => x.at);
    const said = await hookAfter(w, String(g.updatedInput?.text), "strom-batch over 2:200:41234 3:429 — image 3: the archive answered HTTP 429", "b0");
    assert.match(String(said), /^strom: genbaza\.pl stopped your browser at image 3 \(image 3: the archive answered HTTP 429\) — .*strom leaves it alone until .*never try another way/u, said);
    const net = netState(w);
    assert.ok((net.blockedUntil ?? 0) > Date.now(), "the host left alone");
    for (const t of later) assert.ok(!net.recent.includes(t), "a slot the batch did not use given back");
    assert.equal(batchOf(w).over?.why, "stop");
    const next = await call(w, "b1");
    assert.equal(next.permissionDecision, "deny");
    assert.match(String(next.permissionDecisionReason), /^strom: (this batch is over — )?genbaza\.pl /u);
    const nav = await hook(w, "navigate", { url: PAGE(4), tabId: 7 }, "n4");
    assert.equal(nav.permissionDecision, "deny", "its pages neither");
  } finally {
    w.cleanup();
  }
});

test("K6.4: a file the batch's script said it saved that never came is held back by the browser — the batch at work in the tab stopped at the next call, what came kept, the person's part said; the slots it left given back", opts, async () => {
  const { w, downloads } = await research();
  try {
    await begun(w);
    const g = await call(w, "b0");
    const text = String(g.updatedInput?.text);
    const plan = batchOf(w).plan!;
    // the script works on (the slots ahead): images 2 and 3 answered saved, only 2's file came
    downloaded(w, downloads, [2]);
    assert.equal(await hookAfter(w, text, "strom-batch working 2:200:41234 3:200:41234 — 2 of 5 so far, the next at 10:31: the same call again in this tab", "b0"), undefined);
    // a while later (past the time a download takes)
    const file = path.join(w.cwd, ".strom", "browser-saves.json");
    const recs = JSON.parse(fs.readFileSync(file, "utf8")) as { n: number; answer?: { at: number } }[];
    fs.writeFileSync(file, JSON.stringify(recs.map((r) => (r.answer ? { ...r, answer: { ...r.answer, at: r.answer.at - 10_000 } } : r))));
    const stop = await call(w, "b1");
    const stopText = String(stop.updatedInput?.text);
    assert.match(stopText, /^\/\* strom-batch T0001 \*\/ await \(async \(\) => \{ const l = window\.__stromBatch; if \(l && !l\.done\) \{ l\.cancel = true;/u, "the script at work stopped by strom");
    const said = await hookAfter(w, stopText, "strom-batch over 2:200:41234 3:200:41234 4:200:41234 — stopped: strom stopped it, what next is said beside this answer", "b1");
    assert.match(String(said), /^strom: Chrome held back the files of images 3 — strom media add --inbox --waiting says how they are tried once more; then go on with other work/u, said);
    const net = netState(w);
    for (const it of plan.items.filter((x) => x.n > 4)) assert.ok(!net.recent.includes(it.at), `the slot of image ${it.n} given back`);
    const next = await call(w, "b2");
    assert.equal(next.permissionDecision, "deny");
    assert.match(String(next.permissionDecisionReason), /Chrome held back the files of images 3/u);
  } finally {
    w.cleanup();
  }
});

test("K6.4: a batch whose last call says all saved, its earlier files never come (Chrome saves one file of a page by itself): over, held back said — never the next batch", opts, async () => {
  const { w, downloads } = await research();
  try {
    await begun(w);
    const g = await call(w, "b0");
    // one call for the whole batch: each image's age as the script said it — only image 2's file came
    downloaded(w, downloads, [2]);
    const said = await hookAfter(w, String(g.updatedInput?.text), "strom-batch over 2:200:41234:24 3:200:41234:18 4:200:41234:12 5:200:41234:6 6:200:41234:0", "b0");
    assert.match(String(said), /^strom: Chrome held back the files of images 3–5 — strom media add --inbox --waiting says how they are tried once more; then go on with other work/u, said);
    assert.equal(batchOf(w).over?.why, "held");
    const next = await call(w, "b1");
    assert.equal(next.permissionDecision, "deny");
    assert.match(String(next.permissionDecisionReason), /Chrome held back the files of images 3–5/u);
    // strom media add --inbox --waiting: the images held back in one line, once allowed one command for them and the
    // batch's images it never came to — never said given, on their way
    // a while later (each image's slot before its answer, as in the tab)
    const file = path.join(w.cwd, ".strom", "browser-saves.json");
    fs.writeFileSync(file, JSON.stringify((JSON.parse(fs.readFileSync(file, "utf8")) as { at: number }[]).map((r) => ({ ...r, at: r.at - 600_000 }))));
    // the first takes image 2's file (just written: its folder is not settled yet, said on the next look)
    await w.ok(["media", "add", "--inbox", "--waiting"], { env: CLAUDE });
    const add = (await w.ok(["media", "add", "--inbox", "--waiting"], { env: CLAUDE })).out;
    const lines = add.split("\n").filter((l) => l.startsWith("⚠ image"));
    assert.equal(lines.length, 1, add);
    assert.match(lines[0]!, /^⚠ images 3–6 of B0001 \(T0001\): .*Once more now: strom media save T0001 --image 3-40 --at "https:\/\/genbaza\.pl\/skan\/4711\?n=\{n\}", what it prints in that tab/u, add);
    assert.doesNotMatch(add, /the script of [^)]*7[^)]* given at/u, add);
  } finally {
    w.cleanup();
  }
});

test("K6.1: the hour's cap of the archive used by other sessions (the shared limiter): no batch — over, when again said, the rest's command; nothing reserved", opts, async () => {
  // "try again at HH:MM" is said so of today alone (another day with its date): a fixed clock, never across midnight
  const clock = fixedClock();
  const { w } = await research(clock.env);
  try {
    await begun(w);
    // the archive's last hour full: other sessions and researches of this computer saved there already
    const file = netFile(w);
    const was = JSON.parse(fs.readFileSync(file, "utf8")) as { recent: number[] };
    const full = Array.from({ length: 200 }, (_, i) => Date.now() - 3_000_000 + i * 15_000);
    fs.writeFileSync(file, JSON.stringify({ ...was, recent: full, last: full.at(-1) }));
    const capped = await call(w, "b0");
    assert.equal(capped.permissionDecision, "deny");
    assert.match(String(capped.permissionDecisionReason), /^strom: this batch is over — genbaza\.pl: .*hourly cap; try again at \d\d:\d\d — go on with other work; the rest, images 2–40, then: strom media save T0001 --image 2-40 --recordset B0001 --at "https:\/\/genbaza\.pl\/skan\/4711\?n=\{n\}"/u);
    assert.equal(batchOf(w).over?.why, "cap");
    assert.equal(batchOf(w).plan, undefined);
    assert.deepEqual(netState(w).recent, full, "nothing reserved past the cap");
  } finally {
    w.cleanup();
    clock.stop();
  }
});

test("K6.4: an image's page that went to another site in its frame (an expired login, a check elsewhere) ends the batch for one at a time now — never the host's frames refused for a month", opts, async () => {
  const { w } = await research();
  try {
    await begun(w);
    const g = await call(w, "b0");
    const said = await hookAfter(w, String(g.updatedInput?.text), "strom-batch over 2:200:41234 3:away — image 3: its page went to https://login.genbaza.example — not the archive's page (a login or a check there?)", "b0");
    assert.match(String(said), /^strom: image 3: its page went to https:\/\/login\.genbaza\.example — not the archive's page \(a login or a check there\?\) — one image at a time for now \(batches again once three came\): strom media save T0001 --image 3-40 --recordset B0001 --at "https:\/\/genbaza\.pl\/skan\/4711\?n=\{n\}" \(then each page by navigate and its call, as it prints; a login or a check there is the user's to pass, never yours\)$/u, said);
    const hosts = (JSON.parse(fs.readFileSync(path.join(w.cwd, ".strom", "browser-batches.json"), "utf8")) as { hosts: Record<string, { frames?: number; problem?: number }> }).hosts;
    assert.equal(hosts["genbaza.pl"]!.frames, undefined, "no month one at a time for one page that went elsewhere");
    assert.ok(hosts["genbaza.pl"]!.problem, "a problem of the host: one at a time until three came");
    assert.equal(batchOf(w).over?.why, "failed");
    // the next save of the rest: one at a time, a trial of three (each page by navigate shows what it asks), then batches again
    const next = await w.ok(["media", "save", "T1", "--image", "3-40", "--at", PAGE("{n}"), "--json"], { env: CLAUDE });
    assert.equal(next.json.batch, undefined);
    assert.equal(next.json.trial, 3);
    assert.deepEqual(next.json.images.map((i: { n: number }) => i.n), [3, 4, 5]);
  } finally {
    w.cleanup();
  }
});

test("K6.2/K6.5: an archive whose pages do not open in a frame of its tab goes one at a time from then on, with no error; --full (as another agent) one at a time, never a batch", opts, async () => {
  const { w } = await research();
  try {
    await begun(w);
    const g = await call(w, "b0");
    const said = await hookAfter(w, String(g.updatedInput?.text), "strom-batch over 2:200:41234 3:frame — image 3: the archive's page does not open in a frame of its own tab", "b0");
    assert.match(String(said), /^strom: genbaza\.pl does not open its pages in a frame of its tab — its images one at a time from now: strom media save T0001 --image 3-40 --recordset B0001 --at "https:\/\/genbaza\.pl\/skan\/4711\?n=\{n\}"/u, said);
    const one = await w.ok(["media", "save", "T1", "--image", "3-40", "--at", PAGE("{n}"), "--json"], { env: CLAUDE });
    assert.equal(one.json.batch, undefined);
    assert.deepEqual(one.json.images.map((i: { n: number }) => i.n), [3, 4, 5, 6, 7, 8, 9, 10, 11, 12], "one at a time, ten a call, no error");
    assert.equal(one.json.rest, "13-40");
    // another agent than Claude Code (Codex: its hook only lets its browser's code go or refuses it) or --full: one at a
    // time, the whole script — never a batch (K6.5; strom's choice: test/unit/browser-batch.test.ts)
    const full = await w.ok(["media", "save", "T1", "--image", "3-9", "--at", PAGE("{n}"), "--full", "--json"], { env: CLAUDE });
    assert.equal(full.json.batch, undefined);
    assert.equal(full.json.images.length, 7);
    assert.ok(full.json.images.every((i: { call?: string }) => i.call === undefined));
    assert.doesNotMatch(String(full.json.script), /strom-batch/u);
  } finally {
    w.cleanup();
  }
});
