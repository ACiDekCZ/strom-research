// The agent's browser at a person's pace (1129): the images of an archive only a person's browser goes to, saved by the
// agent itself — at least BROWSER_PACE's pause apart with a random part on top, at most so many in a row and then a
// pause, at most so many an hour to the archive (the limiter's shared state: every session and research of this
// computer). Never faster than the archive's own pace, never more an hour than its own cap; the person's own for one
// archive in place of the default. A fixed clock throughout.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { BROWSER_JITTER, BROWSER_PACE, burstFree, hostPace, reserveSlots, setOwnPace } from "../../src/core/net.ts";
import { parseBrowserPace } from "../../src/core/terms.ts";
import { browserWaitSaid, chosenBrowser } from "../../src/core/browserwait.ts";
import { browserRules } from "../../src/brief/brief.ts";

const T0 = Date.parse("2026-11-29T10:00:00.000Z");
const JITTERED = { ...BROWSER_PACE, jitterMs: Math.round(BROWSER_PACE.minIntervalMs * BROWSER_JITTER) };
const dir = () => fs.mkdtempSync(path.join(os.tmpdir(), "strom-browser-pace-"));

test("the default: 5 s apart, 20 in a row and then 3 minutes, 120 an hour — named once", () => {
  assert.deepEqual(BROWSER_PACE, { minIntervalMs: 5_000, perHour: 120, burst: 20, burstPauseMs: 180_000 });
  assert.equal(BROWSER_JITTER, 0.4);
});

test("a range reserved at a person's pace: each pause 5–7 s, after 20 in a row a pause of 3 minutes, never more than the hour holds", () => {
  const d = dir();
  try {
    const times = reserveSlots(d, "www.lhota-archiv.example", undefined, 30, { now: () => T0, human: JITTERED });
    assert.ok(times.length >= 21, `${times.length} slots`);
    for (let i = 1; i < 20; i++) {
      const gap = times[i]! - times[i - 1]!;
      assert.ok(gap >= 5_000 && gap <= 7_000, `gap ${i}: ${gap} ms`);
    }
    assert.ok(times[20]! - times[19]! >= 180_000, `the 21st after a pause: ${times[20]! - times[19]!} ms`);
    // the hour full: 120 at most, whatever is asked, across calls
    const more = reserveSlots(d, "www.lhota-archiv.example", undefined, 500, { now: () => T0, human: { ...JITTERED, burst: 0 } });
    assert.ok(times.length + more.length <= 120, `${times.length + more.length} in the hour`);
  } finally {
    fs.rmSync(d, { recursive: true, force: true });
  }
});

test("a run ends at a pause as long as the burst's: what came before it counts no more", () => {
  const pace = { minIntervalMs: 5_000, perHour: 120, burst: 3, burstPauseMs: 60_000 };
  assert.equal(burstFree([T0, T0 + 5_000], pace), 0, "two of three");
  assert.equal(burstFree([T0, T0 + 5_000, T0 + 10_000], pace), T0 + 70_000, "three in a row: the pause after the last");
  assert.equal(burstFree([T0, T0 + 5_000, T0 + 70_000, T0 + 75_000], pace), 0, "a new run after the pause");
  assert.equal(burstFree([T0 + 10_000, T0, T0 + 5_000], pace), T0 + 70_000, "in any order");
  assert.equal(burstFree([T0, T0 + 5_000, T0 + 10_000], { ...pace, burst: 0 }), 0, "no burst: no pause");
});

