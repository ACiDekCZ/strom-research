// A result put aside at the bridge of the research it is of, for an agent to look at (spec 201 U18b): the research of
// result-review.helpers.ts with its stand-in for the agent, its bridge and the app paired. Made-up names only.

import type { TestContext } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { until, type World } from "../helpers.ts";
import { app, done, putAside, type App, type Got, type Said } from "./handover-app.helpers.ts";
import { judged, type Judged } from "./result-review.helpers.ts";

export const ok = async (r: Promise<Got>, status = 200): Promise<Said> => {
  const { status: is, json } = await r;
  assert.equal(is, status, JSON.stringify(json));
  return json;
};
export interface Seen { x: Judged; a: App; sha: string; plan: Said; at: string; start(more?: Said): Promise<Got>; now(): Promise<Said>; ended(): Promise<Said>; aside(): Promise<string> }

/** The research with the result put aside at its bridge, its plan as the app has it. */
export async function seen(t: TestContext, o: { agents?: string[]; ids?: string[]; own?: boolean; env?: Record<string, string>; before?: (w: World) => void | Promise<void> } = {}): Promise<Seen> {
  const x = await judged(t, o.agents, o.ids, o.own);
  const a = await app({ made: x, before: o.before, env: { STROM_TEST_HANDOVER_QUICK: "60000", STROM_TEST_REVIEW_QUEUED: "60000", ...o.env } });
  t.after(() => done(a));
  const aside = () => putAside(a, fs.readFileSync(x.file));
  const sha = await aside();
  const at = `handover/files/${sha}`;
  const plan = await ok(a.get(`${at}/plan`));
  const now = () => ok(a.get(`${at}/review`));
  const ended = async () => {
    let r: Said = {};
    await until("the look ends", async () => !["queued", "running"].includes((r = await now()).state), { ms: 60_000, every: 60, state: () => r });
    return r;
  };
  return { x, a, sha, plan, at, aside, now, ended, start: (more = {}) => a.post(`${at}/review`, { base: plan.base, ...more }) };
}
/** The key of the item of a plan that says these words. */
export const keyOf = (plan: Said, sort: string, has: string): string => plan[sort].find((c: Said) => JSON.stringify(c).includes(has)).key;
