// Every route of the bridge the Strom app calls has a decision for a device (spec 157 K2.1): carried to the bridge
// (device), only on the computer (computer: the gateway refuses it, device.computer-only), or the gateway's own
// (gateway: the device's own actions in the tunnel, the pairing and the tunnel itself). The app's routes come from its
// sources at one commit (test/fixtures/app-routes.json, source.commit — collected again when the app calls a new route
// or a body that decides differently); a route there without a decision here fails, a decision that is no longer the
// gateway's fails, and a decision of a route the app no longer calls fails too (the table and the app the same).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { deviceAllows } from "../../src/core/device-allow.ts";

type Route = { method: string; route: string; example: string; body?: unknown; gateway?: true };
const FIXTURE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "fixtures", "app-routes.json");
const app = JSON.parse(fs.readFileSync(FIXTURE, "utf8")) as { source: { repo: string; commit: string }; routes: Route[] };
const keyOf = (r: Route) => `${r.method} ${r.route}${r.body !== undefined ? " " + JSON.stringify(r.body) : ""}`;

// carried to the bridge from a device
const DEVICE = [
  "GET status",
  "GET status/<part>",
  "GET tree.ged",
  "GET log",
  "POST images {\"images\":[]}",
  "POST sync {}",
  "POST sync/<input>/again {}",
  "POST cancel {\"reason\":\"cancelled\"}",
  "GET whats-new",
  "GET media/<sha>",
  "POST media/known {\"shas\":[]}",
  "PUT lists/<ref> {}",
  "POST batch/<batch>/done {}",
  "POST directions/<line>/gather/undo {}",
  "POST directions/<line> {}",
  "POST directions/<line>/state {\"do\":\"pause\"}",
  "POST directions/<line>/state {\"do\":\"done\"}",
  "POST directions/<line>/state {\"do\":\"resume\"}",
  "POST directions/order {}",
  "GET directions/people",
  "GET offline/<branch>",
  "GET queue",
  "POST queue/<task> {\"do\":\"next\"}",
  "POST queue/<task> {\"do\":\"last\"}",
  "POST queue/<task> {\"do\":\"default\"}",
  "POST queue/<task> {\"do\":\"restore\"}",
  "POST waiting/<id> {\"do\":\"line\"}",
  "POST waiting/<id> {\"do\":\"keep\"}",
  "POST waiting/<id> {\"do\":\"never\"}",
  "POST waiting/<id> {\"do\":\"sent\"}",
  "POST waiting/<id> {\"do\":\"unsent\"}",
  "POST waiting/<id> {\"do\":\"answer\"}",
  "POST waiting/<id> {\"do\":\"retry\"}",
  "GET waiting/<id>/fix",
  "POST group/<key> {\"do\":\"sent\"}",
  "POST group/<key> {\"do\":\"unsent\"}",
  "POST group/<key> {\"do\":\"retry\"}",
  "GET group/<key>/note",
  "POST runs/stop {}",
  "POST settings/runs {}",
  "POST verify {}",
  "POST verify {\"dry\":true}",
  "POST verify/bulk {}",
  "POST verify/stop {}",
  "POST facts/confirm {\"confirm\":true}",
  "POST facts/confirm {\"confirm\":false}",
  "POST facts/revert {}",
  "POST sources/confirm {\"confirm\":true}",
  "POST sources/confirm {\"confirm\":false}",
  "GET sources/split",
  "POST sources/split {}",
  "POST sources/split/undo {}",
  "POST source/retract {\"dryRun\":true}",
  "POST source/retract {\"confirm\":\"x\"}",
  "POST source/restore {}",
  "POST conflict/keep {}",
  "GET glance",
  "GET finds",
  "GET houses",
  "GET houses/<key>",
  "POST houses/material {}",
  "POST houses/confirm {\"what\":\"renumber\"}",
  "POST houses/confirm {\"what\":\"location\"}",
  "POST houses/confirm {\"what\":\"notSame\"}",
  "POST houses/request {}",
  "POST houses/story {}",
  "GET diary",
  "GET diary/search",
  "GET people",
  "GET quality",
  "POST quality/dismiss {}",
  "POST quality/dismiss {\"do\":\"undo\"}",
  "POST duplicates {}",
  "GET surnames",
  "GET fixes",
  "GET places",
  "POST places/identify {\"do\":\"queue\"}",
  "POST places/identify {\"do\":\"cancel\"}",
  "POST places/answer {}",
  "POST places/undo {}",
  "GET history",
  "POST history/hide {}",
  "POST history/hide {\"do\":\"show\"}",
  "POST history/first {}",
  "POST history/skip {}",
  "POST history/skip {\"do\":\"undo\"}",
  "POST history/delete {}",
  "POST history/delete {\"do\":\"restore\"}",
  "POST history/map {}",
  "POST history/map {\"redo\":true}",
  "GET history/align",
  "POST history/align {}",
  "POST history/align/undo {}",
  "GET health",
  "GET health/<id>",
  "GET health/builtin",
  "GET excerpt/<source>",
  "GET excerpts",
  "GET material",
  "POST material/assign {}",
  "POST material/hide {}",
  "POST material/edit {}",
  // many files in one write (1224)
  "POST material/save {}",
  "POST material/delete {\"dryRun\":true}",
  "POST material/delete {\"confirm\":\"x\"}",
  "POST material/sort {}",
  "GET material/sort/<id>",
  "POST material/sort/<id>/cancel {}",
  "POST material/sort/<id>/decided {\"how\":\"x\"}",
  "POST read {}",
  "GET read/<id>",
  "GET reads",
  "POST read/<id>/again {}",
  "POST read/<id>/cancel {}",
  "GET read/<id>/page/<n>.jpg",
  "POST sources/read {}",
  "POST sources/<source>/read/<id>/task {\"how\":\"now\"}",
  "POST sources/<source>/read/<id>/task {\"how\":\"queue\"}",
  "POST sources/<source>/read/<id>/task {\"how\":\"save\"}",
  "POST sources/<source>/read/<id>/task {\"how\":\"review\"}",
  "POST sources/proposal {\"take\":\"proposal\"}",
  "POST sources/proposal {\"take\":\"keep\"}",
  "POST sources/proposal {\"take\":\"undo\"}",
  "POST history/hide {\"events\":[\"x\"],\"tree\":true}",
  "POST history/hide {\"events\":[\"x\"],\"place\":\"x\"}",
  "POST history/hide {\"events\":[\"x\"],\"tree\":true,\"do\":\"show\"}",
  "POST history/delete {\"events\":[\"x\"]}",
  "POST history/delete {\"events\":[\"x\"],\"do\":\"restore\"}",
  "POST history/delete {\"region\":\"x\"}",
  "POST history/delete {\"place\":\"x\"}",
  "POST history/delete {\"all\":true,\"do\":\"restore\"}",
  "POST queue/<task> {\"do\":\"park\"}",
  "POST queue/<task> {\"do\":\"drop\"}",
  "POST queue/<task> {\"do\":\"wake\"}",
  "POST runs/stop {\"finish\":true}",
  "GET tasks",
  "GET tasks/<task>",
  "GET tasks/<task>/changes",
  "GET tasks/<task>/undo",
  // the person's answer to a task set right or taken back while no session took it (spec 185)
  "POST tasks/<task>/answer {\"do\":\"edit\"}",
  "POST tasks/<task>/answer {\"do\":\"undo\"}",
  // the pictures of a house asked to be taken in (spec 145 T14)
  "POST houses/picture {}",
  // the suggestions of new lines and those closed (spec 183)
  "GET directions/suggest",
  // several tasks of the queue at once (spec 180 K1)
  "POST queue {}",
  // where houses stand looked up, a snapshot of a house's street by hand (spec 145 T15, T18)
  "POST houses/locate {}",
  "POST houses/manual {}",
  // the frames of people and houses on a photo drawn by touch, people and houses found by the agent (spec 188 §5, §12)
  "POST material/regions {}",
  "POST material/regions/find {}",
  // the value a decided conflict chose written into the fact (spec 196 §G.4)
  "POST conflict/apply {}",
  // the tasks to look at again after a change of the tree, kept, dropped, taken as proposed, undone (spec 194 V2, V8)
  "GET review",
  // all the agent decided, a page at a time (B097)
  "GET review/decided",
  "POST review {\"do\":\"keep\"}",
  "POST review {\"do\":\"drop\"}",
  "POST review {\"do\":\"proposal\"}",
  "POST review/undo {}",
  // the family of a house off the tree, a house's history further, a resident linked to a person (spec 145 T34, T35)
  "POST houses/family {}",
  "POST houses/extend {}",
  "POST houses/resident {}",
  // the archives, their ways made stricter (the bridge refuses what is milder), what was signed taken back (spec 206 V5)
  "GET archives",
  "POST archives/route {\"route\":\"manual\"}",
  "POST archives/route {\"route\":\"browser\"}",
  "POST archives/common {}",
  "POST archives/revoke {}",
  // who read the images of a source; the second reader of the scans turned off (spec 193); a result of a task handed
  // over looked at and taken in from the phone (spec 201 V4): a file put aside, what taking it in would do, the
  // agent's look at it, a person to decide the results
  "GET readers",
  "POST settings/second-reader {\"mode\":\"off\"}",
  // more questions in one reading turned off (spec 212)
  "POST settings/read-together {\"on\":false}",
  "GET handover/jobs/<job>",
  "GET handover/files/<sha>",
  "GET handover/files/<sha>/plan",
  "GET handover/files/<sha>/plan/new",
  "GET handover/files/<sha>/scan/<scan>",
  "GET handover/files/<sha>/review",
  "GET handover/results/<result>",
  "POST handover/jobs/<job>/cancel {}",
  "POST handover/files/<sha>/review {}",
  "POST handover/files/<sha>/review/stop {}",
  "POST handover/decide {\"decide\":\"human\"}",
  // spec 157, second part (K3.2, K3.5, question 5): what waits of a send, a finding of a wait's check, a file set
  // aside, a branch off the lines, a history planned, a new line and its suggestion, an instruction, a list's task
  "POST directions {}",
  "POST directions/preview {}",
  "POST offline/<branch> {\"mode\":\"line\"}",
  "POST waiting/<id> {\"do\":\"import\"}",
  "POST waiting/<id> {\"do\":\"own\"}",
  "GET waiting/<id>/preview",
  "POST waiting/<id> {\"do\":\"fix\"}",
  "POST waiting/<id> {\"do\":\"unfix\"}",
  "POST waiting/<id> {\"do\":\"unkeep\"}",
  "POST books/aside {\"do\":\"discard\"}",
  "POST books/aside {\"do\":\"take\"}",
  "POST books/aside {\"do\":\"image\"}",
  "POST history/place {}",
  "POST history/plan {}",
  "POST tasks {\"instruction\":\"x\"}",
  "POST tasks/<task>/undo {\"confirm\":true}",
  "POST directions/suggest/<suggestion> {\"do\":\"close\"}",
  "POST directions/suggest/<suggestion> {\"do\":\"reopen\"}",
  "POST lists/task {}",
  "POST waiting/W-D {\"do\":\"keep\"}",
  "POST waiting/W-D {\"do\":\"take\"}",
  "POST waiting/W-D {\"do\":\"undo\"}",
  "POST waiting/W-N-<input> {\"do\":\"keep\"}",
  "POST waiting/W-N-<input> {\"do\":\"each\"}",
  // a contradiction of a house read again (spec 208 K2.4)
  "POST houses/reread {}",
  "POST houses/reread {\"preview\":true}",
  "POST houses/reread {\"settled\":true}",
  // the card of the step for the agent's browser hidden, shown again (spec 156 K3.3)
  "POST browser/fix {\"key\":\"permit:archive.example.org\"}",
  "POST browser/fix {\"do\":\"show\"}",
];
// only on the computer: a setting, a consent, the bridge and the phone themselves, what is decided at the computer alone
const COMPUTER = [
  "GET find",
  "GET ged.state",
  "GET events",
  "GET adopt",
  "POST adopt {}",
  "GET transfer",
  "POST live {\"idleMinutes\":30}",
  "POST live {\"do\":\"stop\"}",
  "PUT media/<sha> {}",
  "GET phone",
  "GET phone/qr.svg",
  "POST phone/on {}",
  "POST phone/off {}",
  "POST phone/pair {}",
  "PUT phone/devices/<device> {\"name\":\"x\"}",
  "DELETE phone/devices/<device> {}",
  "POST phone/devices/<device>/restore {}",
  "POST phone/remove/<device> {}",
  "POST phone/restore/<device> {}",
  "POST offline {}",
  "POST conflict/<conflict> {\"do\":\"decide\"}",
  "POST hypothesis/<hypothesis> {\"do\":\"decide\"}",
  "POST houses {\"on\":true}",
  "POST experiments {\"history\":false}",
  "POST experiments {\"regions\":false}",
  "POST experiments {\"places\":false}",
  "POST history/kinds {}",
  "POST stories {}",
  "POST hypotheses {\"decide\":\"person\"}",
  "POST sourceTask {}",
  "POST books {}",
  "POST census {\"on\":true}",
  "POST intake {\"auto\":true}",
  "POST settings/sort {\"confirm\":true}",
  "POST settings/run {\"confirm\":true}",
  "POST health {}",
  "POST health {\"dry\":true}",
  "POST health/stop {}",
  "POST audit/<id> {\"do\":\"accept\"}",
  "POST audit/<id> {\"do\":\"dismiss\"}",
  "POST audit/<id> {\"do\":\"undo\"}",
  "POST audit {\"do\":\"accept\"}",
  "POST audit {\"do\":\"dismiss\"}",
  "POST audit {\"do\":\"undo\"}",
  "POST books/whole {}",
  "POST books/fix {\"do\":\"preview\"}",
  "POST books/fix {\"do\":\"apply\"}",
  "POST books/fix {\"do\":\"undo\"}",
  "POST experiments {\"historyMode\":\"planned\"}",
  "POST experiments {\"historyPlaces\":true}",
  // the default agent, model and effort; pictures for private use; frames proposed when photos are sorted (spec 181,
  // spec 145 T15, spec 188 §9): settings, the person's on the computer
  "POST settings/agent {}",
  "POST settings/pictures {\"private\":true}",
  "POST settings/regions {\"auto\":true}",
  // a suggestion of a new line closed or offered again (spec 183)
  // the Strom app paired here, on the computer itself
  "GET device/here",
  "POST device/here {}",
  "POST device/here/pair {}",
  "DELETE device/here/<device> {}",
  // the agent's run over the tasks to look at again, stopped (spec 194 V8)
  "POST review/run {\"dry\":true}",
  "POST review/run {}",
  "POST review/stop {}",
  // the app's request the person answers in the research's window (spec 206 V4)
  "POST archives/sign {\"do\":\"start\"}",
  "POST archives/sign {\"do\":\"cancel\"}",
  // the second reader of the scans turned on or changed (spec 193); a list after the person's request (spec 190); what is
  // gone from the app's tree or missing in a file sent, decided whole (W-D, W-N-I…)
  // what would go to somebody or return, its texts, a file put aside by the computer's app, the agent to decide (spec 201)
  "POST settings/second-reader {\"mode\":\"smart\"}",
  // …and more questions in one reading (spec 212): each reading then costs more
  "POST settings/read-together {\"on\":true}",
  "GET handover/preview",
  "GET handover/texts",
  "GET handover/return/preview",
  "PUT handover/files/<sha> {}",
  "POST handover/texts-read {}",
  "POST handover/decide {\"decide\":\"agent\"}",
  // the sources of regions looked for, their lists (spec 209, 210): in the settings of the research alone
  "GET houses/sources",
  "POST houses/sources {\"region\":\"x\",\"op\":\"drop\"}",
  "POST houses/regions {\"regions\":[\"x\"]}",
];
// the gateway's own: the device's actions in the tunnel, its pairing, the tunnel itself
const GATEWAY = [
  "POST device/conflict/<conflict> {\"take\":\"x\"}",
  "POST device/hypothesis/<hypothesis> {\"variant\":\"A\"}",
  "POST device/hypothesis/<hypothesis> {\"abandon\":true}",
  "POST device/hypothesis/<hypothesis> {\"keepOpen\":true}",
  "POST device/hypothesis/<hypothesis> {\"proposed\":true}",
  // a child moved after a hypothesis decided, kept where it is, the move undone (spec 194 K5.1)
  "POST device/hypothesis/<hypothesis>/move {\"do\":\"move\"}",
  "POST device/hypothesis/<hypothesis>/move {\"do\":\"keep\"}",
  "POST device/hypothesis/<hypothesis>/move {\"do\":\"undo\"}",
  // a decided one opened again, an argument or a variant added, a story approved after its text was shown (spec 157 U4)
  "POST device/hypothesis/<hypothesis>/reopen {}",
  "POST device/hypothesis/<hypothesis>/argue {\"variant\":\"A\",\"for\":\"x\"}",
  "POST device/hypothesis/<hypothesis>/variant {\"claim\":\"x\"}",
  "POST device/story/<record> {\"do\":\"final\"}",
  "POST device/sync/<input>/undo {\"dry\":true}",
  "POST device/sync/<input>/undo {}",
  "GET device",
  "POST device/move {}",
  "POST device/rename {}",
  "POST device/unpair {}",
  "POST device/home {}",
  "POST device/agent {}",
  "POST device/agent {\"yes\":\"x\"}",
  "GET device/media/<sha>",
  "GET device/hello",
  "POST device/pair {}",
  "POST device/x {}",
  "GET device/events",
  "PUT device/media/<sha> {}",
  // the app paired here: a check of a site answered, whether it is paired (spec 175 K1.2, K4)
  "POST device/check/<task> {\"check\":\"works\"}",
  "POST device/me {}",
  // what the person does with a hand-over from the phone (spec 201 V4)
  "POST device/handover/hand {}",
  "POST device/handover/again {}",
  "POST device/handover/open {}",
  "POST device/handover/return {}",
  "POST device/handover/reveal {}",
  "POST device/handover/accept {}",
  "POST device/handover/undo {}",
  "POST device/handover/take-back {}",
  "POST device/handover/hand-again {}",
  "POST device/handover/snooze {}",
];

