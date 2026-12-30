// The app's sends while one of them is written (1216): in a large research a plan of a send takes tens of seconds, the
// app sends each minute. The bridge planned each send that came while another was written itself, on its own thread
// (35–51 s each) — every other answer waited, /status replanned each waiting send at each commit (36–44 s), and the app
// said the research does not run. Now a send that comes meanwhile is kept at once and answered 202 (its count not known
// yet), its writer counts it; of the tree of the app the newest is written, the older ones it replaces. A test's plan
// made slow (STROM_TEST_PLAN_MS, the sources only) stands for the large research. Synthetic data.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { receivedAll } from "../../src/core/sync.ts";
import { notBusy, until } from "../helpers.ts";
import { opts, world, post, get, marked } from "./sync.helpers.ts";

const app = { Origin: "https://beta.stromapp.info" };
/** How long each plan of a send lasts here: far longer than an answer of the bridge may take. */
const SLOW_PLAN_MS = 6_000;
/** The most an answer of the bridge may take while a send is written (no plan of its own meanwhile). */
const QUICK_MS = 3_000;

const timed = async <T>(fn: () => Promise<T>): Promise<{ took: number; r: T }> => {
  const started = performance.now();
  const r = await fn();
  return { took: performance.now() - started, r };
};

/** The bridge's first /status made: a cold one may take as long as the whole write of a send, which it is to be asked in. */
const answers = async (url: string) => {
  const r = await notBusy(() => get(`${url}/status`).then((x) => ({ ...x, body: JSON.parse(x.body) })));
  assert.equal(r.status, 200, JSON.stringify(r.body).slice(0, 300));
};

/** The first send taken and not written yet, by its record on the disk: seen at once, however long /status takes. */
const beingWritten = (root: string) => until("the first send is being written", () => receivedAll(root).some((r) => r.state === "pending"), { ms: 60_000, every: 20, state: () => receivedAll(root) });

test("sends that come while another is written: answered at once (202, counted by their writer), /status answers meanwhile, the newest of the tree of the app written, the older one replaced", { ...opts, skip: opts.skip || process.platform === "win32", timeout: 240_000 }, async () => {
  const { w, ged } = await world();
  Object.assign(w.env, { STROM_TEST_PLAN_MS: String(SLOW_PLAN_MS), STROM_LIVE_POLL_MS: "100" });
  const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
  try {
    await answers(info.url);
    const t = fs.readFileSync(ged, "utf8");
    const birth = t.replace(/(1 REFN P0003\r?\n2 TYPE strom-research\r?\n)/, "$11 BIRT\n2 DATE 1890\n");
    const death = birth.replace(/(1 REFN P0003\r?\n2 TYPE strom-research\r?\n)/, "$11 DEAT\n2 DATE 1960\n");
    const miller = death.replace(/(1 REFN P0003\r?\n2 TYPE strom-research\r?\n)/, "$11 OCCU mlynář\n");
    // the first: its writer plans it (slowly)
    const first = post(`${info.url}/sync`, marked(birth, "treeLhota", "s1"), app);
    await beingWritten(w.cwd);

    // a second and a third of the same tree of the app meanwhile: each answered at once, nothing planned by the bridge
    const second = await timed(() => post(`${info.url}/sync`, marked(death, "treeLhota", "s2"), app));
    assert.equal(second.r.status, 202, second.r.body);
    const said = JSON.parse(second.r.body);
    assert.deepEqual([said.ok, said.pending, said.changes], [true, true, undefined], "its count not known yet");
    assert.ok(second.took < QUICK_MS, `the second send answered in ${Math.round(second.took)} ms (a plan takes ${SLOW_PLAN_MS} ms)`);
    // /status meanwhile, the waiting sends never planned again for it
    const status = await timed(() => get(`${info.url}/status`));
    assert.equal(status.r.status, 200, status.r.body.slice(0, 300));
    assert.ok(status.took < QUICK_MS, `/status answered in ${Math.round(status.took)} ms`);
    const third = await timed(() => post(`${info.url}/sync`, marked(miller, "treeLhota", "s3"), app));
    assert.equal(third.r.status, 202, third.r.body);
    assert.ok(third.took < QUICK_MS, `the third send answered in ${Math.round(third.took)} ms`);
    const thirdIntake = JSON.parse(third.r.body).intake as string;

    assert.ok([200, 202].includes((await first).status));
    // the newest written, the second replaced by it (never written on its own: one write of a large research saved)
    let sends: { intake: string; state: string; sent?: string }[] = [];
    await until(
      "the sends settled",
      async () => {
        sends = JSON.parse((await get(`${info.url}/status`)).body).sends;
        return sends.length >= 3 && sends.every((s) => s.state !== "pending");
      },
      { ms: 180_000, every: 300, state: () => sends },
    );
    const bySent = Object.fromEntries(sends.map((s) => [s.sent, s.state]));
    assert.deepEqual(bySent, { s1: "written", s2: "replaced", s3: "written" }, JSON.stringify(sends));
    assert.equal(sends.find((s) => s.sent === "s3")!.intake, thirdIntake);
    const karel = (await w.ok(["person", "show", "P3", "--json"])).json.person;
    assert.deepEqual(karel.events.map((e: { kind: string }) => e.kind).sort(), ["BIRT", "DEAT", "OCCU"], "every edit of the app in");
  } finally {
    await w.ok(["live", "stop"]);
    w.cleanup();
  }
});

test("a send refused by its writer after the bridge answered it (it came while another was written): its record stays, failed with the reason — never gone without a word", { ...opts, skip: opts.skip || process.platform === "win32", timeout: 240_000 }, async () => {
  const { w, ged } = await world();
  Object.assign(w.env, { STROM_TEST_PLAN_MS: String(SLOW_PLAN_MS), STROM_LIVE_POLL_MS: "100" });
  const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
  try {
    await answers(info.url);
    const t = fs.readFileSync(ged, "utf8");
    const first = post(`${info.url}/sync`, marked(t.replace(/(1 REFN P0003\r?\n2 TYPE strom-research\r?\n)/, "$11 BIRT\n2 DATE 1890\n"), "treeLhota", "s1"), app);
    await beingWritten(w.cwd);
    // another tree of the app, of strangers alone under the research's ID: its writer refuses it (tree.no-ids)
    const strangers = t.replace(/^0 @[^@]+@ INDI\r?\n(?:[1-9].*\r?\n)*/gm, "");
    const people = Array.from({ length: 6 }, (_, i) => `0 @X${i + 1}@ INDI\n1 NAME Ozubec${i} /Lhoták/\n1 SEX M\n`).join("");
    const other = marked(strangers.replace(/^0 TRLR/m, `${people}0 TRLR`), "treeLhotka", "o1");
    const refused = await post(`${info.url}/sync`, other, app);
    assert.equal(refused.status, 202, refused.body);
    const intake = JSON.parse(refused.body).intake as string;
    await first;
    let rec: { intake: string; state: string; reasonCode?: string; reason?: string } | undefined;
    await until(
      "the refused send decided",
      async () => !!(rec = (JSON.parse((await get(`${info.url}/status`)).body).sends as NonNullable<typeof rec>[]).find((s) => s.intake === intake && s.state !== "pending")),
      { ms: 180_000, every: 300 },
    );
    assert.ok(rec);
    assert.equal(rec.state, "failed", JSON.stringify(rec));
    assert.equal(rec.reasonCode, "tree.no-ids", JSON.stringify(rec));
    assert.ok(rec.reason, "the reason said");
  } finally {
    await w.ok(["live", "stop"]);
    w.cleanup();
  }
});
