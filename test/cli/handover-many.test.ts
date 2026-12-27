// Several tasks as one file through the bridge (spec 201 U7b, core/handapp.ts and core/live-handover.ts), whoever sends
// them: the preview task by task, of a line too, what cannot go and why, how big each is and what would make the file
// smaller; handed over once for one `ask`; some taken back or all. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import { hasGit } from "../helpers.ts";
import { overSaid } from "../../src/core/handapp.ts";
import { cutHandable, eachAlone } from "../../src/core/handmany.ts";
import { packTask, TASK_PACK_LIMITS } from "../../src/core/taskpack.ts";
import { Tree } from "../../src/core/tree.ts";
import { app, done, newAsk, TO, type App } from "./handover-app.helpers.ts";
import { image, source, task, world } from "./task-cut.helpers.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const clean = (a: App) => assert.deepEqual(Tree.open(a.root, a.w.env).uncommitted(), []);
const states = (a: App, ids: string[]) => ids.map((id) => [a.task(id).state, !!a.task(id).handed]);

test("the preview of several: each with its size or why it stays, what they share; of a line; none; asked wrong", opts, async () => {
  const a = await app({
    change: (r) => {
      r.T0009 = task(["P0001"], ["B0001"], { what: "Hotovo", state: "done" });
      r.T0011 = task(["P0001"], ["B0001"], { what: "Úmrtí Vojtěcha Lhotáka", research: "G0001" });
      r.T0012 = task(["P0012"], ["B0001"], { what: "Sňatek svědka", research: "G0001" });
    },
  });
  try {
    const head = a.head();
    const one = (await a.get("handover/preview?task=T0001&to=person")).json;
    assert.deepEqual([one.tasks, one.shared], [undefined, undefined]);
    const four = (await a.get("handover/preview?task=T0004&to=person")).json;
    const p = (await a.get("handover/preview?tasks=T0001,T0009,T0004,T0007&to=person&seq=3")).json;
    assert.deepEqual([p.seq, p.task, p.can, p.for], [3, undefined, true, "person"], JSON.stringify(p));
    assert.deepEqual(p.tasks.map((t: any) => [t.id, t.can]), [["T0001", true], ["T0009", false], ["T0004", true], ["T0007", true]]);
    assert.deepEqual([p.tasks[0].bytes, p.tasks[2].bytes], [one.bytes, four.bytes]);
    assert.deepEqual([p.tasks[1].code, p.tasks[1].params.state, p.tasks[1].what, p.tasks[1].bytes], ["task.hand-state", "over", "Hotovo", undefined]);
    assert.deepEqual([p.tasks[3].about, p.about.map((x: any) => x.id), p.tasks[0].about], [["P0010"], ["P0010"], undefined]);
    // what they share goes once
    assert.ok(p.shared.people > 0, JSON.stringify(p.shared));
    const same = (await a.get("handover/preview?tasks=T0001,T0011&to=person")).json;
    assert.deepEqual([same.shared.scans, same.shared.sources], [one.counts.scans, one.counts.sources], JSON.stringify([same.shared, one.counts]));
    assert.ok(p.bytes < p.tasks.reduce((n: number, t: any) => n + (t.bytes ?? 0), 0));

    // a line: every task of it still ahead
    const line = (await a.get("handover/preview?line=G0001&to=person")).json;
    assert.deepEqual(line.tasks.filter((t: any) => t.can).map((t: any) => t.id), ["T0001", "T0002", "T0003", "T0004", "T0011", "T0012"]);
    // one alone, asked for as several, is said as several
    const alone = (await a.get("handover/preview?tasks=T0001&to=person")).json;
    assert.deepEqual([alone.tasks.map((t: any) => [t.id, t.bytes]), alone.bytes, alone.task], [[["T0001", one.bytes]], one.bytes, undefined]);

    const none = (await a.get("handover/preview?tasks=T0009&to=person")).json;
    assert.deepEqual([none.can, none.code, none.params.state, none.tasks.map((t: any) => t.id)], [false, "task.hand-state", "over", ["T0009"]]);
    const mixed = (await a.get("handover/preview?tasks=T0009,T0005&to=person")).json;
    assert.deepEqual([mixed.can, mixed.code, mixed.tasks.map((t: any) => [t.id, t.can])], [false, "task.hand-none", [["T0009", false], ["T0005", false]]], JSON.stringify(mixed));

    for (const [q, status, code] of [
      ["tasks=T0001,x&to=person", 400, "handover.body"], ["tasks=&to=person", 400, "handover.body"], ["line=T0001&to=person", 400, "handover.body"],
      ["task=T0001&tasks=T0004&to=person", 400, "handover.body"], ["line=G0099&to=person", 400, "handover.body"],
      [`tasks=${Array.from({ length: 201 }, (_, i) => `T${String(i + 1).padStart(4, "0")}`).join(",")}&to=person`, 400, "handover.body"],
    ] as const) {
      const r = await a.get(`handover/preview?${q}`);
      assert.deepEqual([r.status, r.json.code], [status, code], `${q.slice(0, 40)} ${JSON.stringify(r.json)}`);
    }
    assert.equal(a.head(), head);
    clean(a);
  } finally {
    await done(a);
  }
});

