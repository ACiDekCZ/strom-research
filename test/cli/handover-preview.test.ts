// What the Strom app is told before a task is handed over (spec 201 U1: GET handover/preview, handover/texts, POST
// handover/texts-read; core/handapp.ts): the same file the terminal's preview is of, a living person named nowhere but in
// `about`, each scan with why it stays, the texts one by one; why nothing can go is said, not refused. Nothing is written
// into the research. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { app, done, TO } from "./handover-app.helpers.ts";
import { AT, image, task } from "./task-cut.helpers.ts";

const opts = { skip: !hasGit, timeout: 240_000 };

test("the preview and the texts: what the terminal says, a living person only in `about`, nothing written", opts, async () => {
  const a = await app({
    change: (r) => {
      (r.P0002 as { notes: unknown[] }).notes = [{ at: AT, by: "user", text: "Vnučka Jitka Vymyšlená, doma Jitkuška Vymyšlená, telefon 601 234 567." }];
    },
  });
  try {
    const { w } = a;
    const head = a.head();
    const p = (await a.get("handover/preview?task=T0001&to=person&seq=7")).json;
    const terminal = (await w.ok(["task", "hand", "T1", "--to", TO, "--json"], { tty: true })).json.preview;
    assert.deepEqual([p.seq, p.task, p.for, p.can, p.missing], [7, { id: "T0001", what: "Křest Vojtěcha Lhotáka" }, "person", true, 0]);
    assert.equal(p.bytes, terminal.bytes);
    assert.equal(p.counts.livingBare, 1);
    assert.equal(p.counts.scans, terminal.files.length);
    assert.deepEqual(p.about, []);
    assert.match(p.fileName, /^T0001 Vojtěch Lhoták \d{4}-\d{2}-\d{2}\.zip$/u);
    assert.deepEqual(p.scans.map((s: any) => [s.id, s.in, s.why]), [["M0001", true, undefined], ["M0003", false, "family"], ["M0004", true, undefined]]);
    assert.doesNotMatch(JSON.stringify(p), /Jitk|Vymyšlen/u);
    assert.deepEqual(p.marks.phones, 1);
    assert.ok(p.marks.names >= 1);

    // the texts: those marked among them, each mark where the text says it
    const { texts } = (await a.get("handover/texts?task=T0001&to=person")).json;
    assert.equal(texts.length, p.texts.total);
    assert.equal(p.texts.unread, texts.length);
    const note = texts.find((t: any) => t.id === "P0002" && t.marks);
    assert.deepEqual([note.drop, note.read], [true, false]);
    // her name as written is not there at all; what may be her is marked
    assert.match(note.text, /^Vnučka Žijící osoba, doma Jitkuška/u);
    assert.ok(note.marks.some((m: any) => m.why === "name" && note.text.slice(m.from, m.to) === "Vymyšlená"), JSON.stringify(note));
    assert.ok(note.marks.some((m: any) => m.why === "phone" && note.text.slice(m.from, m.to).includes("601 234 567")));
    assert.ok(texts.every((t: any) => /^[0-9a-f]{16}$/.test(t.key) && t.on && t.kind));

    // a text left here: its marks go with it, the file is another one
    const without = (await a.get(`handover/preview?task=T0001&to=person&drop=${note.key}`)).json;
    assert.deepEqual([without.marks.phones, without.texts.total], [0, p.texts.total - 1]);
    assert.notEqual(without.bytes, p.bytes);
    // still offered to be put back
    assert.equal((await a.get(`handover/texts?task=T0001&to=person&drop=${note.key}`)).json.texts.length, texts.length);

    // read through: on this computer only, for each task the same text is in
    const keys = texts.map((t: any) => t.key);
    assert.deepEqual((await a.post("handover/texts-read", { task: "T0001", keys: keys.slice(0, 1) })).json, { unread: keys.length - 1 });
    assert.deepEqual((await a.post("handover/texts-read", { task: "T0001", keys })).json, { unread: 0 });
    assert.equal((await a.get("handover/preview?task=T0001&to=person")).json.texts.unread, 0);

    // scans added and left out; for the person's own computer nothing is protected
    const other = (await a.get("handover/preview?task=T0001&to=person&with=M0003&without=M0004")).json;
    assert.deepEqual(other.scans.map((s: any) => [s.id, s.in]), [["M0001", true], ["M0003", true], ["M0004", false]]);
    const own = (await a.get("handover/preview?task=T0001&to=computer")).json;
    assert.deepEqual([own.for, own.counts.livingBare, own.scans.every((s: any) => s.in && !s.why)], ["computer", 0, true]);

    // of what was asked wrong: which field
    for (const [q, field] of [["to=person", "task"], ["task=T0001&to=all", "to"], ["task=T0001&to=person&with=P0001", "with"], ["task=T0001&to=person&drop=x", "drop"], ["task=T0001&to=person&seq=a", "seq"]]) {
      const r = await a.get(`handover/preview?${q}`);
      assert.deepEqual([r.status, r.json.code, r.json.params.field], [400, "handover.body", field], q);
    }
    assert.equal((await a.get("handover/preview?task=T0099&to=person")).status, 404);
    assert.equal(a.head(), head);
    assert.deepEqual(Tree.open(w.cwd, w.env).uncommitted(), []);
    assert.deepEqual(a.files(), []);
  } finally {
    await done(a);
  }
});

test("a task about somebody living: named in `about`, not in the name of the file; a task that cannot go says why", opts, async () => {
  const a = await app({
    change: (r) => {
      r.T0009 = task(["P0001"], ["B0001"], { what: "Hotový úkol", state: "done", result: "Nalezeno." });
      r.M0001 = image("jedna", { recordset: "B0001", image: 5, url: "https://matriky.example.org/5" });
    },
    before: (w) => {
      fs.writeFileSync(path.join(w.env.STROM_CONFIG_DIR!, "archives.json"), JSON.stringify({ archives: { "matriky.example.org": { floor: "restricted", floorBy: "person", floorAt: AT } } }));
    },
  });
  try {
    const p = (await a.get("handover/preview?task=T0007&to=person")).json;
    assert.deepEqual(p.about, [{ id: "P0010", name: "Jitka Vymyšlená", born: "1990" }]);
    assert.doesNotMatch(p.fileName, /Jitk|Vymyšlen|1990/u);
    assert.doesNotMatch(p.whatOut, /Jitk|Vymyšlen/u);
    // an archive that lets nothing be passed on: which, and that the app does not offer it
    const scans = (await a.get("handover/preview?task=T0001&to=person")).json.scans;
    assert.deepEqual(scans[0], { id: "M0001", title: "Křest 1850", bytes: 5, in: false, why: "archive", host: "matriky.example.org", locked: true });

    const over = (await a.get("handover/preview?task=T0009&to=person&seq=2")).json;
    assert.deepEqual(over, { seq: 2, task: { id: "T0009", what: "Hotový úkol" }, for: "person", can: false, code: "task.hand-state", params: { ...over.params, state: over.params.state } });
    assert.equal(typeof over.params.state, "string");
    await a.w.ok(["task", "hand", "T1", "--to", TO, "--yes"], { tty: true });
    const handed = (await a.get("handover/preview?task=T0001&to=person")).json;
    assert.deepEqual([handed.can, handed.code], [false, "task.handed"]);
    const again = await a.get(`handover/preview?task=T0001&to=person&again=${a.task().handed!.id}`);
    assert.equal(again.json.can, true, JSON.stringify(again.json));
    // its texts still said (looked through before it is made again)
    assert.equal((await a.get("handover/texts?task=T0001&to=person")).status, 200);
  } finally {
    await done(a);
  }
});