test("never faster than the archive's pace, never more an hour than its cap; the person's own for one archive first", () => {
  const s = { recent: [] as number[] };
  const slow = hostPace(s, { minIntervalMs: 8_000, perHour: 60, source: "the archive's terms" }, JITTERED);
  assert.equal(slow.minIntervalMs, 8_000, "the archive's pause");
  assert.equal(slow.perHour, 60, "the archive's cap");
  assert.equal(slow.burst, 20);
  const own = hostPace({ recent: [], own: { minIntervalMs: 9_000, perHour: 200, burst: 10, burstPauseMs: 300_000, at: "" } }, { perHour: 100, source: "x" }, JITTERED);
  assert.deepEqual([own.minIntervalMs, own.perHour, own.burst, own.burstPauseMs], [9_000, 100, 10, 300_000], "the person's own, the archive's cap still the ceiling");
  const none = hostPace({ recent: [], own: { burst: 0, at: "" } }, undefined, JITTERED);
  assert.equal(none.burst, undefined, "none in a row for that archive");
  // kept in the shared state of the host, per archive
  const d = dir();
  try {
    const st = setOwnPace(d, "www.lhota-archiv.example", { burst: 5, burstPauseMs: 120_000 });
    assert.deepEqual([st.own?.burst, st.own?.burstPauseMs], [5, 120_000]);
    const t = reserveSlots(d, "www.lhota-archiv.example", undefined, 7, { now: () => T0, human: JITTERED });
    assert.ok(t[5]! - t[4]! >= 120_000, "that archive's own pause after its 5");
    const other = reserveSlots(d, "matriky.lhota.example", undefined, 7, { now: () => T0, human: JITTERED });
    assert.ok(other.length === 7 && other[6]! - other[0]! < 60_000, "another archive counted apart");
  } finally {
    fs.rmSync(d, { recursive: true, force: true });
  }
});

test("browser.pace as written: seconds and an hour, the run and its pause if given", () => {
  assert.deepEqual(parseBrowserPace("5 120"), { minIntervalMs: 5_000, perHour: 120, burst: 20, burstPauseMs: 180_000 });
  assert.deepEqual(parseBrowserPace("8 60 10 300"), { minIntervalMs: 8_000, perHour: 60, burst: 10, burstPauseMs: 300_000 });
  assert.deepEqual(parseBrowserPace("5 120 0 0"), { minIntervalMs: 5_000, perHour: 120 }, "0 in a row: none");
  assert.equal(parseBrowserPace("5"), undefined);
  assert.equal(parseBrowserPace("5 120 20"), undefined);
  assert.equal(parseBrowserPace("5 120 20 0.5"), undefined, "a pause under a second");
});

test("the person's choice of a browser: the same name, folded (diacritics, NFD, another script), or the one name it holds", () => {
  const names = ["Chrome (Lhoták)", "Chrome (kancelář)", "Chrome (Лгота)"];
  assert.equal(chosenBrowser(names, "chrome (lhotak)"), "Chrome (Lhoták)");
  assert.equal(chosenBrowser(names, "Chrome (kancelář)".normalize("NFD")), "Chrome (kancelář)");
  assert.equal(chosenBrowser(names, "Лгота"), "Chrome (Лгота)");
  assert.equal(chosenBrowser(names, "Chrome"), undefined, "every one of them: none chosen");
  assert.equal(chosenBrowser(names, "Firefox"), undefined);
  assert.match(browserWaitSaid("en", ["A", "B"]), /^Which browser is the agent to use: A \/ B\?/);
  assert.match(browserWaitSaid("cs", ["A", "B"]), /^Který prohlížeč má agent používat: A \/ B\?/);
  assert.match(browserWaitSaid("de"), /keiner verbunden/);
});

test("the brief's browser rules alone: the person's choice first; two of another computer — their question; none — a wait for the browser, never images by hand", () => {
  const alone = browserRules(["www.lhota-archiv.example"], true, "T0003");
  assert.match(alone, /strom task wait T0003 --browser "<name>\|<name>"/);
  assert.match(alone, /No browser connected: strom task wait T0003 --browser none/);
  assert.doesNotMatch(alone, /no browser of this computer is connected/);
  const chosen = browserRules(["www.lhota-archiv.example"], true, "T0003", "Chrome (Lhoták)");
  assert.match(chosen, /select_browser — "Chrome \(Lhoták\)" \(the person's choice for this computer\), else onThisComputer/);
  const talk = browserRules(["www.lhota-archiv.example"], false, "T0003", "Chrome (Lhoták)");
  assert.match(talk, /select_browser "Chrome \(Lhoták\)" \(the person's choice for this computer\) if listed, else ask the user which/);
});
