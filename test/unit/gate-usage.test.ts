// The claude-usage gate around the week's reset: a new week starts at once (the number grows with the week gone), what
// is left at the end of the week is spent when it holds a session, and a wait never goes past the reset. Once it waited
// for want of points in hand it goes again only with a reserve more, so sessions run in a row.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const GATE = path.join(import.meta.dirname, "..", "..", "assets", "plugins", "gates", "claude-usage", "gate.ts");
const H = 3_600_000;
const DAY = 24 * H;
const WEEK = 7 * DAY;

type Said = { code: number | null; reason: string; until?: number; watch?: { kind: string; finish: number } };

/**
 * The gate asked with what the agent said a minute ago: the week `used` %, its reset `resetIn` ms from now. Asked as
 * strom asks it (`dir`: its folder, STROM_GATE) it remembers there; else it remembers nothing.
 */
function ask(args: string[], used: number, resetIn: number, o: { lang?: string; session?: number; dir?: string } = {}): Said & { now: number; resets: number } {
  const now = Date.now();
  const resets = now + resetIn;
  const at = new Date(now - 60_000).toISOString();
  const limits = [
    { kind: "five_hour", used: (o.session ?? 10) / 100, resetsAt: new Date(now + 2 * H).toISOString(), at },
    { kind: "seven_day", used: used / 100, resetsAt: new Date(resets).toISOString(), at },
  ];
  // no PATH: `claude -p /usage` is never what it reads here (it would stop the gate)
  const r = spawnSync(process.execPath, [GATE, ...args], {
    encoding: "utf8",
    ...(o.dir ? { cwd: o.dir } : {}),
    env: { PATH: "", STROM_LANG: o.lang ?? "en", STROM_AGENT: "claude", STROM_AGENT_LIMITS: JSON.stringify(limits), ...(o.dir ? { STROM_GATE: "claude-usage" } : {}) },
  });
  const said = JSON.parse(r.stdout.trim().split("\n").pop()!) as { reason: string; until?: string; watch?: { kind: string; finish: number } };
  return { code: r.status, reason: said.reason, ...(said.until ? { until: Date.parse(said.until) } : {}), ...(said.watch ? { watch: said.watch } : {}), now, resets };
}

test("claude-usage right after the reset: a session starts at once, and the first day never spends the week", () => {
  // the reset this moment: 0 % gone, 0 % used — no day of waiting for 15 % of the week to pass
  const fresh = ask(["15"], 0, WEEK);
  assert.equal(fresh.code, 0, fresh.reason);
  assert.match(fresh.reason, /^week 0 % used, at most 2 % allowed by now \(the first 2 % of the week right after its reset\); weekly reset in 7\.0 days$/);
  // the first few sessions in a row: under 2 points used a session starts whatever is gone (2026-11-26: 1 % used
  // 21 minutes in waited four hours)
  const first = ask(["10"], 1, WEEK - 21 * 60_000);
  assert.equal(first.code, 0, first.reason);
  assert.match(first.reason, /^week 1 % used, at most 2 % allowed by now \(the first 2 % of the week right after its reset\); /);
  assert.equal(ask(["15"], 1.9, WEEK - H / 2).code, 0);
  // from 2 points on the pace: half an hour in it waits only until half the week gone (and its share of the reserve:
  // 17/15 of it) catches up — hours, never a day
  const little = ask(["15"], 2, WEEK - H / 2);
  assert.equal(little.code, 1, little.reason);
  assert.match(little.reason, /^week 2 % used, at most 0 % allowed by now \(half the 0 % of the week gone, early in the week, less 1 more after a wait\)/);
  assert.ok(little.until! - little.now < 8 * H, `${(little.until! - little.now) / H} h`);
  assert.ok(Math.abs(little.until! - (little.resets - WEEK + (2 / (1 - 17 / 30) / 100) * WEEK)) < 1000);
  // with a smaller number the number: at 1, under 1 point
  assert.equal(ask(["1"], 0.5, WEEK - H / 2).code, 0);
  assert.equal(ask(["1"], 1, WEEK - H / 2).code, 1);
  // a day gone (≈ 14.3 %): at most half of it may be used — 7 % goes, 8 % waits
  assert.equal(ask(["15"], 7, WEEK - DAY).code, 0);
  const day = ask(["15"], 8, WEEK - DAY);
  assert.equal(day.code, 1);
  // one number to compare the use with: the most it may be by now, and how that is counted (half of 14.3 less the
  // reserve's share, 0.95: 6.2)
  assert.match(day.reason, /^week 8 % used, at most 6 % allowed by now \(half the 14 % of the week gone, early in the week, less 1 more after a wait\) — then several sessions in a row; weekly reset in 6\.0 days$/);
  assert.ok(Math.abs(day.until! - (day.resets - WEEK + (8 / (1 - 17 / 30) / 100) * WEEK)) < 1000, "until 18.5 % of the week is gone");
  // from 2·n % gone on, the full number: 30 % gone, 15 used = 15 in hand
  assert.equal(ask(["15"], 15, WEEK * 0.7 - 60_000).code, 0);
  const full = ask(["15"], 16, WEEK * 0.7 - 60_000);
  assert.equal(full.code, 1);
  assert.match(full.reason, /\(30 % of the week gone, less 15, less 2 more after a wait\) — then/, "no word of the week's start once the full number holds");
  // with no number: no faster than the week, as before
  assert.equal(ask([], 0, WEEK).code, 0);
  assert.equal(ask([], 1, WEEK - H).code, 1);
});

