// What a device of the home network may ask a tree's bridge through the gateway (src/core/device-allow.ts): denied
// unless named — every group of reads and of the person's writes passes, every group only the computer has is refused
// with its action, and so is anything unknown or any path that is no plain path of the bridge.

import { test } from "node:test";
import assert from "node:assert/strict";
import { deviceAllows } from "../../src/core/device-allow.ts";

const SHA = "a".repeat(64);
const SECRET = "Zx9_secretOfTheBridge0";

type Case = [method: string, path: string, body?: unknown];

const ALLOWED: Case[] = [
  // reads
  ["GET", "status"],
  ["GET", "status/work"],
  ["GET", "tree.ged"],
  ["GET", "images.ged"],
  ["GET", `image/${SHA}`],
  ["GET", "log"],
  ["GET", "recent"],
  ["GET", "whats-new"],
  // what the research found since the person last looked (its since and lang in the envelope's query, never the path)
  ["GET", "finds"],
  // who read the images of a source (spec 193)
  ["GET", "readers"],
  ["GET", "diary"],
  // the whole research searched (spec 142 D3; q in the query)
  ["GET", "diary/search"],
  // the screen Research before the tree (spec 094 K3.13) and a person searched for by the name (D1; q in the query)
  ["GET", "glance"],
  ["GET", "people"],
  ["GET", `media/${SHA}`],
  ["GET", "excerpt/S12"],
  ["GET", "excerpts"],
  ["GET", "material"],
  ["GET", `material/${SHA}/uses`],
  ["GET", "queue"],
  // the archives and their ways, stricter only by the bridge (spec 206 V5)
  ["GET", "archives"],
  ["GET", "status/archives"],
  ["POST", "archives/route", { key: "lhotka", route: "manual" }],
  ["POST", "archives/common", { value: "manual" }],
  ["POST", "archives/revoke", { key: "rucni.example" }],
  ["GET", "directions/people"],
  ["GET", "places"],
  ["GET", "quality"],
  ["GET", "health"],
  ["GET", "health/C0001"],
  ["GET", "health/builtin"],
  ["GET", "surnames"],
  // the person's answer whole, to edit it on the phone (waiting.answer.whole, 1219)
  ["GET", "tasks/T0007/answer"],
  ["GET", "history"],
  ["GET", "history/align"],
  ["GET", "sources/split"],
  ["GET", "read/D4"],
  ["GET", "read/D4/page/2.jpg"],
  ["GET", "reads"],
  ["GET", "fixes"],
  ["GET", "waiting/T0007/fix"],
  ["GET", "waiting/T0007"],
  ["GET", "group/place%3ALhota/note"],
  ["GET", "offline/B3"],
  // what only reads, though asked by POST
  ["POST", "duplicates", {}],
  ["POST", "images", { sha: [SHA] }],
  ["POST", "media/known", { sha: [SHA] }],
  // sends
  ["POST", "sync", {}],
  ["POST", "sync/I12/again", {}],
  ["POST", "cancel", {}],
  // materials
  ["POST", "batch/B5/done", {}],
  ["POST", "batch/B5/done", { sort: false }],
  ["PUT", "lists/L2", { items: [] }],
  ["POST", "material/assign", {}],
  ["POST", "material/hide", {}],
  ["POST", "material/edit", {}],
  ["POST", "material/save", {}],
  ["POST", "material/delete", {}],
  // sources
  ["POST", "source/retract", {}],
  ["POST", "source/restore", {}],
  ["POST", "sources/confirm", {}],
  ["POST", "sources/proposal", {}],
  ["POST", "sources/split", {}],
  ["POST", "sources/split/undo", {}],
  // what waits
  ["POST", "waiting/T0007", { do: "sent" }],
  ["POST", "waiting/T0007", { do: "unsent" }],
  ["POST", "waiting/T0007", { do: "answer", text: "Lhota" }],
  ["POST", "waiting/T0007", { do: "answer", text: "Lhota", first: true }],
  // the person's answer set right or taken back while no session took it (spec 185)
  ["POST", "tasks/T0007/answer", { do: "edit", text: "Lhota", expect: "2026-12-13T10:00:00.000Z" }],
  ["POST", "tasks/T0007/answer", { do: "undo", expect: "2026-12-13T10:00:00.000Z" }],
  ["POST", "waiting/T0007", { do: "retry" }],
  ["POST", "waiting/W-B-3", { do: "keep" }],
  // a finding of a wait's check set right or left, and back; the questions of a send with what each would change
  ...["fix", "unfix", "keep", "unkeep"].map((d): Case => ["POST", "waiting/T0007", { do: d }]),
  ...["import", "own"].map((d): Case => ["POST", "waiting/W-S-I0004", { do: d }]),
  ...["take", "keep", "undo"].map((d): Case => ["POST", "waiting/W-D", { do: d }]),
  ...["keep", "each", "undo"].map((d): Case => ["POST", "waiting/W-N-I0004", { do: d }]),
  ["GET", "waiting/W-S-I0004/preview"],
  ["GET", "waiting/W-D/preview"],
  ["GET", "waiting/W-N-I0004/preview"],
  // a file set aside, a branch off the lines, a history planned, a new line, an instruction, a list's task (spec 157)
  ["POST", "books/aside", { file: "x.jpg", do: "take" }],
  ["POST", "offline/B-P0003", { mode: "last" }],
  ["POST", "history/place", { place: "L0001" }],
  ["POST", "history/plan", { region: "x" }],
  ["POST", "directions", { person: "P0001", direction: "ancestors" }],
  ["POST", "directions/preview", { person: "P0001", direction: "ancestors" }],
  ["POST", "directions/suggest/S-A-P0007", { do: "close" }],
  ["POST", "tasks", { instruction: "Lhota" }],
  ["POST", "tasks/T0007/undo", { confirm: true }],
  ["POST", "lists/task", { list: "pl-1" }],
  ["POST", "group/place%3ALhota", { do: "sent" }],
  // facts
  ["POST", "facts/confirm", {}],
  ["POST", "facts/revert", {}],
  ["POST", "conflict/keep", {}],
  // the value a decision chose written into the fact (spec 196 §G.4)
  ["POST", "conflict/apply", {}],
  // history and places
  ["POST", "history/hide", {}],
  ["POST", "history/skip", {}],
  ["POST", "history/delete", {}],
  ["POST", "history/delete", { events: ["cz-x-0001"] }],
  ["POST", "history/delete", { region: "cz-x" }],
  ["POST", "history/delete", { all: true, do: "restore" }],
  ["POST", "history/hide", { events: ["cz-x-0001"], tree: true }],
  ["POST", "history/map", {}],
  ["POST", "history/first", {}],
  ["POST", "history/align", {}],
  ["POST", "history/align/undo", {}],
  ["POST", "quality/dismiss", {}],
  ["POST", "places/answer", {}],
  ["POST", "places/undo", {}],
  // lines and the queue
  ["POST", "directions/G3", {}],
  ["POST", "directions/G3/state", { state: "paused" }],
  ["POST", "directions/order", { order: ["G3"] }],
  ["POST", "directions/G3/gather/undo", {}],
  ["POST", "queue/T0007", {}],
  // what the bridge has its agent do as the app on the computer asks (spec 094 K3.15)
  ["POST", "verify", { person: "P1", dry: true }],
  ["POST", "verify/bulk", { scope: "tree" }],
  ["POST", "material/sort", { files: [SHA] }],
  ["GET", "material/sort/M3"],
  ["GET", "material/sort/run-1-x"],
  ["POST", "material/sort/M3/cancel", {}],
  ["POST", "batch/B5/done", { sort: true }],
  ["POST", "read", { files: [SHA] }],
  ["POST", "read/D4/again", {}],
  ["POST", "read/D4/cancel", {}],
  ["POST", "sources/read", {}],
  ["POST", "sources/S3/read/D4/task", {}],
  ["POST", "places/identify", { do: "queue" }],
  // the houses (spec 157 K1.1–K1.3): read, the history asked for, the person's word, a memory or files, the story asked for
  ["GET", "houses"],
  ["GET", "houses/A12"],
  ["GET", "houses/Lhota%7C12"],
  ["GET", "houses/Lhotka%7Cč.%20p.%2012"],
  ["POST", "houses/request", { house: "A12" }],
  ["POST", "houses/confirm", { house: "A12", what: "notSame" }],
  ["POST", "houses/material", { house: "A12", memory: { text: "…" } }],
  ["POST", "houses/story", { house: "A12" }],
  // its pictures asked to be taken in (spec 145 T14): as its story
  ["POST", "houses/picture", { house: "A12" }],
  // a task put aside, given up, brought back (spec 157 K1.4)
  ["POST", "queue/T0007", { do: "park" }],
  ["POST", "queue/T0007", { do: "drop" }],
  ["POST", "queue/T0007", { do: "wake" }],
  // runs
  ["POST", "runs/stop", {}],
  // finished now (spec 157 K3.3)
  ["POST", "runs/stop", { run: "run-1-x", finish: true }],
  ["POST", "verify/stop", {}],
  ["POST", "settings/runs", { max: 1 }],
  // a question asked again (spec 123 P2): anyone's
  ["POST", "settings/sort", { confirm: "ask" }],
  ["POST", "settings/run", { confirm: "ask" }],
  // the second reader of the scans turned off, nothing else of it (spec 193)
  ["POST", "settings/second-reader", { mode: "off" }],
  ["POST", "settings/read-together", { on: false }],
  // the tasks to look at again, all the agent decided of them
  ["GET", "review"],
  ["GET", "review/decided"],
  // a result of a task handed over taken in (spec 201 V4)
  ["GET", "handover/jobs/j1"],
  ["GET", `handover/files/${SHA}`],
  ["GET", `handover/files/${SHA}/plan`],
  ["GET", `handover/files/${SHA}/plan/new`],
  ["GET", `handover/files/${SHA}/scan/M0001`],
  ["GET", `handover/files/${SHA}/review`],
  ["GET", "handover/results/8b10f226"],
  ["GET", "tasks/T0001/undo"],
  ["POST", "handover/jobs/j1/cancel", {}],
  ["POST", `handover/files/${SHA}/review`, { base: "c81f02d9" }],
  ["POST", `handover/files/${SHA}/review/stop`, {}],
  ["POST", "handover/decide", { source: "other", decide: "human" }],
];

