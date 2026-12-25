// Many files of the material written at once (POST /material/save, strom input save, feature material.save): one commit,
// each file whole or not at all, what takes it back; the same write's id again (the answer lost, the bridge started
// anew, its strom killed on the way) writes nothing twice and answers what the first one did.

import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { create } from "../../src/core/records.ts";
import { materialPersons } from "../../src/core/material.ts";
import type { Input } from "../../src/core/model.ts";

const opts = { skip: !hasGit };
const app = { Origin: "https://beta.stromapp.info", "Content-Type": "application/json" };

type Body = Record<string, unknown> & { results: Record<string, unknown>[]; files: { id: string; title?: string; persons?: string[] }[] };
function post(url: string, body: unknown, headers: Record<string, string> = app): Promise<{ status: number; body: Body; headers: http.IncomingHttpHeaders }> {
  return new Promise((resolve, reject) => {
    const req = http.request(url, { method: "POST", agent: false, headers }, (res) => {
      const chunks: Buffer[] = [];
      res.on("data", (d: Buffer) => chunks.push(d));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, body: JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}") as Body, headers: res.headers }));
    });
    req.on("error", reject);
    req.end(typeof body === "string" ? body : JSON.stringify(body));
  });
}
const git = (dir: string, ...a: string[]) => execFileSync("git", ["-C", dir, ...a], { encoding: "utf8" }).trim();
const commits = (dir: string) => Number(git(dir, "rev-list", "--count", "HEAD"));
const op = (n: number) => `3f0c0000-0000-4000-a000-${String(n).padStart(12, "0")}`;

/** A research with `n` files of the material and three people; I0002 is P0003's already. */
async function research(n: number): Promise<{ w: World; ids: string[] }> {
  const w = new World();
  await w.ready(`research ${JSON.stringify([n])}`, async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M", "--born", "1890"]);
    await w.ok(["person", "add", "Евa /Лхотакова/", "--sex", "F"]);
    await w.ok(["person", "add", "Marie /Lhotáková/", "--sex", "F"]);
  });
  const tree = Tree.open(w.cwd, w.env);
  const ids: string[] = [];
  tree.withTreeLock(() => {
    for (let i = 1; i <= n; i++) {
      const sha = crypto.createHash("sha256").update(`photo ${i}`).digest("hex");
      ids.push(create<Input>(tree, "input", { name: `IMG_${i}.jpg`, file: `inputs/IMG_${i}.jpg`, sha, kind: "photo", state: "new", from: "the Strom app", title: `IMG_${i}`, notes: [], ...(i === 2 ? { persons: ["P0003"] } : {}) } as never, (id) => `+${id}`).id);
    }
    tree.commit("files");
  });
  return { w, ids };
}
/** The files as a write may change them. */
const state = (w: World, ids: string[]) => {
  const t = Tree.open(w.cwd, w.env);
  return ids.map((id) => {
    const i = t.get<Input>(id)!;
    return { id, title: i.title ?? "", kind: i.materialKind ?? "", date: i.date ?? "", persons: materialPersons(t, i).sort() };
  });
};
const opsOf = (w: World) => Tree.open(w.cwd, w.env).readOps().filter((o) => o.op === "input.edit" || o.op === "input.assign").length;
const live = async (w: World) => ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
/** What takes a write back, made of its answer alone (as the app makes it). */
const back = (b: Body) => b.results.flatMap((r) => (r.ok && r.changed ? [{ id: r.id, ...(r.was as object), add: r.removed, remove: r.added }] : []));

