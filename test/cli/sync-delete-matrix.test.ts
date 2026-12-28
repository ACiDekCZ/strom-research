// The matrix of deletions of the Strom app (its rows and rules: sync-delete-matrix.helpers.ts), part 1 of 4.
import test from "node:test";
import assert from "node:assert/strict";
import { hasGit } from "../helpers.ts";
import { notesHome, readGedcom, saidIn, snapshotOfTree } from "../../src/core/sync.ts";
import type { Conflict, Person, Task } from "../../src/core/model.ts";
import { Tree } from "../../src/core/tree.ts";
import { asApp, ASKS, changed, copyOf, given, head, inRecord, matrix, off, on, open, PERSON, ROWS, runs, send, state, waits, withoutPerson, withoutRecord } from "./sync-delete-matrix.helpers.ts";

runs(0, 4);

test("a deleted couple made anew by hand, its wedding without a source: the wedding comes back with the sources it had", { skip: !hasGit, timeout: 180_000 }, async () => {
  const { w, text, intake } = await matrix();
  try {
    const was = state(w);
    const gone = await send(w, on(withoutRecord("F0004")(text), intake));
    // written again in the app: the same words, no number of the research, no source
    const anew = inRecord(text, "F0004", (r) =>
      r.replace(/\n2 (?:_STROM_EID|SOUR|NOTE) [^\n]*(?:\n[3-9][^\n]*)*/gu, ""),
    );
    const back = await send(w, on(anew, gone.intake));
    assert.deepEqual(changed(was, state(w)), { gone: [], came: [] });
    assert.deepEqual((await send(w, on(anew, back.intake))).changes, []);
    assert.deepEqual(state(w), was);
    assert.deepEqual(waits(w), []);
  } finally {
    w.cleanup();
  }
});

test("a file in the app's own words says what the research does, nothing more and nothing less", { skip: !hasGit, timeout: 180_000 }, async () => {
  const { w } = await matrix();
  try {
    const tree = Tree.open(w.cwd, w.env);
    const app = notesHome(tree, readGedcom(asApp(given(w, "treeA")), "en", { media: false }));
    assert.deepEqual([...saidIn(app)].sort(), [...saidIn(snapshotOfTree(tree))].sort());
  } finally {
    w.cleanup();
  }
});

test("a question of a deletion closed by putting the thing back leaves the open tasks as they were; decided, they are to look at again", { skip: !hasGit, timeout: 180_000 }, async () => {
  const { w, text, intake } = await matrix();
  try {
    await w.ok(["task", "add", "Najít úmrtí Josefa Lhotáka", "--level", "link", "--where", "matrika zemřelých Lhota", "--why", "doloží rok", "--done-when", "zápis nalezen", "--about", "P1"]);
    const reviews = () => open(w).list<Task>("task").filter((t) => t.review).length;
    const birth = off("P0001", /^1 BIRT/u);
    const gone = await send(w, on(birth(text), intake));
    assert.equal(waits(w).length, 1);
    const back = await send(w, on(text, gone.intake));
    assert.deepEqual(waits(w), []);
    assert.equal(reviews(), 0);
    await send(w, on(birth(text), back.intake));
    await w.ok(["conflict", "resolve", waits(w)[0]!.id, "--take", "user", "--reasoning", "je to tak"], PERSON);
    assert.equal(reviews(), 1);
  } finally {
    w.cleanup();
  }
});

test("someone deleted in the app and put back: their tasks are not to look at again — a record gives them or not, undone in the app or by strom sync undo", { skip: !hasGit, timeout: 300_000 }, async () => {
  const { w, text, intake } = await matrix();
  try {
    const add = (id: string) => w.ok(["task", "add", `Najít úmrtí ${id}`, "--level", "link", "--where", "matrika zemřelých Lhota", "--why", "doloží rok", "--done-when", "zápis nalezen", "--about", id]);
    const marks = () => open(w).list<Task>("task").flatMap((t) => (t.review?.changes ?? []).map((c) => [t.id, c.kind, c.ref]));
    await add("P0001");
    await add("P0019");
    // a record gives P0001: asked about, still there; nothing gives P0019: gone at once, the task marked
    const gone = await send(w, on(withoutPerson("P0019")(withoutPerson("P0001")(text)), intake));
    const asked = waits(w).find((x) => x.fact === "PERSON")!;
    assert.deepEqual(asked.subject, ["P0001"]);
    assert.deepEqual(marks(), [["T0002", "detach", "P0019"]]);
    const x = copyOf(w);
    try {
      await x.ok(["sync", "undo", gone.input!], PERSON);
      assert.deepEqual(open(x).list<Task>("task").filter((t) => t.review), []);
    } finally {
      x.cleanup();
    }
    await send(w, on(text, gone.intake));
    assert.deepEqual(waits(w), []);
    assert.deepEqual(marks(), []);
  } finally {
    w.cleanup();
  }
});

test("a couple deleted and made anew by hand: nobody asks about who was at the wedding that went", { skip: !hasGit, timeout: 180_000 }, async () => {
  const { w, text, intake } = await matrix();
  try {
    const gone = await send(w, on(withoutRecord("F0008")(text), intake));
    const anew = (more: string) => withoutRecord("F0008")(text).replace(/\n(?=0 TRLR)/u, `\n0 @X9@ FAM\n1 HUSB @P0019@\n1 WIFE @P0020@${more}\n`);
    for (const more of ["\n1 MARR\n2 DATE 1901\n2 PLAC Lhota", "\n1 MARR\n2 DATE 1902", ""]) {
      const x = copyOf(w);
      try {
        const r = await send(x, on(anew(more), gone.intake));
        assert.deepEqual([waits(x).map((c) => c.title), r.changes.filter((c) => c.kind === "fact.part").length], [[], 0], more);
        assert.deepEqual((await send(x, on(anew(more), r.intake))).changes, [], more);
        assert.deepEqual(waits(x), []);
      } finally {
        x.cleanup();
      }
    }
  } finally {
    w.cleanup();
  }
});