// what this strom takes from a device that the app does not call yet at that commit. A route added here goes to
// the lists above (and to the fixture) once the app calls it
const TO_COME: [string, string, unknown][] = [
  // the picture of a house the person chose by hand, for their other devices (spec 145 T38)
  ["GET", "houses/portraits", undefined],
  ["GET", `houses/portraits/${"a".repeat(64)}`, undefined],
  ["POST", "houses/portrait", { house: "lhota|12", remove: true }],
  // a task put aside over images not saved, to save them by hand (waiting.later)
  ["GET", "waiting/T0007", undefined],
];

/** The computer's alone, with the action a device's refusal names. */
const COMPUTER_ACTION: [string, string, unknown, string][] = [
  // the request to sign for an archive, made or called off (spec 206 §9.1); nothing else under archives
  ["POST", "archives/sign", { key: "rucni.example", do: "start" }, "archives.sign"],
  ["POST", "archives/sign", { key: "rucni.example", do: "cancel", req: "7f3c9a10-5d1e" }, "archives.sign"],
  ["POST", "archives/sign/x", {}, "archives.sign"],
  ["POST", "archives", {}, "archives"],
  ["POST", "archives/route/x", {}, "archives"],
  ["POST", "archives/ask", {}, "archives"],
  ["GET", "archives/sign", undefined, "archives"],
  // the sources of regions looked for: in the settings of the research alone (spec 209)
  ["POST", "houses/regions", { regions: ["cz-bohemia"] }, "houses"],
  // the list of a region's sources, read and changed (spec 210 K2.6); which sources of a house are gone through (K5)
  ["GET", "houses/sources", undefined, "houses"],
  ["POST", "houses/sources", { region: "cz-bohemia", op: "drop", id: "schaller", rev: "0123456789abcdef" }, "houses"],
  ["POST", "houses/request", { house: "A0001", scope: { kind: "all" } }, "houses.scope"],
  ["POST", "houses/request", { house: "A0001", what: "people" }, "houses.scope"],
  // the tree's own mode off the lines, the kinds of history looked for: settings (spec 157)
  ["POST", "offline", { mode: "last" }, "offline"],
  ["POST", "history/kinds", { kinds: ["war"] }, "history.kinds"],
  // frames proposed when photos are sorted: a setting (spec 188 §9); nothing else under a photo's frames
  ["POST", "settings/regions", { auto: false }, "settings.regions"],
  // the second reader of the scans turned on or changed (spec 193)
  ["POST", "settings/second-reader", { mode: "smart", agent: "codex", for: "all" }, "settings.second-reader"],
  ["POST", "material/regions/I0007", {}, "material.regions"],
  ["POST", "material/regions/find/now", {}, "material.regions"],
];

