// A result of a task handed over taken in on a phone of the home network (spec 201 V4, §5): the file sent in sealed blocks
// into the results put aside, what the person does with it through the gateway — which says it to the bridge by a ticket
// signed with the research's seal key, never by a plain request — and everything that stays the computer's. Made-up names
// only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { hasGit } from "../helpers.ts";
import { deviceUploadsRoot } from "../../src/core/device-uploads.ts";
import { handInMax } from "../../src/core/handin.ts";
import { DEVICE_TICKET, handoverDir, issueTicket } from "../../src/core/handkept.ts";
import type { Person } from "../../src/core/model.ts";
import { Tree } from "../../src/core/tree.ts";
import { MEDIA_BLOCK } from "../../src/core/devices.ts";
import { ask as plain, done, newAsk, ORIGIN, type App, type Said } from "./handover-app.helpers.ts";
import { FOR, phoned, shaOf } from "./handover-device.helpers.ts";
import { handedApp, resultZip } from "./handover-result.helpers.ts";
import { keyOf, seen } from "./handover-review.helpers.ts";
import { choose, SURE } from "./result-auto.helpers.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const R = "8b10f226-7a1d-47e6-879a-2ccc798549d8";
const tree = (a: App) => Tree.open(a.root, a.w.env);
const aside = (a: App, sha: string) => fs.existsSync(path.join(a.w.env.STROM_SHARED ?? path.dirname(deviceUploadsRoot(a.w.env)), "handover-in", `${sha}.zip`));
const only = (action: string) => [403, "device.computer-only", action];
const refused = (r: { status: number; json: Said }) => [r.status, r.json.code, r.json.params?.action];
/** The phone named on the operations of a result. */
const vias = async (a: App) => {
  const { json } = await a.w.ok(["history", "--json"]);
  return (JSON.stringify(json).match(/Telefon Lhotáků/gu) ?? []).length;
};

test("a result sent from the phone, looked through and taken in there, taken back; what stays the computer's is refused with nothing written", opts, async (t) => {
  const phone = phoned(t);
  const a = await handedApp("person", { before: phone.before });
  t.after(() => done(a));
  const p = await phone.pair(a);
  const zip = resultZip(a.w);
  const file = await p.send(zip);
  assert.ok(aside(a, file), "put aside as the computer's own");
  assert.equal(fs.existsSync(path.join(a.root, "inputs")) && fs.readdirSync(path.join(a.root, "inputs"), { recursive: true }).some((n) => String(n).includes(file.slice(0, 8))), false, "no material of the research");

  // what is read of it
  const at = `handover/files/${file}`;
  const said = await p.get(at);
  assert.deepEqual([said.status, said.json.name], [200, "výsledek.zip"], JSON.stringify(said.json).slice(0, 400));
  const { status, json: plan } = await p.get(`${at}/plan`);
  assert.equal(status, 200, JSON.stringify(plan).slice(0, 400));
  assert.deepEqual(plan, (await a.get(`${at}/plan`)).json, "the plan the app on the computer sees");
  assert.equal((await p.get(`${at}/plan/new`, { base: plan.base, from: "0" })).status, 200);
  assert.deepEqual((await p.get(`${at}/scan/M999999`)).json.code, "handover.no-scan");
  assert.equal((await p.get(`${at}/review`)).json.state, "idle");
  assert.deepEqual((await p.get(`handover/results/${R}`)).json, { result: R, state: "none" });
  assert.deepEqual([(await p.get("handover/jobs/none")).json.code, (await p.post("handover/jobs/none/cancel")).json.code], ["handover.none", "handover.none"]);
  assert.equal((await p.post(`${at}/review/stop`)).json.code, "review.none");

  // the computer's alone
  const head = a.head();
  const files = a.files();
  for (const [path, action] of [["handover/preview", "handover.preview"], ["handover/texts", "handover.texts"], ["handover/return/preview", "handover.return"]] as const)
    assert.deepEqual(refused(await p.get(path)), only(action), path);
  for (const act of ["open", "hand", "again", "return", "reveal"]) {
    const body = { ask: newAsk(), file, handover: "x", result: R, tasks: [{ id: "T0001", done: true }] };
    assert.deepEqual(refused(await p.act(act, body)), only(`handover.${act}`));
    assert.deepEqual(refused(await p.post(`handover/${act}`, body)), only(`handover.${act}`));
  }
  // (plainly even what the phone may)
  assert.deepEqual(refused(await p.post("handover/accept", { ask: newAsk(), file, base: plan.base, take: [] })), only("handover.accept"));
  assert.deepEqual(refused(await p.post("handover/texts-read", { task: "T0001", keys: [] })), only("handover.texts-read"));
  const put = await p.dev.x("PUT", at, {});
  assert.deepEqual([put.status, put.body.params.action], [403, "handover.put"]);
  assert.deepEqual([a.head(), a.files()], [head, files], "nothing written by a refusal");

  // taken in
  const body = { ask: newAsk(), file, base: plan.base, take: [plan.changes[0].key], same: { [plan.same[0].key]: "same" } };
  const took = await p.act("accept", body);
  assert.deepEqual([took.status, took.json.result, took.json.written, took.json.head], [200, R, { new: plan.counts.new - 1, changes: 1, conflicts: 1, scans: 1 }, a.head()], JSON.stringify(took.json));
  assert.deepEqual((await p.act("accept", body)).json, took.json, "the same request again: its answer");
  assert.equal((await p.get(`handover/results/${R}`)).json.state, "accepted");
  assert.ok((await vias(a)) > 0, "the phone named on what was written");
  const birth = () => tree(a).get<Person>("P0002")!.events[0]!.date;
  assert.equal(birth(), "12 MAR 1821");

  // and taken back
  assert.equal((await p.get("tasks/T0001/undo")).status, 200);
  const undone = await p.act("undo", { ask: newAsk(), result: R });
  assert.equal(undone.status, 200, JSON.stringify(undone.json));
  assert.notEqual(birth(), "12 MAR 1821");
});