test("a window given the research without its files: a file it brought and took off again goes, the others stay", { skip: !hasGit, timeout: 180_000 }, async () => {
  const { w, text } = await matrix();
  try {
    await w.ok(["note", "add", "P5", "Odešel do Lhoty."], PERSON);
    const links = () => state(w).filter((l) => / links /u.test(l));
    const was = links();
    const bare = text
      .replace(/^1 _STROM_HEAD \S+/mu, `1 _STROM_HEAD ${head(w)}`)
      .replace("_STROM_APP_TREE treeA", "_STROM_APP_TREE treeC")
      .replace(/\n1 OBJE(?:\n[2-9][^\n]*)*/gu, "")
      .replace(/(\n0 @P0005@ INDI(?:\n[1-9][^\n]*)*)/u, "$1\n1 NOTE Odešel do Lhoty.");
    const photo = text.match(/\n1 OBJE(?:\n[2-9][^\n]*)*\n2 TITL list\.jpg/u)![0];
    const first = await send(w, bare);
    assert.deepEqual(links(), was);
    const put = await send(w, on(bare.replace(/(\n0 @P0006@ INDI(?:\n[1-9][^\n]*)*)/u, `$1${photo}`), first.intake));
    assert.equal(links().length, was.length + 1);
    await send(w, on(bare, put.intake));
    assert.deepEqual(links(), was);
  } finally {
    w.cleanup();
  }
});

test("a source nothing cites, deleted in the app: it stays and the send says so, the next one says nothing", { skip: !hasGit, timeout: 180_000 }, async () => {
  const { w, text, intake } = await matrix();
  try {
    const was = state(w);
    const off = withoutRecord("S0007");
    const gone = await send(w, on(off(text), intake));
    assert.deepEqual(gone.changes.map((c) => [c.kind, c.action, c.code, c.sourceId]), [["source.retract", "report", "cite.sourceRemoved", "S0007"]]);
    const again = await send(w, on(off(text), gone.intake));
    assert.deepEqual(again.changes, []);
    assert.deepEqual((await send(w, on(text, again.intake))).changes, []);
    assert.deepEqual(state(w), was);
  } finally {
    w.cleanup();
  }
});

test("a question of each kind: closed by putting the thing back the open tasks stay as they were, decided in words with no side taken they are to look at again", { skip: !hasGit, timeout: 300_000 }, async () => {
  const row = (what: string) => ROWS.find((r) => r.what === what)!.off;
  const kinds = [
    ["gone", row("a couple a record gives")],
    ["edit", row("the date of a birth a record gives")],
    ["parents", row("one parent off a child")],
  ] as const;
  const { w: first, text, intake } = await matrix();
  try {
    for (const [kind, deleted] of kinds) {
      const w = copyOf(first);
      try {
        await w.ok(["task", "add", "Projít rodinu Lhotákových", "--level", "link", "--where", "matrika Lhota", "--why", "doloží rok", "--done-when", "zápis nalezen", ...open(w).list<Person>("person").flatMap((p) => ["--about", p.id])]);
        const reviews = () => open(w).list<Task>("task").filter((t) => t.review).length;
        const gone = await send(w, on(deleted(text), intake), ASKS);
        const asked = waits(w).filter((x) => x[kind]);
        assert.ok(asked.length > 0, `${kind}: asked about`);
        const back = await send(w, on(text, gone.intake));
        assert.deepEqual(waits(w).filter((x) => x[kind]), [], `${kind}: put back`);
        assert.equal(reviews(), 0, `${kind}: put back`);
        await send(w, on(deleted(text), back.intake), ASKS);
        const x = waits(w).find((c) => c[kind])!;
        await w.ok(["conflict", "resolve", x.id, "--resolution", "zatím nerozhodnuto", "--reasoning", "chybí zápis"], PERSON);
        assert.equal(open(w).get<Conflict>(x.id)!.taken, undefined);
        assert.equal(reviews(), 1, `${kind}: decided in words`);
      } finally {
        w.cleanup();
      }
    }
  } finally {
    first.cleanup();
  }
});

test("a deletion confirmed, then decided again in words: put back in the app or decided for the research, it is the very same fact again", { skip: !hasGit, timeout: 300_000 }, async () => {
  const { w: first, text, intake } = await matrix();
  const before = state(first);
  try {
    for (const how of ["app", "research"]) {
      const w = copyOf(first);
      try {
        const gone = await send(w, on(off("P0001", /^1 BIRT/u)(text), intake));
        const [x] = waits(w);
        await w.ok(["conflict", "resolve", x!.id, "--take", "user", "--reasoning", "je to tak"], PERSON);
        const away = state(w);
        await w.ok(["conflict", "resolve", x!.id, "--resolution", "rok není jistý", "--reasoning", "dva zápisy", "--reason", "nový pohled"], PERSON);
        assert.deepEqual(changed(away, state(w)), { gone: [], came: [] });
        if (how === "app") await send(w, on(text, gone.intake));
        else await w.ok(["conflict", "resolve", x!.id, "--take", "research", "--reasoning", "zápis platí", "--reason", "zpět"], PERSON);
        assert.deepEqual(changed(before, state(w)), { gone: [], came: [] }, how);
      } finally {
        w.cleanup();
      }
    }
  } finally {
    first.cleanup();
  }
});