test("the app's routes at one commit of its sources", () => {
  assert.match(app.source.commit, /^[0-9a-f]{7,40}$/u);
  assert.ok(app.routes.length > 100, String(app.routes.length));
  const keys = app.routes.map(keyOf);
  assert.equal(new Set(keys).size, keys.length, "each route and body once");
});

test("every route of the app has a decision for a device, and the gateway keeps it (spec 157 K2.1)", () => {
  const decided = new Map<string, string>();
  for (const [what, list] of [["device", DEVICE], ["computer", COMPUTER], ["gateway", GATEWAY]] as const)
    for (const k of list) {
      assert.ok(!decided.has(k), `decided twice: ${k}`);
      decided.set(k, what);
    }
  const none: string[] = [];
  for (const r of app.routes) {
    const k = keyOf(r);
    const what = decided.get(k);
    if (!what) {
      none.push(k);
      continue;
    }
    if (what === "gateway") {
      assert.ok(r.route === "device" || r.route.startsWith("device/"), `${k}: the gateway's own are under device/`);
      continue;
    }
    const allowed = deviceAllows(r.method, r.example, r.body);
    assert.equal(allowed.ok ? "device" : "computer", what, `${k}: decided ${what}, the gateway ${allowed.ok ? "carries it" : `refuses it (${(allowed as { action: string }).action})`}`);
  }
  assert.deepEqual(none, [], `routes of the app (${app.source.repo} ${app.source.commit}) without a decision for a device: add each to DEVICE, COMPUTER or GATEWAY`);
  const called = new Set(app.routes.map(keyOf));
  assert.deepEqual([...decided.keys()].filter((k) => !called.has(k)), [], "decided, but the app no longer calls it: take it out");
});

test("what the app does not call yet: a device's, and not called by the app at that commit", () => {
  const called = new Set(app.routes.map((r) => `${r.method} ${r.example} ${JSON.stringify(r.body)}`));
  for (const [m, p, b] of TO_COME) {
    const k = `${m} ${p} ${JSON.stringify(b)}`;
    assert.ok(deviceAllows(m, p, b).ok, k);
    assert.ok(!called.has(k), `${k}: the app calls it now, it belongs to DEVICE`);
  }
});

test("the computer's, the action named: the signature of an archive, settings (the mode off the lines, the kinds of history, frames proposed when photos are sorted)", () => {
  for (const [m, p, b, action] of COMPUTER_ACTION) {
    const allowed = deviceAllows(m, p, b);
    assert.ok(!allowed.ok, `${m} ${p}: refused on a device`);
    assert.equal((allowed as { action: string }).action, action);
  }
});