test("a hand-over looked at later, ended and given again from the phone", opts, async (t) => {
  const phone = phoned(t);
  const a = await handedApp("person", { before: phone.before });
  t.after(() => done(a));
  const p = await phone.pair(a);
  const handover = a.task().handovers!.at(-1)!.id;
  for (const act of ["snooze", "take-back", "hand-again"]) {
    const r = await p.act(act, { ask: newAsk(), handover });
    assert.equal(r.status, 200, `${act}: ${JSON.stringify(r.json)}`);
    assert.equal(r.json.head, a.head());
  }
  assert.deepEqual((await p.act("snooze", { ask: "x", handover })).json.code, "handover.body");
  assert.deepEqual((await p.act("snooze", { ask: newAsk(), handover: "none-such" })).status, 404);
  const big = await p.act("accept", { ask: newAsk(), take: ["0".repeat(70 * 1024)] });
  assert.deepEqual([big.status, big.json.code], [400, "device.body"]);
});

test("the bridge takes a phone's request by the gateway's ticket alone: once, of that action, signed", opts, async (t) => {
  const phone = phoned(t);
  const a = await handedApp("person", { before: phone.before });
  t.after(() => done(a));
  await phone.pair(a);
  const handover = a.task().handovers!.at(-1)!.id;
  const [head, body, device] = [a.head(), { ask: newAsk(), handover }, { id: "dv_aaaaaaaaaaaaaaaa", name: "Telefon Lhotáků" }];
  const post = (act: string, ticket?: string, said = "{}") => plain("POST", `${a.url}/device/handover/${act}`, said, { Origin: ORIGIN, "X-Strom-Device": device.id, ...(ticket === undefined ? {} : { "X-Strom-Ticket": ticket }) }).then((r) => [r.status, r.json.code]);
  const none = [403, "handover.person"];
  assert.deepEqual(await post("take-back", undefined, JSON.stringify(body)), none, "a plain request, whoever it says it is of");
  assert.deepEqual(await post("take-back", "0".repeat(32), JSON.stringify(body)), none);
  // written by a program that has no key
  const forged = "f".repeat(32);
  const dir = path.join(handoverDir(a.root), "tickets");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${forged}.json`), JSON.stringify({ kept: { nonce: forged, act: DEVICE_TICKET, until: Date.now() + 30_000, request: { act: "take-back", body, device } }, sig: "0".repeat(64) }));
  assert.deepEqual(await post("take-back", forged), none);
  // one of another action, one of a strom's own
  assert.deepEqual(await post("take-back", issueTicket(tree(a), DEVICE_TICKET, { act: "snooze", body, device })), none);
  assert.deepEqual(await post("take-back", issueTicket(tree(a), "take-back", { act: "take-back", body, device })), none);
  assert.deepEqual(await post("take-back", issueTicket(tree(a), DEVICE_TICKET, { act: "take-back", body, device: { id: "someone" } })), none);
  assert.deepEqual(await post("take-back", issueTicket(tree(a), DEVICE_TICKET, { act: "take-back", body, device }, Date.now() - 120_000)), none, "past its minute");
  assert.equal(a.head(), head);
  // its own: once — the words of the request beside it are never read
  const good = issueTicket(tree(a), DEVICE_TICKET, { act: "take-back", body, device });
  assert.equal((await post("take-back", good, JSON.stringify({ ask: newAsk(), handover: "other" })))[0], 200);
  assert.deepEqual(await post("take-back", good), none);
});

test("a file from the phone cut off and gone on with, of another purpose, too large, of another hash, no result", opts, async (t) => {
  const phone = phoned(t);
  const a = await handedApp("person", { before: phone.before });
  t.after(() => done(a));
  const { dev, get, act } = await phone.pair(a);
  const big = Buffer.concat([resultZip(a.w), Buffer.alloc(2 * MEDIA_BLOCK + 5000, 7)]);
  const sha = shaOf(big);
  const meta = { ...FOR, "X-Strom-Name": encodeURIComponent("Výsledek — Лхота.zip".normalize("NFD")) };
  // cut off after its first block: kept by the gateway, nothing put aside; gone on with from there
  assert.deepEqual((await dev.put(big, { meta, to: 1 })).body, { sha, have: 1, size: big.length });
  assert.equal(aside(a, sha), false);
  assert.equal((await get(`handover/files/${sha}`)).json.code, "handover.file-gone");
  assert.deepEqual((await dev.x("GET", `device/media/${sha}`)).body, { sha, size: big.length, have: 1 });
  const wrong = await dev.put(big, { meta, from: 2 });
  assert.deepEqual([wrong.status, wrong.body.code, wrong.body.params.have], [409, "media.from", "1"]);
  const whole = await dev.put(big, { meta, from: 1 });
  assert.deepEqual([whole.status, whole.body], [201, { file: sha, bytes: big.length }]);
  assert.ok(aside(a, sha));
  assert.deepEqual((await dev.x("GET", `device/media/${sha}`)).body, { sha, have: 0 }, "nothing kept once delivered");
  // sent again and again: there already, said before the file is read — the bridge's answer every time, never a connection
  // it closed under the rest (502 bridge.down, about one in four)
  const again: string[] = [];
  for (let i = 0; i < 30; i++) {
    const r = await dev.put(big, { meta });
    again.push(`${r.status} ${JSON.stringify(r.body)}`);
  }
  assert.deepEqual([...new Set(again)], [`200 ${JSON.stringify({ file: sha, bytes: big.length })}`], "there already");

  // a purpose not known, what a material alone says
  for (const m of [{ "X-Strom-For": "material" }, { "X-Strom-For": "" }, { ...FOR, "X-Strom-Person": "P0001" }, { ...FOR, "X-Strom-Zip": "1" }] as Record<string, string>[]) {
    const r = await dev.put(resultZip(a.w), { meta: m });
    assert.deepEqual([r.status, r.body.code], [400, "device.bad"], JSON.stringify(m));
  }
  // too large: said before a block is read
  const over = await dev.put(Buffer.alloc(100, 1), { meta, size: handInMax() + 1, sha: "a".repeat(64) }).catch((e: Error) => e.message);
  assert.deepEqual(typeof over === "string" ? over : [over.status, over.body.code, over.body.params.max], [400, "handover.over", handInMax()]);
  // of another hash: nothing of it stays
  const other = await dev.put(Buffer.from("PK another"), { meta, sha: "b".repeat(64) });
  assert.deepEqual([other.status, other.body.code], [409, "media.hash"]);
  assert.equal(aside(a, "b".repeat(64)), false);
  // no result at all, a package of another kind: put aside, said to be none, nothing taken in
  const head = a.head();
  const none = Buffer.from("no zip of strom's");
  assert.equal((await dev.put(none, { meta })).status, 201);
  const said = await get(`handover/files/${shaOf(none)}`);
  assert.ok(said.status >= 400 && said.json.code, JSON.stringify(said));
  const took = await act("accept", { ask: newAsk(), file: shaOf(none), base: "00000000", take: [] });
  assert.ok(took.status >= 400 && took.json.code, JSON.stringify(took));
  assert.equal(a.head(), head);
});

test("the agent's look asked for from the phone, followed and stopped; the agent decides only where the computer said so", opts, async (t) => {
  const phone = phoned(t);
  const { x, a, sha, plan, at, ended } = await seen(t, { before: phone.before });
  const p = await phone.pair(a);
  x.judge("reads", [{ has: "1911", says: "choice: take\nsource: 1\nreason: den na skenu souhlasí" }]);
  const begun = await p.post(`${at}/review`, { base: plan.base });
  assert.equal(begun.status, 202, JSON.stringify(begun.json));
  await ended();
  const looked = await p.get(`${at}/review`);
  assert.deepEqual([looked.status, looked.json.state], [200, "done"]);
  assert.ok(looked.json.proposals.length);
  // a person decides here: the phone cannot have the agent do it, nor turn it on
  const auto = () => p.act("accept", { ask: newAsk(), file: sha, base: plan.base, take: [], auto: true });
  const head = a.head();
  const not = await auto();
  assert.ok(not.status >= 400, JSON.stringify(not.json));
  const on = await p.post("handover/decide", { source: "other", decide: "agent" });
  assert.deepEqual([on.status, on.json.code, on.json.params.action, on.json.link], [403, "device.computer-only", "handover.decide", undefined]);
  assert.match(on.json.text, /počítač|computer/u);
  // confirmed on the phone it is not either, neither of the hypotheses
  for (const [p2, body] of [["handover/decide", { source: "other", decide: "agent", confirmed: true }], ["hypotheses", { decide: "agent", confirmed: true }]] as const) assert.deepEqual(await p.post(p2, body).then((r) => [r.status, r.json.code]), [403, "device.computer-only"], p2);
  assert.equal(a.head(), head);
  assert.equal((await p.get("status")).json.handover.decide.other, "human");
  const off = await p.post("handover/decide", { source: "other", decide: "human" });
  assert.equal(off.status, 200, JSON.stringify(off.json));
  assert.ok(keyOf(plan, "changes", "1911"));
});

test("chosen on the computer, the agent decides the result the phone sent; without agent.bridge the phone starts nothing of it", opts, async (t) => {
  const phone = phoned(t);
  const { x, a, sha, plan, at, ended } = await seen(t, { before: phone.before });
  await choose(x.w, "other");
  const p = await phone.pair(a);
  assert.equal((await p.get("status")).json.handover.decide.other, "agent");
  x.judge("reads", SURE);
  const begun = await p.act("accept", { ask: newAsk(), file: sha, base: plan.base, take: [], auto: true });
  assert.equal(begun.status, 202, JSON.stringify(begun.json));
  const r = await ended();
  assert.equal(r.state, "written", JSON.stringify(r).slice(0, 600));
  assert.equal((await p.get(`${at}/review`)).json.state, "written");
});

test("a phone without agent.bridge: no look, no decision of the agent; the person still takes the result in", opts, async (t) => {
  const phone = phoned(t);
  const { x, a, sha, plan, at } = await seen(t, { before: phone.before, env: { STROM_DEVICE_NO_AGENT: "1" } });
  const p = await phone.pair(a);
  assert.equal((await p.get("status")).json.device.actions.includes("agent.bridge"), false);
  assert.deepEqual(refused(await p.post(`${at}/review`, { base: plan.base })), only("handover.review"));
  assert.deepEqual(refused(await p.act("accept", { ask: newAsk(), file: sha, base: plan.base, take: [], auto: true })), only("handover.review"));
  assert.equal(x.started().length, 0);
  assert.equal((await p.act("accept", { ask: newAsk(), file: sha, base: plan.base, take: [] })).status, 200);
});
