// Bringing a tree's data to the schema of this strom. A tree records the schema
// its data follow (strom.json "schema"). What an older strom wrote, a newer one
// reads as it is as long as the schema stays; a change an older strom could not
// read — a new value of a list (a task level, a kind of source), a field that
// becomes required, a field whose meaning changes — raises SCHEMA_VERSION and
// comes with a migration here. The first strom that opens such a tree brings it
// forward, step by step, each step a logged operation in one sealed commit; an
// older strom then refuses the tree and says to update (core/tree.ts), rather
// than misreading it.

import { SCHEMA_VERSION } from "./model.ts";
import { assertIntact } from "./integrity.ts";
import { VERSION, type Tree } from "./tree.ts";

export interface Migration {
  /** The schema the step brings the data to (the one before is to - 1). */
  to: number;
  /** What changes, in a line (the commit message). */
  what: string;
  /** Rewrite what needs it — through tree.put / tree.updateConfig, so that every change is logged. */
  run(tree: Tree): void;
  /**
   * The same over the records of a package handed over (core/taskopen.ts), which is no tree yet. Needed of every step
   * that rewrites a record (test/unit/task-open.test.ts); none: the records mean what they meant.
   */
  records?(records: unknown[]): unknown[];
}

/** The steps from schema 1 on (1 is the schema strom 1.0 was published with). */
export const MIGRATIONS: Migration[] = [
  {
    // 1.12: each commit's operations in a file of its own, in the folder of its day (data/ops/<yyyy-mm>/<dd>/…) — an
    // older strom would not read them and take the records they sealed for edits made outside it. Nothing is
    // rewritten: the logs written before stay where they are and are read as they were.
    to: 2,
    what: "the operations of each commit in a file of its own",
    run() {},
  },
  {
    // 1.35: the material's records (data/inputs) may carry the Strom app's places in the tree — a portrait, a couple's
    // photo, an attachment of a person, a couple, an event or a source (origin, links, working …). An older strom would
    // take portraits and couples' photos for a person's material and show them there. Nothing is rewritten: the records
    // written before mean what they meant.
    to: 3,
    what: "the material's records may carry the Strom app's places in the tree",
    run() {},
  },
  {
    // 1.38: a house of the tree is a record of its own (data/houses/A…, spec 030), and the material may name the houses
    // it is of (houses) — an older strom would take data/houses for files changed outside it and a task of a house for
    // one of no subject it knows. Nothing is rewritten: the records written before mean what they meant.
    to: 4,
    what: "houses of the tree are records of their own, the material may name them",
    run() {},
  },
];

/** The records of a package written by schema `from`, as this strom's schema has them. */
export function recordsFrom(records: unknown[], from: number, migrations: Migration[] = MIGRATIONS): unknown[] {
  return migrations.filter((m) => m.to > from).sort((a, b) => a.to - b.to).reduce((all, m) => m.records?.(all) ?? all, records);
}

/** Bring the tree to the target schema; returns what was done, one line a step. */
export function migrate(tree: Tree, migrations: Migration[] = MIGRATIONS, target = SCHEMA_VERSION): string[] {
  const from = tree.config.schema ?? 1;
  if (from >= target) return [];
  const steps = migrations.filter((m) => m.to > from && m.to <= target).sort((a, b) => a.to - b.to);
  if (steps.map((m) => m.to).join() !== Array.from({ length: target - from }, (_, i) => from + i + 1).join())
    throw new Error(`no way from schema ${from} to ${target}: a migration is missing`);
  // Never rewrite data that was changed outside strom.
  assertIntact(tree);
  const done: string[] = [];
  for (const m of steps)
    tree.withTreeLock(() => {
      m.run(tree);
      tree.updateConfig((c) => {
        c.schema = m.to;
        c.migratedWith = VERSION;
      }, { op: "tree.migrate", summary: `schema ${m.to}: ${m.what}` });
      tree.commit(`Data brought to schema ${m.to}: ${m.what}`);
      done.push(`schema ${m.to}: ${m.what}`);
    });
  return done;
}
