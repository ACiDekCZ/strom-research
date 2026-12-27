// Work done in the small research of a task handed over (spec 201), for test/cli/task-return.test.ts and
// test/cli/handover-*.test.ts: records written as strom writes them, a new image with its file. Made-up names only.

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import type { AnyRecord, Person } from "../../src/core/model.ts";
import type { Tree } from "../../src/core/tree.ts";
import { validateRecord } from "../../src/core/validate.ts";
import { AT, event, search, sha, source, type Raw } from "./task-cut.helpers.ts";

/** A small research and the folder of the shared images. */
export interface SmallTree {
  shared: string;
  tree(): Tree;
}

const TYPES: Record<string, string> = { P: "person", S: "source", M: "media", Q: "search", T: "task", N: "session", K: "lesson" };

/** Records written as strom writes them, saved. */
export function put(s: SmallTree, records: Record<string, Raw>): void {
  const tree = s.tree();
  tree.withTreeLock(() => {
    for (const [id, r] of Object.entries(records)) {
      const rec = JSON.parse(JSON.stringify({ type: TYPES[id[0]!], created: AT, updated: AT, ...r, id })) as AnyRecord;
      assert.deepEqual(validateRecord(rec), [], id);
      tree.put(rec, { op: "import", targets: [id], summary: id });
    }
    tree.commit("work in the small research");
  });
}
export const get = <T extends AnyRecord>(s: SmallTree, id: string): T => structuredClone(s.tree().get<T>(id)!);

/** A new image with its file in the shared library. */
export function scan(s: SmallTree, content: string, more: Raw = {}): Raw {
  const file = `media/${sha(content).slice(0, 2)}/${sha(content).slice(2, 4)}/${sha(content)}.jpg`;
  fs.mkdirSync(path.dirname(path.join(s.shared, file)), { recursive: true });
  fs.writeFileSync(path.join(s.shared, file), content);
  return { sha: sha(content), file, mime: "image/jpeg", size: Buffer.byteLength(content), notes: [], recordset: "B0001", image: 7, ...more };
}

/** What came of the work: a source with its image, a fact, a search in vain. */
export function found(s: SmallTree): void {
  const p = get<Person>(s, "P0002");
  put(s, {
    M900001: scan(s, "nový sken"),
    M900002: scan(s, "stažený, nepoužitý", { image: 8 }),
    S900001: source("Křest Matěje", { recordset: "B0001", media: ["M900001"] }),
    P0002: { ...p, events: [...p.events, event("E900001", "BAPM", "1820", "S900001")] } as unknown as Raw,
    Q900001: search("T0001", ["B0001"]),
  });
}