test("18 files in one write: one commit, one refused stays as it was and says why, the answer takes it all back; the same id again, the bridge started anew, writes nothing", opts, async () => {
  const { w, ids } = await research(18);
  let url = await live(w);
  try {
    const status = (await (await fetch(`${url}/status`, { headers: { Origin: app.Origin } })).json()) as { features: string[] };
    assert.ok(status.features.includes("material.save"));
    const before = state(w, ids);
    const items = ids.map((id, i) => ({ id, ...(i < 12 ? { title: `Svatba v Lhotě ${i}`.normalize("NFD"), kind: "photo", date: "1932" } : {}), add: i === 4 ? ["P0001", "P0099"] : ["P0001", "P0002"], ...(i === 1 ? { remove: ["P0003"] } : {}) }));
    const n = commits(w.cwd);
    const got = await post(`${url}/material/save`, { op: op(1), items });
    assert.equal(got.status, 200, JSON.stringify(got.body));
    assert.equal(commits(w.cwd), n + 1);
    assert.equal(git(w.cwd, "status", "--porcelain", "--", "data"), "");
    assert.deepEqual(got.body.results.map((r) => r.id), ids);
    assert.deepEqual(got.body.results[0], { id: ids[0], ok: true, changed: true, was: { title: "IMG_1", kind: "", date: "" }, added: ["P0001", "P0002"], removed: [], addedHouses: [], removedHouses: [] });
    assert.deepEqual([got.body.results[1]!.added, got.body.results[1]!.removed], [["P0001", "P0002"], ["P0003"]]);
    const { error, ...bad } = got.body.results[4]!;
    assert.deepEqual(bad, { id: ids[4], ok: false, code: "material.person", params: { id: "P0099" } });
    assert.match(String(error), /P0099/u);
    assert.deepEqual(state(w, [ids[4]!]), [before[4]], "nothing of the refused one, its title neither");
    assert.deepEqual(got.body.files.map((f) => f.id).sort(), ids.filter((_, i) => i !== 4).sort());
    assert.equal(got.body.files.find((f) => f.id === ids[0])!.title, "Svatba v Lhotě 0".normalize("NFC"), "as it is after the write");
    assert.equal(got.body.head, git(w.cwd, "rev-parse", "HEAD"));
    assert.equal(got.body.parent, git(w.cwd, "rev-parse", "HEAD~1"));
    const after = state(w, ids);

    // the answer lost, the bridge started anew, another write between: the first one's answer, nothing written
    await w.ok(["live", "stop"]);
    await w.ok(["input", "edit", ids[17]!, "--title", "Jiné"]);
    url = await live(w);
    const ops = opsOf(w);
    const again = await post(`${url}/material/save`, { op: op(1), items });
    assert.equal(again.status, 200);
    assert.equal(again.body.again, true);
    for (const k of ["op", "results", "kept", "parent", "head"]) assert.deepEqual(again.body[k], got.body[k], k);
    assert.equal(opsOf(w), ops);
    assert.equal(commits(w.cwd), n + 2);
    // the same id with another content
    const other = await post(`${url}/material/save`, { op: op(1), items: items.slice(1) });
    assert.deepEqual([other.status, other.body.code], [409, "material.op"]);
    assert.equal(other.headers["retry-after"], undefined);

    await w.ok(["input", "edit", ids[17]!, "--title", String(after[17]!.title)]);
    const undone = await post(`${url}/material/save`, { op: op(2), items: back(got.body) });
    assert.equal(undone.status, 200);
    assert.ok(undone.body.results.every((r) => r.ok), JSON.stringify(undone.body.results));
    assert.deepEqual(state(w, ids), before);
  } finally {
    await w.ok(["live", "stop"]);
  }
  w.cleanup();
});

