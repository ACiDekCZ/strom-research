// The research a task was handed over from, for the tests of taking its result in (spec 201 U5, task-accept*.test.ts):
// the made-up research of task-cut.helpers.ts with the hand-over the packages of format 1 were made by. Made-up names only.

import path from "node:path";
import * as git from "../../src/core/git.ts";
import type { AnyRecord, Task } from "../../src/core/model.ts";
import type { World } from "../helpers.ts";
import type { Tree } from "../../src/core/tree.ts";
import { FORMAT_1, hash, partsOf } from "./task-open.helpers.ts";
import { AT, world, type Raw } from "./task-cut.helpers.ts";

export const RESULT = { person: path.join(FORMAT_1, "result-person.zip"), own: path.join(FORMAT_1, "result-own.zip") };

/** The research handed over as the package of format 1 says; `more`: what its hand-over says otherwise (undefined: not at all). */
export async function handedWorld(of: "person" | "own", more: Raw = {}, change?: (r: Record<string, Raw>) => void): Promise<{ w: World; tree: Tree; shared: string; task: string }> {
  const { w, tree, shared } = await world(change);
  const p = partsOf(of);
  const { handover: h, media, records, hidden, schema, task } = p.manifest as Raw & { handover: Raw; media: Raw[]; records: Raw };
  const handover = JSON.parse(JSON.stringify({
    id: h.id, to: of === "own" ? "notebook" : "Karel Ukázkový", at: AT, by: "user", token: hash(String(h.token)), head: git.head(tree.root), schema, pack: records.sha256,
    ...((hidden as string[]).length ? { hidden } : {}), ...(of === "own" ? { own: true } : {}), files: media.map((f) => f.id), ...more,
  }));
  tree.withTreeLock(() => {
    const t = structuredClone(tree.get<Task>(String(task))!);
    tree.put({ ...t, handovers: [handover] } as AnyRecord, { op: "import", targets: [t.id], summary: "handed over" });
    tree.commit("handed over");
  });
  return { w, tree, shared, task: String(task) };
}