const DENIED: [...Case, string][] = [
  ["GET", "review/run", undefined, "review"],
  ["GET", "review/decided/T0001", undefined, "review"],
  // a task handed over to somebody, or by somebody (spec 201 §5): what would go, what returns, putting a file aside plainly
  // (the phone's comes in blocks), the acts said plainly, the agent chosen to decide
  ["GET", "handover/preview", undefined, "handover.preview"],
  ["GET", "handover/texts", undefined, "handover.texts"],
  ["GET", "handover/return/preview", undefined, "handover.return"],
  ["GET", "handover", undefined, "handover"],
  ["GET", "handover/files", undefined, "handover"],
  ["GET", "handover/files/abc", undefined, "handover"],
  ["GET", `handover/files/${SHA}/other`, undefined, "handover"],
  ["GET", `handover/files/${SHA}/review/stop`, undefined, "handover"],
  ["GET", `handover/files/${SHA}/plan/new/x`, undefined, "handover"],
  ["GET", "handover/jobs", undefined, "handover"],
  ["PUT", `handover/files/${SHA}`, undefined, "handover.put"],
  ["POST", "handover/texts-read", { task: "T0001", keys: [] }, "handover.texts-read"],
  ["POST", `handover/files/${SHA}/review/accept`, {}, "handover.files"],
  ["POST", `handover/files/${SHA}`, {}, "handover.files"],
  ["POST", "handover/jobs/j1", {}, "handover.jobs"],
  ["POST", "handover/decide", { source: "other", decide: "agent" }, "handover.decide"],
  ["POST", "handover/decide", { source: "other", decide: "agent", confirmed: true }, "handover.decide"],
  ["POST", "hypotheses", { decide: "agent", confirmed: true }, "hypotheses"],
  ["POST", "handover/decide", {}, "handover.decide"],
  ...["hand", "again", "open", "return", "reveal", "accept", "undo", "take-back", "hand-again", "snooze"].map((act): [...Case, string] => ["POST", `handover/${act}`, { file: SHA }, `handover.${act}`]),
  // the agent's work in a terminal (device/agent, the gateway's own), and what the bridge never takes so
  ["GET", "material/sort", undefined, "material.sort"],
  ["GET", "diary/other", undefined, "diary"],
  ["GET", "diary/search/x", undefined, "diary"],
  ["POST", "material/sort/M3", {}, "material.sort"],
  ["POST", "material/sort/M3/again", {}, "material.sort"],
  ["POST", "verify/other", {}, "verify"],
  ["POST", "health", { ai: ["G"] }, "health.run"],
  ["POST", "health/stop", {}, "health.stop"],
  ["POST", "audit/A-1a2b3c4d", { do: "accept" }, "audit.decide"],
  ["POST", "audit", { ids: ["A-1a2b3c4d"], do: "dismiss" }, "audit.decide"],
  ["GET", "health/C0001/x", undefined, "health"],
  ["POST", "read/D4", {}, "read"],
  ["POST", "read/D4/other", {}, "read"],
  ["GET", "sources/read", undefined, "sources.read"],
  ["POST", "sources/S3/read", {}, "sources.read"],
  ["POST", "sources/S3/read/D4/other", {}, "sources.read"],
  ["POST", "places/run", {}, "places.run"],
  ["POST", "history/kinds", {}, "history.kinds"],
  ["POST", "experiments", {}, "experiments"],
  ["POST", "intake", {}, "intake"],
  ["POST", "sourceTask", {}, "sourceTask"],
  ["POST", "hypotheses", {}, "hypotheses"],
  ["POST", "stories", {}, "stories"],
  // the history of the houses by itself on or off: a setting (spec 157: the computer's); anything else of the houses
  ["POST", "houses", { on: true }, "houses.auto"],
  ["POST", "houses/import", {}, "houses"],
  ["POST", "houses/A12/story", {}, "houses"],
  ["GET", "houses/A12/x", undefined, "houses"],
  ["PUT", "houses/A12", {}, "houses"],
  // consents are the person's at the computer alone (spec 094 K3.5): no path of a device grants one
  ["POST", "seal", {}, "seal"],
  ["POST", "seal/adopt", {}, "seal"],
  ["POST", "allow", { archive: "x" }, "allow"],
  ["POST", "allow/archive", {}, "allow"],
  ["POST", "archive", {}, "archive"],
  ["POST", "accept", {}, "accept"],
  ["POST", "unblock", {}, "unblock"],
  // the research's and the computer's settings
  ["POST", "live", { do: "stop" }, "live"],
  ["POST", "offline", {}, "offline"],
  ["POST", "books", {}, "books"],
  ["POST", "census", {}, "census"],
  ["POST", "settings/sort", {}, "settings.sort"],
  // a question taken away: only the Strom app on the computer (spec 123 P2)
  ["POST", "settings/sort", { confirm: "no" }, "settings.sort"],
  ["POST", "settings/sort", { confirm: "ask", more: 1 }, "settings.sort"],
  ["POST", "settings/run", { confirm: "no" }, "settings.run"],
  ["POST", "settings/run", {}, "settings.run"],
  // the default agent, its model and effort (spec 181): the computer's alone
  ["POST", "settings/agent", { agent: "codex", for: "all" }, "settings.agent"],
  ["POST", "settings/second-reader", { mode: "smart" }, "settings.second-reader"],
  ["POST", "settings/second-reader", { mode: "always", agent: "codex", for: "all" }, "settings.second-reader"],
  ["POST", "settings/second-reader", { mode: "off", for: "all" }, "settings.second-reader"],
  ["POST", "settings/second-reader", { mode: "off", verify: "always" }, "settings.second-reader"],
  ["POST", "settings/second-reader", {}, "settings.second-reader"],
  ["POST", "settings/read-together", { on: true }, "settings.read-together"],
  ["POST", "settings/read-together", { on: false, more: 1 }, "settings.read-together"],
  ["POST", "settings/read-together", {}, "settings.read-together"],
  ["GET", "readers/x", undefined, "readers"],
  ["POST", "readers", {}, "readers"],
  ["POST", "settings/other", { confirm: "ask" }, "settings"],
  ["POST", "adopt", {}, "adopt"],
  ["GET", "adopt", undefined, "adopt"],
  ["GET", "transfer", undefined, "transfer"],
  ["GET", "phone", undefined, "phone"],
  ["POST", "phone/pair", { mode: "app" }, "phone"],
  // decisions of this version the computer's alone (U9b brings them to devices)
  ["POST", "conflict/C4", { keep: "a" }, "conflict.decide"],
  ["POST", "sync/I12/undo", {}, "sync.undo"],
  // a wait answered otherwise than the person in the app does
  ["POST", "tasks/T0007/answer/x", {}, "tasks"],
  ["POST", "waiting/T0007", {}, "waiting.do"],
  ["POST", "waiting/W-B-3", { do: "sent" }, "waiting.branch"],
  // …each question of a send answered by its own words alone (spec 157 K3.2, K3.5), nothing granted by any of them
  ["POST", "waiting/W-S-I0004", { do: "keep" }, "waiting.keep"],
  ["POST", "waiting/W-D", { do: "each" }, "waiting.each"],
  ["POST", "waiting/W-D", { do: "sent" }, "waiting.sent"],
  ["POST", "waiting/W-N-I0004", { do: "take" }, "waiting.take"],
  ["POST", "waiting/T0007", { do: "import" }, "waiting.import"],
  ["POST", "waiting/T0007", { do: "check", check: "works" }, "waiting.check"],
  ["GET", "waiting/T0007/preview", undefined, "waiting"],
  ["POST", "waiting/W-D/x", { do: "keep" }, "waiting"],
  ["POST", "books/fix", {}, "books"],
  ["POST", "books/whole", {}, "books"],
  ["POST", "books/aside/x", {}, "books"],
  ["POST", "offline/B3/x", {}, "offline"],
  ["POST", "lists", {}, "lists"],
  ["POST", "directions/suggest", {}, "directions"],
  // a story approved, a hypothesis opened again: by the gateway's own device/…, never carried to the bridge
  ["POST", "story/P0001", { do: "final" }, "story"],
  ["POST", "hypothesis/H0001/reopen", {}, "hypothesis"],
  // files go by PUT /device/media; the stream of events is the gateway's own
  ["PUT", `media/${SHA}`, undefined, "media.put"],
  ["GET", "events", undefined, "events"],
  // methods and paths nobody named
  ["DELETE", "status", undefined, "delete.status"],
  ["PATCH", "facts/confirm", {}, "patch.facts"],
  ["GET", "nothing/known", undefined, "nothing"],
  ["POST", "status", {}, "status"],
  // the research's finds: read alone, as one word
  ["POST", "finds", {}, "finds"],
  ["PUT", "finds", {}, "finds"],
  ["DELETE", "finds", undefined, "delete.finds"],
  ["GET", "finds/x", undefined, "finds"],
  // the glance and the search: read alone, as one word
  ["POST", "glance", {}, "glance"],
  ["DELETE", "glance", undefined, "delete.glance"],
  ["GET", "glance/now", undefined, "glance"],
  ["POST", "people", {}, "people"],
  ["PUT", "people", {}, "people"],
  ["GET", "people/P1", undefined, "people"],
];