test("nothing to write makes no commit; every file refused is 200 with why; a body of another shape is refused whole", opts, async () => {
  const { w, ids } = await research(4);
  const url = await live(w);
  try {
    const save = (body: unknown, h?: Record<string, string>) => post(`${url}/material/save`, body, h);
    const n = commits(w.cwd);
    const same = await save({ op: op(1), items: [{ id: ids[0], title: "IMG_1" }, { id: ids[1], add: ["P0003"] }] });
    assert.deepEqual(same.body.results, [{ id: ids[0], ok: true, changed: false }, { id: ids[1], ok: true, changed: false }]);
    assert.equal(same.body.head, same.body.parent);
    const none = await save({
      op: op(2),
      items: [{ id: "I0999", title: "x" }, { id: ids[0], date: "včera" }, { id: ids[1], title: 5 }, { id: ids[2], add: ["P0001"], remove: ["P0001"] }],
    });
    assert.equal(none.status, 200);
    assert.deepEqual(none.body.results.map((r) => [r.ok, r.code]), [[false, "material.file"], [false, "material.date"], [false, "material.body"], [false, "material.body"]]);
    assert.deepEqual(none.body.files, []);
    const shapes = await save({ op: op(3), items: [{ id: ids[0] }, { id: ids[1], noSort: true }, { id: ids[2], title: "a\ud83d" }, { id: ids[3], kind: "x" }, { id: "nic", title: "x" }] });
    assert.deepEqual([shapes.status, shapes.body.results.map((r) => r.code)], [200, Array(5).fill("material.body")]);
    const item = { id: ids[0], title: "x" };
    for (const body of [{ items: [item] }, { op: "x", items: [item] }, { op: "../../../../strom.json", items: [item] }, { op: op(4) }, { op: op(4), items: [] }, { op: op(4), items: [item, { id: ids[0]!.toLowerCase(), kind: "photo" }] }, { op: op(4), items: ["I0001"] }, { op: op(4), items: Array.from({ length: 501 }, (_, i) => ({ id: `I${i + 1}`, title: "x" })) }, "[]"]) {
      const r = await save(body);
      assert.deepEqual([r.status, r.body.code], [400, "material.body"], JSON.stringify(body).slice(0, 100));
    }
    const { Origin: _, ...page } = app;
    assert.equal((await save({ op: op(4), items: [item] }, page)).body.code, "app.only");
    assert.equal(commits(w.cwd), n);
    // the same write sent twice at once: written once, both answered with it
    const twice = await Promise.all([save({ op: op(5), items: [item] }), save({ op: op(5), items: [item] })]);
    assert.deepEqual(twice.map((r) => r.status), [200, 200]);
    assert.deepEqual(twice[0].body.results, twice[1].body.results);
    assert.deepEqual(twice.map((r) => r.body.again === true).sort(), [false, true]);
    assert.equal(commits(w.cwd), n + 1);
  } finally {
    await w.ok(["live", "stop"]);
  }
  w.cleanup();
});

/** strom input save of these items, killed as `at` says: after so many operations, all written and not committed, or once its commit is made. */
function killed(w: World, id: string, items: unknown[], at: number | "written" | "committed"): void {
  const src = path.join(import.meta.dirname, "..", "..", "src");
  const script = [
    `import { Tree } from ${JSON.stringify(path.join(src, "core", "tree.ts"))};`,
    `import { saveMaterial } from ${JSON.stringify(path.join(src, "core", "materialsave.ts"))};`,
    `const tree = Tree.open(${JSON.stringify(w.cwd)}, process.env);`,
    `let left = ${typeof at === "number" ? at : -1};`,
    `const put = tree.appendOp.bind(tree);`,
    `const end = () => process.kill(process.pid, "SIGKILL");`,
    `tree.appendOp = (o) => { const r = put(o); if (--left === 0) end(); return r; };`,
    `tree.withTreeLock(() => { saveMaterial(tree, ${JSON.stringify({ op: id, items })}, "app"); if (${at === "written"}) end(); tree.commit("the write"); });`,
    `end();`,
  ].join("\n");
  const r = spawnSync(process.execPath, ["--input-type=module", "-e", script], { env: { ...w.env, STROM_FOR_APP: "1" } as NodeJS.ProcessEnv, cwd: w.cwd, encoding: "utf8" });
  assert.equal(r.status === 0, false, "killed");
  assert.doesNotMatch(r.stderr ?? "", /Error/u);
}

