// The frames of people and houses a reader of a sort writes (spec 199): as strom reads them (frame: head x y w h high),
// as proposals of a photo (each its own ID, a part's own fractions made the whole's, one said twice kept once), and a
// house as a link. Also on a reader's stored report of public photos (test/fixtures/regions/reader-frames.md).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { parseFrame, parseLink, parseSortReport } from "../../src/core/sort.ts";
import { framesRead, sortFrames } from "../../src/core/regions.ts";

const none = { get: () => undefined } as unknown as Parameters<typeof sortFrames>[0];

test("a frame as a reader writes it", () => {
  assert.deepEqual(parseFrame("head 0.31 0.12 0.06 0.08 high"), { x: 0.31, y: 0.12, w: 0.06, h: 0.08, kind: "person", confidence: "high" });
  assert.deepEqual(parseFrame("house 0.05 0.02 0.60 0.55 low A1"), { x: 0.05, y: 0.02, w: 0.6, h: 0.55, kind: "house", confidence: "low", house: "A0001" });
  assert.deepEqual(parseFrame("head: 0,31 0,12 0,06 0,08 high"), { x: 0.31, y: 0.12, w: 0.06, h: 0.08, kind: "person", confidence: "high" });
  // how sure not said: low, never more than the reader said
  assert.equal(parseFrame("head 0 0 1 1")?.confidence, "low");
  // a person is never read off a frame
  assert.equal("house" in parseFrame("head 0.1 0.1 0.1 0.1 high P0001")!, false);
  for (const bad of ["", "head", "head 0.1 0.2 0.3", "head 0.1 0.2 0.3 0.4 0.5", "tree 0.1 0.2 0.3 0.4 high", "head 10% 20% 5% 5%", "head 310 120 60 80 high"]) assert.equal(parseFrame(bad), undefined, bad);
});

test("a house as a link, only where it is said", () => {
  assert.deepEqual(parseLink("house A0001"), { type: "house", ref: "A0001" });
  assert.deepEqual(parseLink("A12"), { type: "house", ref: "A0012" });
  assert.equal(parseLink("person A0001"), undefined);
  assert.equal(parseLink("house P0001"), undefined);
  // the other links as before
  assert.deepEqual(parseLink("person P1"), { type: "person", ref: "P0001" });
  assert.deepEqual(parseLink("event P1 E2"), { type: "event", ref: "P0001", event: "E0002" });
  assert.deepEqual(parseLink("source S3"), { type: "source", ref: "S0003" });
});

test("frames read become proposals: a tile's in the whole, one said twice once, one outside the photo left out", () => {
  const whole = framesRead([{ x: 0.1, y: 0.1, w: 0.1, h: 0.1, kind: "person", confidence: "high" }, { x: 0.95, y: 0.1, w: 0.2, h: 0.1, kind: "person", confidence: "high" }]);
  assert.equal(whole.length, 1);
  const { id, ...rest } = whole[0]!;
  assert.match(id, /^r[0-9a-f]{10}$/u);
  assert.deepEqual(rest, { x: 0.1, y: 0.1, w: 0.1, h: 0.1, kind: "person", part: "head", by: "agent", state: "proposal", confidence: "high" });
  // the left half of the photo: its own fractions; the first the same head again
  const more = framesRead([{ x: 0.2, y: 0.1, w: 0.2, h: 0.1, kind: "person", confidence: "low" }, { x: 0.6, y: 0.5, w: 0.2, h: 0.1, kind: "person", confidence: "low" }], whole, { x: 0, y: 0, w: 0.5, h: 1 });
  assert.deepEqual(more.map((r) => [r.x, r.y, r.w, r.h]), [[0.1, 0.1, 0.1, 0.1], [0.3, 0.5, 0.1, 0.1]]);
});

test("kept frames are read anew, nothing of them trusted", () => {
  const [good] = framesRead([{ x: 0.1, y: 0.1, w: 0.1, h: 0.1, kind: "person", confidence: "high" }]);
  const kept = sortFrames(none, [
    { ...good, state: "confirmed", by: "user", personId: "P0001", suggestPersonId: "P0001", suggestSure: "high" },
    { ...good },
    { ...good, id: "r0000000001", w: 5 },
    { ...good, id: "../x" },
    { ...good, id: "r0000000002", kind: "dog" },
    null,
    "x",
  ]);
  // one frame, a proposal of the agent's; a person the research does not have is no suggestion
  assert.deepEqual(kept, [good]);
  assert.deepEqual(sortFrames(none, "x"), []);
  assert.equal(sortFrames(none, Array.from({ length: 500 }, (_, n) => ({ ...good, id: `r${String(n).padStart(10, "0")}` }))).length, 200);
});

test("a reader's stored report: every frame of it read, the rest as without them", () => {
  const text = fs.readFileSync(path.join(import.meta.dirname, "..", "fixtures", "regions", "reader-frames.md"), "utf8");
  const read = parseSortReport(text);
  assert.deepEqual(read.map((r) => r.id), ["I0001", "I0002", "I0003", "I0004", "I0005", "I0006", "I0007"]);
  const lines = text.split("\n").filter((l) => l.startsWith("frame:")).length;
  assert.equal(read.reduce((n, r) => n + (r.frames?.length ?? 0), 0), lines);
  assert.ok(lines > 150);
  assert.ok(read.every((r) => r.title && r.date && r.kind === "photo" && r.why && r.sure));
  const house = read.find((r) => r.id === "I0003")!;
  assert.deepEqual(house.links, [{ type: "house", ref: "A0001" }]);
  assert.equal(house.frames!.find((f) => f.house)?.house, "A0001");
  // the title, date, kind, why and links the same as of the report with no frames
  const bare = parseSortReport(text.split("\n").filter((l) => !l.startsWith("frame:")).join("\n"));
  assert.deepEqual(read.map(({ frames: _f, ...r }) => r), bare);
  // the men before the house: all fourteen heads
  assert.equal(framesRead(read.find((r) => r.id === "I0005")!.frames!).filter((r) => r.kind === "person").length, 14);
});