test("claude-usage in the middle of the week: the number in hand as before", () => {
  // 3 of 7 days gone (~42.9 %)
  const go = ask(["10"], 30, 4 * DAY);
  assert.equal(go.code, 0);
  assert.match(go.reason, /^week 30 % used, at most 32 % allowed by now \(42 % of the week gone, less 10\); weekly reset in 4\.0 days$/);
  const ahead = ask(["20"], 30, 4 * DAY);
  assert.equal(ahead.code, 1);
  assert.ok(Math.abs(ahead.until! - (ahead.resets - WEEK + 0.52 * WEEK)) < 1000, "until 30 + 20 + the reserve 2 = 52 % of the week is gone");
  assert.equal(ask([], 60, 4 * DAY).code, 1, "used past the week gone: it waits, with no number too");
});

test("claude-usage before the reset: what is left goes when it holds a session; else until the reset, never past it", () => {
  // 1.7 h to the reset, 15 % of the week unused: it would be gone with the reset — a session starts
  const left = ask(["15"], 85, 1.7 * H);
  assert.equal(left.code, 0, left.reason);
  assert.equal(left.reason, "week 85 % used, weekly reset in 1.7 h — the 15 % left is enough for a session");
  // too little left for a session: it waits for the reset itself (and a minute), not a day of the new week
  const none = ask(["15"], 95, 1.7 * H);
  assert.equal(none.code, 1);
  assert.equal(none.reason, "week 95 % used, at most 81 % allowed by now (98 % of the week gone, less 15, less 2 more after a wait) — until the weekly reset in 1.7 h");
  assert.ok(Math.abs(none.until! - (none.resets + 60_000)) < 1000, `${(none.until! - none.resets) / 60_000} min after the reset`);
  // the cap is the end of the week's room: 88 % of a cap of 95 holds no session
  const capped = ask(["15", "--cap", "95"], 88, 1.7 * H);
  assert.equal(capped.code, 1, capped.reason);
  assert.ok(Math.abs(capped.until! - (capped.resets + 60_000)) < 1000);
  // days before the reset, the week far ahead: never past the reset (before: the reset + n % of the new week)
  const far = ask(["14"], 95, 4 * DAY);
  assert.equal(far.code, 1);
  assert.ok(Math.abs(far.until! - (far.resets + 60_000)) < 1000);
  assert.match(far.reason, / — until the weekly reset in 4\.0 days$/);
  // with room for a session left: until the week's last two hours
  const room = ask(["14"], 88, 4 * DAY);
  assert.equal(room.code, 1);
  assert.ok(Math.abs(room.until! - (room.resets - 2 * H)) < 1000);
  assert.match(room.reason, / — until the last 2 h before the weekly reset in 4\.0 days$/);
  // the week caught up (with the reserve) before its end: until then
  const caught = ask(["10"], 50, 3 * DAY);
  assert.equal(caught.code, 1);
  assert.ok(Math.abs(caught.until! - (caught.resets - WEEK + 0.62 * WEEK)) < 1000);
  assert.ok(caught.until! < caught.resets);
});

