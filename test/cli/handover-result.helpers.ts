// Results as they come back to the Strom app, put together from the ones of format 1 (spec 201 V3): one of each kind a
// person is asked about, for test/cli/handover-plan.test.ts, handover-accept*.test.ts and the rest of them. Made-up names only.

import fs from "node:fs";
import path from "node:path";
import { handBackAgain } from "../../src/core/handover.ts";
import type { Task } from "../../src/core/model.ts";
import type { World } from "../helpers.ts";
import { app, type App } from "./handover-app.helpers.ts";
import { handedWorld, list, of, RESULT } from "./task-accept.helpers.ts";
import { AT, event, person, source, type Raw } from "./task-cut.helpers.ts";
import { changed, type Parts } from "./task-open.helpers.ts";

/** A record the result brings, new there. */
export function brings(p: Parts, id: string, r: Raw): void {
  const type = ({ P: "person", S: "source", T: "task", F: "family" } as Record<string, string>)[id[0]!];
  p.records.push({ created: AT, updated: AT, type, ...r, id });
  (p.manifest.new as unknown as string[]).push(id);
}

/** A fact as it comes in a file: strom writes no `confidence` of a citation. */
const fact = (...o: Parameters<typeof event>): Raw => {
  const e = event(...o);
  for (const c of list(e, "citations")) delete c.confidence;
  return e;
};
const prokop = (): Raw => person("Prokop", "Lhoták", "M", undefined, undefined, { events: [fact("E900002", "BIRT", "1853", "S900001")] });

/**
 * Asked about: another birth of P0002 (nobody touched it here), the birth of P0003 to be taken back (the file's own), a
 * task, Prokop who may be P0021, the death of P0003 the person gave here; a trade of P0002 with no scan is a lead.
 */
export function rich(p: Parts): void {
  const matej = p.of("P0002");
  Object.assign(of(matej, "BIRT"), { date: "12 MAR 1821", citations: [{ source: "S900001" }], status: "proven" });
  brings(p, "S900002", source("Vyprávění", { kind: "other" }));
  list(matej, "events").push(fact("E900003", "OCCU", "1845", "S900002", { value: "mlynář", status: "proven" }));
  of(p.of("P0003"), "DEAT").date = "1891";
  brings(p, "P900001", prokop());
  brings(p, "T900001", { ...p.of("T0001"), result: undefined, what: "Dohledat svatbu Prokopa", subject: ["P0002"] } as Raw);
}

/** What the person did on another computer of theirs: Prokop with his source, a task. */
export function richOwn(p: Parts): void {
  brings(p, "S900001", source("Křest Prokopa", { recordset: "B0001" }));
  brings(p, "P900001", prokop());
  brings(p, "T900001", { ...p.of("T0004"), result: undefined, what: "Dohledat svatbu Prokopa" } as Raw);
}

/** The research the result is of: Prokop is here, the death of P0003 is the person's own. */
export const here = (r: Record<string, Raw>): void => {
  r.P0021 = person("Prokop", "Lhoták", "M", 1853, 1910);
  of(r.P0003!, "DEAT").origin = { by: "user", at: AT };
};

export function resultZip(w: World, change?: (p: Parts) => void, whose: "person" | "own" = "person", name = "vysledek.zip"): Buffer {
  return fs.readFileSync(changed(path.join(w.home, "came", name), RESULT[whose], change ?? (whose === "own" ? richOwn : rich)));
}

/** The research that handed the task over, waiting for its result, with its bridge and the app paired. */
export async function handedApp(whose: "person" | "own" = "person", o: { env?: Record<string, string>; change?: (r: Record<string, Raw>) => void; before?: (w: World) => void | Promise<void> } = {}): Promise<App> {
  // (taken back and handed over still: the state a task has once handed over)
  const made = await handedWorld(whose, { back: { at: AT, by: "user" } }, o.change ?? here);
  const { tree, task } = made;
  tree.withTreeLock(() => {
    handBackAgain(tree, task, tree.get<Task>(task)!.handovers![0]!.id);
    tree.commit("handed over still");
  });
  return app({ made, before: o.before, env: { STROM_TEST_HANDOVER_QUICK: "60000", ...o.env } });
}
