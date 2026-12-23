// The matrix of deletions of the Strom app (its rows and rules: sync-delete-matrix.helpers.ts), part 1 of 4.
import test from "node:test";
import assert from "node:assert/strict";
import { hasGit } from "../helpers.ts";
import { notesHome, readGedcom, saidIn, snapshotOfTree } from "../../src/core/sync.ts";
import { Tree } from "../../src/core/tree.ts";
import { asApp, changed, given, inRecord, matrix, on, runs, send, state, waits, withoutRecord } from "./sync-delete-matrix.helpers.ts";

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