test("claude-usage says when the week resets — in the research language — and a used-up session waits for its own reset", () => {
  assert.equal(ask(["15"], 85, 1.7 * H, { lang: "cs" }).reason, "týden: využito 85 %, obnoví se za 1,7 h — zbylých 15 % stačí na sezení");
  assert.equal(ask(["15"], 0, WEEK, { lang: "cs" }).reason, "týden: využito 0 %, teď dovoleno nejvýš 2 % (prvních 2 % týdne hned po obnovení); týden se obnoví za 7,0 dne");
  assert.equal(ask(["15"], 95, 1.7 * H, { lang: "de" }).reason, "Woche: 95 % genutzt, jetzt höchstens 81 % erlaubt (98 % der Woche vergangen, minus 15, nach einer Wartezeit noch minus 2) — bis zum Wochen-Reset in 1,7 h");
  assert.equal(ask(["10"], 30, 4 * DAY, { lang: "pl" }).reason, "tydzień: wykorzystano 30 %, teraz dozwolone najwyżej 32 % (upłynęło 42 % tygodnia, minus 10); tydzień odnowi się za 4,0 dni");
  // no number: no faster than the week goes, and nothing of a number in the words
  assert.match(ask([], 30, 4 * DAY).reason, /^week 30 % used, at most 42 % allowed by now \(42 % of the week gone\); /);
  assert.match(ask(["10"], 30, 30 * H, { lang: "de" }).reason, /; Wochen-Reset in 30,0 h$/);
  const session = ask(["10"], 30, 4 * DAY, { session: 100 });
  assert.equal(session.code, 1);
  assert.equal(session.reason, "the session is used up — until it resets; weekly reset in 4.0 days");
  assert.ok(Math.abs(session.until! - (session.now + 2 * H + 60_000)) < 1000);
});

