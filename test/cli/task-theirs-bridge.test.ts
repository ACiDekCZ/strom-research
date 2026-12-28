// Somebody else's words given to the Strom app (spec 201 U6, core/theirs.ts theirsBeside): beside the answer the name of
// whose they are and the records that hold them; the items themselves, and every answer of a research nothing was taken
// into, as ever. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import { hasGit } from "../helpers.ts";
import { CUT_DECIDED, CUT_WORK, now, offered, results } from "./task-accept.helpers.ts";
import { task } from "./task-cut.helpers.ts";
import { findForApp, FIND_ORDER } from "../../src/core/find.ts";
import { queuePage, status } from "../../src/core/live.ts";
import { Settings } from "../../src/core/config.ts";
import { applyTaskUndo } from "../../src/core/taskundo.ts";
import type { Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit };
type Named = { ids: string[]; from: string; task?: string }[] | undefined;
type Item = { id: string };

test("the bridge names whose the words are, in /status, the queue and the search; before and after an undo it says nothing of it", opts, async () => {
  const x = await offered({
    there: (r) => {
      CUT_DECIDED.there(r);
      CUT_WORK.there(r);
      r.T900002 = task(["P0001"], ["B0001"], { what: "Projít matriku Dolní Lhoty", why: "chybí sourozenci", doneWhen: "projito" });
    },
  });
  try {
    const ask = () => {
      const t = now(x);
      return { status: status(t.root, x.w.env) as { queue: Item[]; waiting: Item[]; theirs?: Named }, queue: queuePage(t, new Settings(x.w.env, {}), { from: 0, count: 50 }, "h"), find: findForApp(t, { q: "Lhoty", types: FIND_ORDER, limit: 20 }) };
    };
    const none = (): void => {
      const a = ask();
      for (const [name, part] of Object.entries(a)) assert.ok(!("theirs" in part), name);
    };
    none();
    x.accept({}, { take: "all" });
    const ids = results(now(x))[0]!.ids!;
    const t = ids.T900002!;
    const a = ask();
    const named = (n: Named): string[] => {
      assert.deepEqual(n?.map((w) => [w.from, w.task]), [["Karel Ukázkový", "T0001"]]);
      return n![0]!.ids;
    };
    // every item named is in the answer, the new task among them, a task of here never
    for (const [items, n] of [[[...a.status.queue, ...a.status.waiting], a.status.theirs], [a.queue.items, (a.queue as { theirs?: Named }).theirs], [a.find.hits, a.find.theirs]] as [Item[], Named][]) {
      const got = named(n);
      assert.ok(got.includes(t), got.join(" "));
      assert.ok(got.every((id) => items.some((i) => i.id === id || i.id === `W-${id}`)));
      assert.ok(!got.includes("T0002"));
    }
    // a conflict made of a value of theirs waits: named by its record
    const waits = a.status.waiting.filter((i) => /^W-X/u.test(i.id)).map((i) => i.id.slice(2));
    for (const id of waits.filter((i) => i !== "X0001")) assert.ok(a.status.theirs![0]!.ids.includes(id), id);
    // the text itself as it is
    assert.equal((a.queue.items.find((i) => i.id === t) as unknown as { text: string }).text, "Projít matriku Dolní Lhoty");

    const u = now(x);
    u.withTreeLock(() => {
      applyTaskUndo(u, u.get<Task>("T0001")!);
      u.commit("undone");
      u.markCommitted();
    });
    const after = ask();
    assert.ok(!("theirs" in after.status) && !("theirs" in after.queue));
  } finally {
    await x.w.cleanup();
  }
});
