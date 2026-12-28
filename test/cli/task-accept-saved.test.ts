// The result of a task that writes another value over a name, a partner, a note, a place's name (spec 201 U5), by the real
// commands to the end: taken in and saved in the history, undone, taken in once more. What such a list holds is known by
// its words, so the check before the commit (core/guard.ts) sees the old item gone: only what the result replaced by the
// person's yes is excused, anything else missing still stops the whole. Made-up names only (Lhoták, Lhota).

import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { hasGit } from "../helpers.ts";
import type { AnyRecord, Family, Person, Place } from "../../src/core/model.ts";
import { Tree } from "../../src/core/tree.ts";
import { AT, type Raw } from "./task-cut.helpers.ts";
import { two, type Two } from "./task-two.helpers.ts";

const opts = { skip: !hasGit };
const tty = { tty: true };

/** Every file of the records by its number, without the task and the sessions, which say that it was taken in. */
function records(root: string): Map<string, string> {
  const at = path.join(root, "data");
  const all = (fs.readdirSync(at, { recursive: true, withFileTypes: true }) as fs.Dirent[]).filter((d) => d.isFile() && /^[A-Z]\d+\.json$/u.test(d.name) && !/^[TN]/u.test(d.name));
  return new Map(all.map((d) => [d.name.slice(0, -5), fs.readFileSync(path.join(d.parentPath, d.name), "utf8")]));
}
const git = (x: Two, ...a: string[]): string => execFileSync("git", a, { cwd: x.w.cwd, encoding: "utf8" }).trim();
const accept = (x: Two, file: string, own: boolean, ...more: string[]) => x.w.run(["task", "accept", file, "--yes", ...(own ? [] : ["--take", "all"]), ...more], tty);

/** Another name, one that had no given name, another partner, another note, another name of a place: done there, sent back. */
async function changed(t: TestContext, own: boolean): Promise<{ x: Two; file: string }> {
  const x = await two(t, own, (r) => {
    r.P0002!.names = [{ given: "Matěj", surname: "Lhoták" }, { given: "Matěj", surname: "Zkušební", kind: "alias" }];
    r.P0003!.names = [{ given: "", surname: "Lhotáková" }];
    r.P0002!.notes = [{ at: AT, by: "user", text: "Kovář." }, { at: "2026-01-03T03:04:05.000Z", by: "user", text: "Ze Lhoty." }];
  });
  const there = { ...tty, cwd: x.small };
  await x.there.ok(["person", "edit", "P0002", "--name", "Matouš /Lhotský/", "--reason", "přečteno znovu"], there);
  await x.there.ok(["person", "edit", "P0003", "--name", "Dorota /Lhotáková/", "--reason", "přečteno znovu"], there);
  await x.there.ok(["family", "edit", "F0002", "--remove", "P0005", "--reason", "jiná matka"], there);
  await x.there.ok(["family", "edit", "F0002", "--partner", "P0012"], there);
  await x.there.ok(["note", "edit", "P0002", "1", "Kovář ve Lhotě.", "--reason", "upřesněno"], there);
  const tree = Tree.open(x.small, x.there.env);
  tree.withTreeLock(() => {
    const l = structuredClone(tree.get<Place>("L0001")!);
    l.names[0]!.name = "Lhota Nová";
    tree.put(l, { op: "import", targets: [l.id], summary: "place", reason: "jiný název" });
    tree.commit("place");
  });
  const file = path.join(x.w.dir, "výsledek.zip");
  await x.there.ok(["task", "return", "--out", file], there);
  return { x, file };
}