const MALFORMED: Case[] = [
  ["GET", ""],
  ["GET", "/status"],
  ["GET", "status/"],
  ["GET", "../config.json"],
  ["GET", "media/../../etc/passwd"],
  ["GET", "read/%2e%2e/page/1.jpg"],
  ["GET", "read/%2E%2E"],
  ["GET", "media%2f..%2fconfig"],
  ["GET", "status//work"],
  ["GET", "http://127.0.0.1:47990/status"],
  ["GET", "//evil.example/status"],
  ["GET", "status?x=1"],
  ["GET", "status#x"],
  ["GET", "status\\..\\x"],
  ["GET", "sta\u0000tus"],
  ["GET", `${SECRET}/status`],
  ["GET", `status/${SECRET}`],
  // encoded, or inside a word
  ["GET", `status/${[...SECRET].map((c) => `%${c.charCodeAt(0).toString(16)}`).join("")}`],
  ["GET", `status/${SECRET.slice(0, 3)}%${SECRET.charCodeAt(3).toString(16)}${SECRET.slice(4)}`],
  ["GET", `image/x${SECRET}`],
];

test("the gateway lets a device read the research and write what the person writes in the app — every group named", () => {
  for (const [m, p, b] of ALLOWED) {
    const r = deviceAllows(m, p, b, SECRET);
    assert.deepEqual(r, { ok: true, path: p }, `${m} ${p} ${JSON.stringify(b)}`);
  }
});

test("what only the computer does, and anything not named, is refused with its action", () => {
  for (const [m, p, b, action] of DENIED) assert.deepEqual(deviceAllows(m, p, b, SECRET), { ok: false, action }, `${m} ${p} ${JSON.stringify(b)}`);
});

test("a path that climbs, is encoded to climb, is doubled, an address of its own, or carries the bridge's secret: refused as a path", () => {
  for (const [m, p] of MALFORMED) assert.deepEqual(deviceAllows(m, p, undefined, SECRET), { ok: false, action: "path" }, JSON.stringify(p));
});

test("a path in any script passes as a word (a group's key with diacritics, NFC or NFD, Cyrillic)", () => {
  for (const key of ["place:Lhota u Lhotky", "místo:Lhotka", "место:Лхота", "místo:Lhota".normalize("NFD")]) {
    const p = `group/${key.replace(/ /g, "%20")}/note`;
    assert.equal(deviceAllows("GET", p).ok, true, p);
  }
});