test("a write killed on the way — between its files, before its commit, or committed and never said — is brought to its end by the same id: all written once, the answer whole", { skip: opts.skip || process.platform === "win32" }, async () => {
  const one = async (at: 3 | "written" | "committed") => {
    const { w, ids } = await research(6);
    const before = state(w, ids);
    const items = ids.map((id, i) => ({ id, title: `Svatba ${i}`, add: ["P0001"] }));
    killed(w, op(7), items, at);
    const url = await live(w);
    try {
      const got = await post(`${url}/material/save`, { op: op(7), items });
      assert.equal(got.status, 200, `${at}: ${JSON.stringify(got.body)}`);
      assert.deepEqual(got.body.results, ids.map((id, i) => ({ id, ok: true, changed: true, was: { title: `IMG_${i + 1}` }, added: ["P0001"], removed: [], addedHouses: [], removedHouses: [] })), String(at));
      // (an operation logged whose file never came is written again: one more; all written, one more for the commit)
      assert.equal(opsOf(w), at === "committed" ? 12 : 13, `${at}: nothing written twice`);
      assert.deepEqual(state(w, ids).map((f) => [f.title, f.persons]), ids.map((_, i) => [`Svatba ${i}`, i === 1 ? ["P0001", "P0003"] : ["P0001"]]));
      assert.equal(git(w.cwd, "status", "--porcelain", "--", "data"), "");
      const undone = await post(`${url}/material/save`, { op: op(8), items: back(got.body) });
      assert.equal(undone.status, 200);
      assert.deepEqual(state(w, ids), before);
      assert.equal((await w.run(["check"])).code, 0);
    } finally {
      await w.ok(["live", "stop"]);
    }
    w.cleanup();
  };
  await Promise.all(([3, "written", "committed"] as const).map(one));
});

test("strom input save: what was written and what was not in the research's language; an answer kept beside the research and changed by hand is as none; at most 200 kept", opts, async () => {
  const { w, ids } = await research(2);
  const items = JSON.stringify([{ id: ids[0], title: "Svatba", add: ["P0001"] }, { id: ids[1], add: ["P0099"] }]);
  const dir = path.join(w.cwd, ".strom", "cache", "material-saves");
  const first = (await w.ok(["input", "save", "--items", items, "--op", op(1), "--json"])).json as Body;
  assert.deepEqual(first.results.map((r) => r.ok), [true, false]);
  assert.match((await w.ok(["input", "save", "--items", items, "--op", op(1)])).out, /Written already|už proběhl/u);
  const file = path.join(dir, `${op(1)}.json`);
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replaceAll("IMG_1", "podvrh"));
  const forged = (await w.ok(["input", "save", "--items", items, "--op", op(1), "--json"])).json as Body;
  assert.equal(forged.again, undefined);
  assert.deepEqual(forged.results[0], { id: ids[0], ok: true, changed: false });
  const shown = await w.ok(["input", "save", "--items", JSON.stringify([{ id: ids[1], title: "Dům", add: ["P0002"] }, { id: "I0999", title: "x" }])]);
  assert.match(shown.out, new RegExp(ids[1]!, "u"));
  assert.match(shown.out, /I0999: /u);
  for (let i = 0; i < 230; i++) fs.writeFileSync(path.join(dir, `${op(1000 + i)}.json`), "{}");
  await w.ok(["input", "save", "--items", JSON.stringify([{ id: ids[1], title: "Chalupa" }]), "--op", op(2)]);
  assert.equal(fs.readdirSync(dir).length, 200);
  assert.ok(fs.existsSync(path.join(dir, `${op(2)}.json`)));
  assert.equal((await w.run(["input", "save"])).code === 0, false);
  assert.equal((await w.run(["input", "save", "--items", "{"])).code === 0, false);
  w.cleanup();
});
