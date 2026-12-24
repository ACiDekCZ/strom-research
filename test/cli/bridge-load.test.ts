// A large research held a whole core of its bridge and answered in tens of seconds while five agents wrote (found
// 2026-12-24): what is read again after each commit is read once now — and every answer stays exactly as it was. Each
// test compares it with the plain way: the same thing worked out anew, or by the rule as it stood before.

import { mock, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { HistoryCache } from "../../src/core/live.ts";
import { StatusKeeper } from "../../src/core/livestatus.ts";
import { opsLogs, opsLogsOf } from "../../src/core/opslog.ts";
import { treeFinds } from "../../src/core/phone-finds.ts";
import { Tree } from "../../src/core/tree.ts";
import { waitingFor } from "../../src/core/waiting.ts";
import { widgetTree } from "../../src/core/widget.ts";

const opts = { skip: !hasGit };
const AGENT = { env: { AI_AGENT: "1" } };
const git = (cwd: string, args: string[]) => spawnSync("git", args, { cwd, encoding: "utf8" }).stdout.trim();

test("/log of a period: the same as read anew, git asked only of the commits not known — after new ones, a narrower and an older period, commits in a session and out of it", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["person", "add", "Kryštof /Lhoták/", "--sex", "M"]);
    await w.ok(["task", "add", "Křest Kryštofa", "--level", "locate", "--where", "Lhota", "--why", "a", "--done-when", "b", "--about", "P1"]);
    const cache = new HistoryCache(w.cwd);
    const both = (p: { since?: string; until?: string }) => {
      const h = git(w.cwd, ["rev-parse", "HEAD"]);
      const got = cache.period(Tree.open(w.cwd, w.env), h, p);
      const read = cache.read;
      assert.deepEqual(got, new HistoryCache(w.cwd).period(Tree.open(w.cwd, w.env), h, p));
      return { got, read };
    };
    const since = new Date(Date.now() - 3_600_000).toISOString();
    const first = both({ since });
    assert.equal(first.read, first.got.entries.length, "read once");
    assert.equal(both({ since }).read, 0, "nothing new: git is asked about no commit");

    await w.ok(["session", "start", "T1"]);
    await w.ok(["note", "add", "P1", "Ткач, 東京 — poznámka"]);
    await w.ok(["session", "close", "--continue", "--summary", "nic", "--next", "dál"]);
    await w.ok(["person", "add", "Žofie /Lhotáková/", "--sex", "F"]);
    const next = both({ since });
    assert.equal(next.read, next.got.entries.length - first.got.entries.length, "only the new ones");
    assert.ok(next.got.entries.some((e) => e.task?.startsWith("T0001")), "a commit of the session names its task");
    const edge = next.got.entries[2]!.at;
    assert.equal(both({ since, until: edge }).read, 0);
    assert.equal(both({ since: edge }).read, 0);
    assert.deepEqual(both({ since: "2001-01-01T00:00:00Z", until: "2001-01-02T00:00:00Z" }).got.entries, [], "a period with no commit");

    // the history written anew: what was taken off is in it no more
    spawnSync("git", ["reset", "--hard", "-q", "HEAD~2"], { cwd: w.cwd });
    await w.ok(["person", "add", "Matěj /Lhoták/", "--sex", "M"]);
    assert.equal(both({ since }).read, 1);
  } finally {
    w.cleanup();
  }
});

test("the operation logs in the order they were always in: by day, then time, whoever wrote them; those of one session by their name alone", () => {
  const data = fs.mkdtempSync(path.join(os.tmpdir(), "strom-opslog-"));
  try {
    const files = [
      "N0001.jsonl", "user-2026-09.jsonl", "notes.txt",
      "2026-10/02/N0002.101500123-ab12.jsonl", "2026-10/02/N0010.101500122-ff00.jsonl", "2026-10/02/user-2026-10.091500000-0a0b.jsonl", "2026-10/02/N0002.101500123-AB13.jsonl",
      "2026-10/02/N0002.101500123-ab1.jsonl", "2026-10/11/N0002.000000001-9f.jsonl", "2026-10/11/N0002.0-9.jsonl", "2026-11/01/N00021.120000000-1a.jsonl", "2026-11/01/N0002.120000000-1b.jsonl",
      "2026-11/01/žofie.120000000-1c.jsonl", "2026-11/01/N0002.tmp", "2026-11/x1/N0002.1-1.jsonl", "jiné/01/N0002.1-1.jsonl",
    ];
    for (const f of files) {
      fs.mkdirSync(path.dirname(path.join(data, "ops", f)), { recursive: true });
      fs.writeFileSync(path.join(data, "ops", f), "");
    }
    // the rule as it stood: all of them, sorted by the day's folder and the time in the name
    const list = (d: string) => fs.readdirSync(d).sort();
    const dir = path.join(data, "ops");
    const daily = list(dir).filter((n) => /^\d{4}-\d{2}$/u.test(n)).flatMap((m) => list(path.join(dir, m)).filter((n) => /^\d{2}$/u.test(n)).flatMap((d) => list(path.join(dir, m, d)).filter((n) => n.endsWith(".jsonl")).map((n) => path.join(dir, m, d, n))));
    const when = (f: string) => path.basename(f).split(".").at(-2) ?? "";
    daily.sort((a, b) => path.dirname(a).localeCompare(path.dirname(b)) || when(a).localeCompare(when(b)));
    const all = [...list(dir).filter((n) => n.endsWith(".jsonl")).map((n) => path.join(dir, n)), ...daily];
    assert.equal(all.length, 12);
    assert.deepEqual(opsLogs(data), all);
    for (const name of ["N0002", "N0001", "user-2026-10", "žofie", "N9"])
      assert.deepEqual(opsLogsOf(data, name), all.filter((f) => path.basename(f) === `${name}.jsonl` || path.basename(f).startsWith(`${name}.`)), name);
    assert.deepEqual(opsLogs(path.join(data, "none")), []);
  } finally {
    fs.rmSync(data, { recursive: true, force: true });
  }
});