test("claude-usage waits for a reserve once it waited, then goes until fewer than the number are in hand", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-gate-hold-"));
  try {
    // 4 of 7 days gone: the full number; `inHand` points behind the week gone (a hair more: the clock only adds)
    const gone = (4 / 7) * 100;
    const at = (inHand: number, lang?: string) => ask(["15"], gone - inHand - 0.001, 3 * DAY, { dir, ...(lang ? { lang } : {}) });
    // asked for the first time with enough in hand: it goes, and remembers nothing
    assert.equal(at(16).code, 0);
    assert.deepEqual(fs.readdirSync(dir), []);
    // 14 → 15 → 16 → 17 → 16 → 15 → 14: wait, wait, wait, go, go, go, wait — never one session after each wait
    const said = [14, 15, 16, 17, 16, 15, 14].map((n) => at(n));
    assert.deepEqual(
      said.map((s) => (s.code === 0 ? "go" : s.code === 1 ? "wait" : s.code)),
      ["wait", "wait", "wait", "go", "go", "go", "wait"],
      said.map((s) => s.reason).join("\n"),
    );
    // the waits say what they wait for, and wait until it is there: 15 + 2 in hand
    assert.match(said[0]!.reason, /^week 43 % used, at most 40 % allowed by now \(57 % of the week gone, less 15, less 2 more after a wait\) — then several sessions in a row; weekly reset in 3\.0 days$/);
    // 16 in hand, under the reserve: 41.1 % used against 40.1 % allowed — the use shown above the allowed share
    assert.match(said[2]!.reason, /^week 41 % used, at most 40 % allowed by now \(57 % of the week gone, less 15, less 2 more after a wait\)/);
    // the go after the wait counts the reserve; the next ones the number alone, until fewer are in hand
    assert.match(said[3]!.reason, /^week 40 % used, at most 40 % allowed by now \(57 % of the week gone, less 15, less 2 more after a wait\); weekly reset/);
    assert.match(said[4]!.reason, /^week 41 % used, at most 42 % allowed by now \(57 % of the week gone, less 15\); weekly reset/);
    for (const s of [said[0]!, said[6]!]) assert.ok(Math.abs(s.until! - (s.now + (2.999 / 100) * WEEK)) < 2000, `${(s.until! - s.now) / H} h`);
    assert.match(at(15, "cs").reason, /^týden: využito 42 %, teď dovoleno nejvýš 40 % \(uplynulo 57 % týdne, minus 15, po čekání ještě minus 2\) — pak víc sezení za sebou; týden se obnoví za 3,0 dne$/);
    assert.match(at(15, "de").reason, /^Woche: 42 % genutzt, jetzt höchstens 40 % erlaubt \(57 % der Woche vergangen, minus 15, nach einer Wartezeit noch minus 2\) — dann mehrere Sitzungen am Stück; Wochen-Reset in 3,0 Tagen$/);
    // what it remembers is the week it waits in: a week that reset holds nothing back
    const hold = JSON.parse(fs.readFileSync(path.join(dir, "hold.json"), "utf8")) as { week: string };
    assert.ok(Math.abs(Date.parse(hold.week) - (Date.now() + 3 * DAY)) < 60_000, hold.week);
    fs.writeFileSync(path.join(dir, "hold.json"), JSON.stringify({ week: new Date(Date.now() + 3 * DAY - WEEK).toISOString() }));
    assert.equal(at(15).code, 0, "the last week's wait does not hold this one");
    assert.equal(fs.existsSync(path.join(dir, "hold.json")), false, "a go forgets it");
    // what it cannot read is no wait (a broken file): as if asked for the first time
    fs.writeFileSync(path.join(dir, "hold.json"), "{");
    assert.equal(at(15).code, 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("claude-usage asked outside strom (no STROM_GATE) remembers nothing, wherever it runs", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-gate-free-"));
  try {
    const r = spawnSync(process.execPath, [GATE, "15"], {
      cwd: dir,
      encoding: "utf8",
      env: { PATH: "", STROM_AGENT: "claude", STROM_AGENT_LIMITS: JSON.stringify([{ kind: "seven_day", used: 0.5, resetsAt: new Date(Date.now() + 3 * DAY).toISOString(), at: new Date().toISOString() }]) },
    });
    assert.equal(r.status, 1, r.stdout);
    assert.deepEqual(fs.readdirSync(dir), []);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("claude-usage with a cap: a session at work is asked to finish at the cap, not only near the week's end", () => {
  assert.deepEqual(ask(["15", "--cap", "50"], 20, 3 * DAY).watch, { kind: "seven_day", finish: 0.5 });
  assert.deepEqual(ask(["--cap", "95"], 20, 3 * DAY).watch, { kind: "seven_day", finish: 0.95 });
  // a cap of 100: near the week's end, as before
  assert.deepEqual(ask(["15", "--cap", "100"], 20, 3 * DAY).watch, { kind: "seven_day", finish: 0.99 });
  // no cap: nothing to watch
  assert.equal(ask(["15"], 20, 3 * DAY).watch, undefined);
});

test("claude-usage early in the week: half the day's share from 8 on, with less its share less the number", () => {
  // a day gone (≈ 14.3 %): at 8 the need is half of it (7.1) — 7 % goes, 8 % waits
  assert.equal(ask(["8"], 7, WEEK - DAY).code, 0);
  assert.equal(ask(["8"], 8, WEEK - DAY).code, 1);
  // at 5 the full number from 10 % gone on: 9 % used goes (≈ 5.3 in hand), more than half the day's share
  assert.equal(ask(["5"], 9, WEEK - DAY).code, 0);
  // at 0 the whole share: 14 % goes
  assert.equal(ask(["0"], 14, WEEK - DAY).code, 0);
});
