// Who read an image (core/readings.ts, spec 193): the head of a report as strom writes it, a report of an older strom an
// unknown reader; the filters of strom readings; saved reports of real readers without their agent.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { onlyRead, whoRead, type ImageReading } from "../../src/core/readings.ts";

const dir = path.join(import.meta.dirname, "..", "fixtures", "readings");
const headOf = (f: string) => fs.readFileSync(path.join(dir, f), "utf8").split(/^## /mu)[0]!;

test("the saved reports of real readers say no agent: an unknown reader, nothing guessed from their text", () => {
  for (const n of [1, 2, 3]) assert.deepEqual(whoRead(headOf(`2026-01-15-B0001-31-60-${n}.md`)), {});
});

test("--only-agent, --only-model, --once: what one reader alone read; an unknown reader is nobody's; the agent's own model", () => {
  const r = (kind: "first" | "blind", who: Partial<ImageReading>): ImageReading => ({ id: "x", at: "2026-01-15", kind, ...who });
  const claude = r("first", { agent: "claude", model: "opus", effort: "high" });
  const own = r("blind", { agent: "codex", model: "" });
  const unknown = r("first", {});
  for (const [list, asked, is] of [
    [[claude], { agent: "claude" }, true],
    [[claude, claude], { agent: "claude" }, true],
    [[claude, own], { agent: "codex" }, false],
    [[claude, unknown], { agent: "claude" }, false],
    [[claude, claude], { agent: "any" }, true],
    [[claude, own], { agent: "any" }, false],
    [[claude, claude], { agent: "claude", model: "opus" }, true],
    [[claude], { agent: "claude", model: "haiku" }, false],
    [[own], { model: "default" }, true],
    [[claude], { model: "default" }, false],
    [[unknown], { agent: "unknown" }, true],
    [[claude], { agent: "unknown" }, false],
    [[unknown], { agent: "claude" }, false],
    [[claude], { once: true }, true],
    [[claude, own], { once: true }, false],
    [[], { once: true }, false],
  ] as const) assert.equal(onlyRead(list, asked), is, JSON.stringify([list, asked]));
});