test("finds: the logs of days long over are read once, those of today at each commit — every find there, a day's log that came later (another computer's) too", { skip: !hasGit || process.platform === "win32" }, async () => {
  const w = new World();
  const day = (d: number) => fixedClock(new Date(2026, 10, d, 12, 0, 0).getTime());
  let clock = day(10);
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["person", "add", "Kryštof /Lhoták/", "--sex", "M"], AGENT);
    clock.stop();
    clock = day(16);
    await w.ok(["person", "add", "Žofie /Lhotáková/", "--sex", "F"], AGENT);
    const since = new Date(2026, 10, 9).toISOString();
    const titles = () => treeFinds(w.cwd, w.env, since).groups.map((g) => g.title).sort();
    assert.equal(titles().length, 2);
    const stat = mock.method(fs, "statSync");
    let stats: string[] = [];
    try {
      await w.ok(["person", "add", "Matěj /Lhoták/", "--sex", "M"], AGENT);
      stat.mock.resetCalls();
      assert.equal(titles().length, 3, "the new one beside those before");
      stats = stat.mock.calls.map((c) => String(c.arguments[0]));
    } finally {
      stat.mock.restore();
    }
    const looked = stats.filter((f) => f.includes(`${path.sep}ops${path.sep}`));
    assert.ok(!looked.some((f) => f.includes(`${path.sep}2026-11${path.sep}10${path.sep}`)), looked.join("\n"));
    assert.ok(looked.some((f) => f.includes(`${path.sep}2026-11${path.sep}16${path.sep}`)), "today's are looked at");
    // a log of a day over that was not there before
    const old = path.join(w.cwd, "data", "ops", "2026-11", "10");
    const today = path.join(w.cwd, "data", "ops", "2026-11", "16");
    const log = fs.readdirSync(today).sort().at(-1)!;
    fs.renameSync(path.join(today, log), path.join(old, log));
    spawnSync("git", ["-c", "user.name=T", "-c", "user.email=t@example.org", "commit", "-qam", "moved", "--no-verify"], { cwd: w.cwd });
    assert.equal(titles().length, 3);
  } finally {
    clock.stop();
    w.cleanup();
  }
});

test("the widget counts what waits the same whether the overview was worked out now or kept", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["research", "new", "Předci Kryštofa Lhotáka", "--new-person", "Kryštof /Lhoták/", "--sex", "M"]);
    for (const n of [1, 2, 3]) {
      await w.ok(["task", "add", `Opis zápisu ${n}`, "--level", "locate", "--where", "Lhota", "--why", "otec", "--done-when", "opis", "--about", "P1"]);
      await w.ok(["task", "wait", `T${n}`, "--on", `Odpověď farnosti ${n}`]);
    }
    const waits = (o: { running: boolean }) => widgetTree(w.cwd, w.env, o)!.pending;
    const now = waits({ running: true });
    const listed = waitingFor(Tree.open(w.cwd, w.env), { stories: true });
    assert.equal(now.count, listed.filter((x) => x.item.phase === "todo").length);
    assert.ok(now.count >= 1);
    assert.deepEqual(waits({ running: true }), now, "the overview kept: worked out by itself");
    await w.ok(["task", "wait", "T1", "--kind", "letter", "--to", "Archiv ze Lhoty", "--on", "Odpověď archivu."]);
    await w.ok(["task", "sent", "T1"]);
    assert.equal(waits({ running: true }).count, now.count - 1);
  } finally {
    w.cleanup();
  }
});

test("the bridge ended while its thread made /log: nothing worked out on the bridge's own thread, for nobody; a thread that fails before is stood in for", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "strom-log-end-"));
  try {
    const made = { here: 0 };
    const keeper = () =>
      new StatusKeeper({
        root,
        env: {},
        stateNow: () => "",
        inline: () => assert.fail("no /status asked"),
        logHere: () => ((made.here += 1), "[]"),
        note: () => {},
      });
    const ending = keeper();
    const asked = ending.log("0".repeat(40), { since: "2026-11-01T00:00:00Z" });
    const same = ending.log("0".repeat(40), { since: "2026-11-01T00:00:00Z" });
    ending.end();
    await assert.rejects(asked);
    await assert.rejects(same);
    assert.equal(made.here, 0);
    // (no research there: the thread cannot make it)
    const failing = keeper();
    assert.equal(await failing.log("0".repeat(40)), "[]");
    assert.equal(made.here, 1);
    failing.end();
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