for (const own of [false, true])
  test(`names, a partner, a note, a place's name of ${own ? "one's own computer" : "somebody else"}: taken in and saved, undone, taken in again`, opts, async (t) => {
    const { x, file } = await changed(t, own);
    const before = records(x.w.cwd);
    const head = git(x, "rev-parse", "HEAD");
    const saved = async (commits: number): Promise<void> => {
      assert.equal(git(x, "status", "--porcelain", "data", "strom.json"), "");
      assert.equal(git(x, "rev-list", "--count", `${head}..HEAD`), String(commits));
      await x.w.ok(["verify"]);
      await x.w.ok(["guard"]);
    };
    const written = (): void => {
      const now = x.tree();
      assert.deepEqual(now.get<Person>("P0002")!.names.map((n) => `${n.given} /${n.surname}/`), ["Matouš /Lhotský/", "Matěj /Zkušební/"]);
      assert.deepEqual(now.get<Person>("P0003")!.names.map((n) => `${n.given} /${n.surname}/`), ["Dorota /Lhotáková/"]);
      assert.deepEqual(now.get<Family>("F0002")!.partners, ["P0004", "P0012"]);
      assert.deepEqual(now.get<Person>("P0002")!.notes.map((n) => n.text), ["Kovář ve Lhotě.", "Ze Lhoty."]);
      assert.deepEqual(now.get<Place>("L0001")!.names.map((n) => n.name), ["Lhota Nová"]);
    };

    const first = await accept(x, file, own);
    assert.equal(first.code, 0, first.out + first.err);
    written();
    await saved(1);

    const undone = await x.w.run(["task", "undo", "T0001", "--yes"], tty);
    assert.equal(undone.code, 0, undone.out + undone.err);
    // a page of the app opened before it would send the undone back as its own: said here
    assert.match(undone.out, /V aplikaci Strom výzkum znovu načíst, než se v ní něco upraví/);
    const after = records(x.w.cwd);
    for (const [id, text] of before) assert.equal(after.get(id), text, id);
    await saved(2);

    const second = await accept(x, file, own);
    assert.equal(second.code, 0, second.out + second.err);
    written();
    await saved(3);
    // what was written with it (a task to look at again, no longer so) is in the history too: undone again
    await x.w.ok(["task", "undo", "T0001", "--yes"], tty);
    await saved(4);
  });

test("anything missing beside what the result replaced stops the whole, nothing of it is taken", opts, async (t) => {
  const { x, file } = await changed(t, false);
  const before = records(x.w.cwd);
  const head = git(x, "rev-parse", "HEAD");
  const put = Tree.prototype.putMany;
  // each in a record the result changes in the same list, and in one it does not touch there
  const losses: [string, RegExp, (r: AnyRecord & Raw) => void][] = [
    ["P0002", /P0002 names item removed: Matěj \/Zkušební\//u, (r) => void (r.names as unknown[]).pop()],
    ["P0002", /P0002 notes item removed: .*Ze Lhoty\./u, (r) => void (r.notes as unknown[]).pop()],
    ["P0002", /P0002 events item removed: E/u, (r) => void (r.events as unknown[]).pop()],
    ["F0002", /F0002 children item removed: P0002/u, (r) => void (r.children as unknown[]).pop()],
    ["F0002", /F0002 partners item removed: P0004/u, (r) => void (r.partners as unknown[]).shift()],
  ];
  for (const [id, said, lose] of losses) {
    const mock = t.mock.method(Tree.prototype, "putMany", function (this: Tree, ...a: Parameters<typeof put>) {
      const [inputs, ...rest] = a;
      put.call(this, inputs.map((r) => {
        if (r.id !== id) return r;
        const c = structuredClone(r) as AnyRecord & Raw;
        lose(c);
        return c;
      }), ...rest);
    });
    const r = await accept(x, file, false, "--json");
    mock.mock.restore();
    assert.equal(r.code, 1, r.out + r.err);
    assert.equal(r.json.code, "task.accept-commit");
    const problems = (r.json.details?.problems ?? r.json.problems) as { id: string; message: string }[];
    assert.deepEqual(problems.map((p) => said.test(`${p.id} ${p.message}`)), [true], JSON.stringify(problems));
    assert.deepEqual(records(x.w.cwd), before);
    assert.equal(git(x, "rev-parse", "HEAD"), head);
  }
  // and with nothing missing it goes through
  assert.equal((await accept(x, file, false)).code, 0);
});