test("a text left here or read in the file of one task is so in the file of several, one of them about somebody living", opts, async () => {
  const a = await app({
    change: (r) => {
      (r.P0002 as { notes: unknown[] }).notes = [{ at: "2026-01-05T10:00:00.000Z", by: "user", text: "Křest viděla Vymyšlená, narozená 1990, telefon 601 234 567." }];
    },
  });
  try {
    const of = async (task: string) => (await a.get(`handover/texts?task=${task}&to=person`)).json.texts as any[];
    const [mine, hers] = [await of("T0001"), await of("T0007")];
    const all = (await a.get("handover/texts?tasks=T0001,T0007&to=person")).json.texts as any[];
    const [note, inAll] = [mine, all].map((l) => l.find((t) => t.id === "P0002" && /Křest viděla/u.test(t.text)));
    assert.ok(note && inAll, JSON.stringify(mine));
    assert.notEqual(inAll.key, note.key, "the year stays here in the file of both: what this test is about");
    const q = "handover/preview?tasks=T0001,T0007&to=person";
    const whole = (await a.get(q)).json;
    const less = (await a.get(`${q}&drop=${note.key}`)).json;
    assert.equal(less.texts.total, whole.texts.total - 1);
    assert.equal(less.marks.phones, 0);
    // read each in its own file: nothing is left to read; nor of two about nobody living
    for (const id of ["T0001", "T0004"]) await a.post("handover/texts-read", { task: id, keys: (await of(id)).map((t) => t.key) });
    assert.deepEqual((await a.get("handover/texts?tasks=T0001,T0004&to=person")).json.texts.filter((t: any) => !t.read), []);
    for (const [id, l] of [["T0001", mine], ["T0007", hers]] as const) await a.post("handover/texts-read", { task: id, keys: l.map((t) => t.key) });
    const left = (await a.get("handover/texts?tasks=T0001,T0007&to=person")).json.texts.filter((t: any) => !t.read);
    assert.deepEqual(left, []);
    assert.equal((await a.get(q)).json.texts.unread, 0);
  } finally {
    await done(a);
  }
});

