// A task handed over by the real commands and opened from its package on another computer. Made-up names only.

import type { TestContext } from "node:test";
import fs from "node:fs";
import path from "node:path";
import { World } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { event, world, type Raw } from "./task-cut.helpers.ts";

const tty = { tty: true };

/** The research here, and the small one of the task on another computer. */
export interface Two { w: World; there: World; small: string; tree(): Tree }

/** The research with a task (or several, `ids`) handed over by the commands, and the small research opened from its package on another computer. */
export async function two(t: TestContext, own = false, change?: (r: Record<string, Raw>) => void, ids: string[] = ["T0001"]): Promise<Two> {
  const variants = [{ label: "A", claim: "křest ve Lhotě", support: [], against: [] }, { label: "B", claim: "křest jinde", support: [], against: [] }];
  const { w } = await world((r) => {
    // a record of each kind that goes with the task, its texts as people write them
    r.H0001 = { question: "Kde byl křest?", subject: ["P0001"], variants, state: "open", notes: [] };
    r.X0001 = { title: "Dvě data křtu", subject: ["P0001"], claims: [{ value: "1850", citations: [{ source: "S0001" }] }, { value: "1851", citations: [] }], state: "open", notes: [] };
    r.S0001!.transcript = "První řádek\r\nPříjmení Lhoták\n";
    (r.P0002!.events as Raw[]).push(event("E0003", "OCCU", "1845", undefined, { value: "kovář", note: "podle křtu syna" }));
    change?.(r);
  });
  t.after(() => w.cleanup());
  const pack = path.join(w.dir, "úkol.zip");
  await w.ok(["task", "hand", ...ids, own ? "--own" : "--to", own ? "notebook" : "Karel Ukázkový", "--yes", "--out", pack], tty);
  const there = new World();
  t.after(() => there.cleanup());
  await there.withTree("Zkušební rodina");
  await there.ok(["unpack", pack], { answers: ["a"] });
  const trees = path.dirname(there.treeDir("x"));
  const small = path.join(trees, fs.readdirSync(trees).find((n) => (ids[0]!.startsWith("G") ? /^T\d+ /u.test(n) : n.startsWith(`${ids[0]!} `)))!);
  return { w, there, small, tree: () => Tree.open(w.cwd, w.env) };
}

/** A session over a task there: a source found, a fact of a person from it, and how it ended. */
export async function worked(x: Two, task: string, title: string, end: string[], also: string[][] = []): Promise<string> {
  const o = { cwd: x.small };
  await x.there.ok(["session", "start", task], o);
  const open = Tree.open(x.small, x.there.env).list("session").at(-1)!.id;
  const s = (await x.there.ok(["source", "add", title, "--kind", "web", "--url", `https://example.org/${encodeURIComponent(title)}`, "--json"], o)).json;
  for (const line of also) await x.there.ok(line.map((a) => a.replace("$S", s.id ?? s.source?.id)), o);
  await x.there.ok(["session", "close", open, ...end], o);
  return s.id ?? s.source?.id;
}
