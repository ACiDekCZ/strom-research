// The limiter for the agent's browser (strom media save, its batches): a person's pace whatever the host's own, and
// what stopped the browser at an archive (its check, a login, a refusal) leaves the host alone. Kept from the tests of
// the range of images through a viewer (spec 132, gone: batches of spec 155 save the images).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const START = Date.parse("2026-11-10T09:30:00Z");

test("the limiter: slots through the browser never faster than a person's pace (10 s, 120 an hour), a host's own faster pace notwithstanding; what stopped the browser leaves the host alone", async () => {
  const { browserStopped, HUMAN_PACE, reserveSlots } = await import("../../src/core/net.ts");
  const { hostBlocked } = await import("../../src/core/webgate.ts");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-browser-net-"));
  try {
    // the person's own pace for the host, faster than a person's: the browser keeps to 10 s all the same
    fs.writeFileSync(path.join(dir, "archive.example.json"), JSON.stringify({ recent: [], own: { minIntervalMs: 2000, perHour: 1000 } }));
    const asked = { ...HUMAN_PACE, source: "a person's pace (strom media save)" };
    const first = reserveSlots(dir, "archive.example", asked, 5, { human: HUMAN_PACE, now: () => START });
    assert.equal(first.length, 5);
    for (let i = 1; i < first.length; i++) assert.ok(first[i]! - first[i - 1]! >= 10_000, `${first[i]! - first[i - 1]!} ms`);
    const second = reserveSlots(dir, "archive.example", asked, 5, { human: HUMAN_PACE, now: () => START + 1000 });
    assert.ok(second[0]! >= first.at(-1)! + 10_000, "a second batch after the first");

    // a check whether a person is there, a login, busy, slow down: an hour; a refusal: a day
    for (const [host, what, hours] of [["a.example", "check", 1], ["b.example", "login", 1], ["c.example", 503, 1], ["d.example", 429, 1], ["e.example", 403, 24], ["f.example", 451, 24]] as const) {
      const said = browserStopped(dir, host, what, () => START);
      assert.match(said, /— strom leaves it alone until /u);
      assert.equal(hostBlocked(dir, host, START)!.until, START + hours * 3600_000, `${host} ${what}`);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