test("handed over as one file, once for one ask; one that cannot go any more says so; some taken back, all, and again", opts, async () => {
  const a = await app();
  try {
    const tasks = ["T0001", "T0004", "T0008"];
    const body = await a.hand({ tasks });
    const plain = await a.post("handover/hand", body);
    assert.deepEqual([plain.status, plain.json.code], [403, "handover.person"]);
    // about somebody living: each named
    const living = await a.sealed("hand", await a.hand({ tasks: ["T0001", "T0007"] }));
    assert.deepEqual([living.status, living.json.code, living.json.params.tasks], [409, "task.hand-living", ["T0007"]], JSON.stringify(living.json));

    const [one, two] = await Promise.all([a.sealed("hand", body), a.sealed("hand", body)]);
    assert.deepEqual([one.status, two.json], [202, one.json], JSON.stringify([one, two]));
    const job = await a.job(one.json.job);
    assert.deepEqual([job.state, job.tasks, job.whatOuts.map((x: any) => x.id)], ["done", tasks, tasks], JSON.stringify(job));
    assert.equal(a.files().length, 1);
    assert.deepEqual(states(a, tasks), tasks.map(() => ["waiting", true]));
    const h = a.task().handed!.id;
    assert.ok(tasks.every((id) => a.task(id).handed!.id === h));
    clean(a);
    const waiting = (await a.get("status")).json.waiting.filter((x: any) => x.handed);
    assert.equal(waiting.length, 3);
    assert.ok(waiting.every((x: any) => x.handed.handover === h && x.handed.group.tasks === 3 && x.handed.group.returned === 0), JSON.stringify(waiting));

    // one of them is handed over meanwhile: nothing goes, the preview as it is now
    const late = await a.sealed("hand", { ...body, ask: newAsk(), tasks: ["T0001", "T0002"] });
    assert.deepEqual([late.status, late.json.code], [409, "handover.moved"], JSON.stringify(late.json));
    assert.deepEqual(late.json.params.preview.tasks.map((t: any) => [t.id, t.can]), [["T0001", false], ["T0002", true]]);

    const said = await a.sealed("take-back", { ask: newAsk(), handover: h, tasks: ["T0004"] });
    assert.deepEqual([said.status, said.json.tasks, said.json.undo, said.json.task], [200, [{ id: "T0004", state: "open" }], true, undefined], JSON.stringify(said.json));
    assert.deepEqual(states(a, tasks), [["waiting", true], ["open", false], ["waiting", true]]);
    const stray = await a.sealed("take-back", { ask: newAsk(), handover: h, tasks: ["T0002"] });
    assert.deepEqual([stray.status, stray.json.code], [404, "handover.none"], JSON.stringify(stray.json));
    const put = await a.sealed("snooze", { ask: newAsk(), handover: h });
    assert.deepEqual([put.status, put.json.tasks.length, !!put.json.until], [200, 2, true], JSON.stringify(put.json));
    // the last taking back undone, then all of them
    const again = await a.sealed("hand-again", { ask: newAsk(), handover: h });
    assert.deepEqual([again.status, again.json.tasks], [200, [{ id: "T0004", state: "waiting" }]], JSON.stringify(again.json));
    const all = { ask: newAsk(), handover: h };
    const back = await a.sealed("take-back", all);
    assert.deepEqual([back.status, back.json.tasks.map((t: any) => t.id), back.json.undo], [200, tasks, true], JSON.stringify(back.json));
    assert.deepEqual((await a.sealed("take-back", all)).json, back.json);
    const head = a.head();
    assert.equal((await a.sealed("take-back", { ...all, ask: newAsk() })).status, 200);
    assert.equal(a.head(), head);
    assert.deepEqual((await a.sealed("hand-again", { ask: newAsk(), handover: h })).json.tasks.map((t: any) => t.id), tasks);
    assert.deepEqual(states(a, tasks), tasks.map(() => ["waiting", true]));
    clean(a);
    assert.equal((await a.sealed("hand", { ...body, ask: newAsk(), tasks: ["T0001", "x"] })).status, 400);
    assert.equal(a.w.env.STROM_TREE, undefined);
    assert.equal(a.task().handovers!.at(-1)!.to, TO);
  } finally {
    await done(a);
  }
});

test("too big a file of several: the images as of one, and the tasks by what nobody else needs of them; never all of them", opts, async () => {
  const { w, shared } = await world((r) => {
    r.M0020 = image("svědek", { recordset: "B0001", image: 20 });
    r.S0020 = source("Křest svědka", { recordset: "B0001", media: ["M0020"] });
    r.T0008 = task(["P0012", "S0020"], ["B0001"], { what: "Křest svědka" });
    r.T0011 = task(["P0001"], ["B0001"], { what: "Úmrtí Vojtěcha Lhotáka" });
  });
  try {
    const tree = Tree.open(w.cwd, w.env);
    const how = { audience: "other" as const, with: [], without: [], shared };
    const ids = ["T0001", "T0011", "T0008"];
    const { cut } = cutHandable(tree, w.env, ids, how);
    const p = packTask(tree, ids, { ...how, cut });
    const each = eachAlone(tree, ids, how);
    const max = TASK_PACK_LIMITS.total;
    const over = overSaid({ ...p, over: { what: "total", is: max + 1, max } }, each)!;
    const tasks = over.omit.filter((x) => "task" in x) as { task: string; bytes: number }[];
    const own = p.cut.files.find((f) => f.id === "M0020")!.bytes;
    // the two of the same person hold the same images: without either alone nothing is saved
    assert.deepEqual(tasks, [{ task: "T0008", bytes: own }]);
    assert.ok(over.omit.some((x) => "scan" in x));
    // too many records: a task fewer helps, images or not; one always stays
    assert.equal(overSaid({ ...p, over: { what: "count", is: 6000, max: 5000 } }, each)!.omit.filter((x) => "task" in x).length, 2);
    assert.ok(overSaid({ ...p, over: { what: "image", is: max, max: 1 } }, each)!.omit.every((x) => "scan" in x));
    assert.ok(overSaid({ ...p, over: { what: "total", is: max + 1, max } })!.omit.every((x) => "scan" in x));
  } finally {
    await w.cleanup();
  }
});
