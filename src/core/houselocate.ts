// A search for a house's picture with no point of the house (spec 145 T17): strom itself, between the sessions of strom
// run, looks only by its street and number in its municipality's categories of Wikimedia Commons (housefind.ts,
// commons-address) — nothing found: the task is done "not found – the house's location missing" with no session of an
// agent; something found: the agent picks. A search made by an older strom, for a house never located: where it stands
// looked for first (one task a municipality, in the turn of its searches: never ahead of the person's order). The
// network outside the tree's lock, a few houses a time.

import { houseChain, houseWork, housesOfTask, setHouse } from "./houses.ts";
import { locateHouses } from "./houseauto.ts";
import { locateNothingNew } from "./housestreet.ts";
import { humanDay } from "../cli/human.ts";
import { findCandidates, houseLocated } from "./housefind.ts";
import { effectiveState } from "./queue.ts";
import { update } from "./records.ts";
import { phrase } from "./phrases.ts";
import { actsAsArchive } from "./state.ts";
import { now, type Tree } from "./tree.ts";
import type { House, Task } from "./model.ts";
import { isSmall } from "./smalltree.ts";

/** At most so many houses looked up a step (each a few polite requests, 2 s apart). */
export const ADDRESS_STEP_MAX = 3;
/** The services failed or were busy: asked again after so long. */
export const ADDRESS_RETRY_MS = 3_600_000;

const today = () => now().slice(0, 10);

/**
 * The searches for a house's picture strom looks up itself first: open, nothing ahead of them (where it stands looked
 * for), the house with no point good enough, not looked up yet (or the services failed an hour ago or more).
 */
export function addressDue(tree: Tree, at: number = Date.parse(now())): Task[] {
  const day = today();
  const chain = houseChain(tree, day);
  return tree.list<Task>("task").filter((t) => {
    if (t.retracted || !t.lookFind || houseWork(t) !== "look" || effectiveState(t, day) !== "open" || chain(t).length) return false;
    if (t.lookAddress && !(t.lookAddress.failed && at - Date.parse(t.lookAddress.at) >= ADDRESS_RETRY_MS)) return false;
    const hs = housesOfTask(t).map((id) => tree.get<House>(id));
    return hs.length > 0 && hs.every((h) => !!h && !h.retracted && !houseLocated(tree, h, t.lookPoint));
  });
}

export interface AddressStep {
  /** Tasks done with nothing found (no session of an agent). */
  closed: string[];
  /** Tasks with candidates found: the agent picks. */
  found: string[];
  /** Tasks finding where houses stand, made or joined for searches of an older strom. */
  locate: string[];
  /** Tasks whose services failed or were busy: again later. */
  failed: string[];
}

/** One step (strom run, between its sessions): what it did. Never in an archive or a dry run. */
export async function houseAddressStep(tree: Tree, opts: { shared: string; env: NodeJS.ProcessEnv; privatePictures: boolean; max?: number }): Promise<AddressStep> {
  const out: AddressStep = { closed: [], found: [], locate: [], failed: [] };
  if (tree.dryRun || isSmall(tree) || actsAsArchive(tree)) return out;
  const due = addressDue(tree);
  if (!due.length) return out;
  // made by an older strom: where the house stands was never looked for, no task for it ever (one the person dropped
  // counts: never made again) — that first, one task a municipality
  const tasks = tree.list<Task>("task").filter((t) => !t.retracted && t.lookLocate);
  const unasked = (id: string) => !tree.get<House>(id)?.locationSearch && !tasks.some((t) => housesOfTask(t).includes(id));
  const never = due.filter((t) => housesOfTask(t).some(unasked));
  if (never.length) {
    const houses = [...new Map(never.flatMap((t) => housesOfTask(t)).filter(unasked).map((id) => [id, tree.get<House>(id)!])).values()];
    // in the turn of the searches it serves, never asked now (1214 N1): the person's order holds
    out.locate = tree.withTreeLock(() => locateHouses(tree, houses, { searches: never })).map((x) => x.task);
  }
  const memo = new Map<string, unknown>();
  for (const t of due.filter((x) => !never.includes(x)).slice(0, opts.max ?? ADDRESS_STEP_MAX)) {
    const h = tree.get<House>(housesOfTask(t)[0]!);
    if (!h) continue;
    const report = await findCandidates(tree, h, { shared: opts.shared, env: opts.env, task: t, privatePictures: opts.privatePictures, memo });
    const step = report.steps.find((s) => s.step === "commons-address");
    const failed = !!step && (step.state === "busy" || step.state === "failed");
    const at = now();
    tree.withTreeLock(() => {
      const x = tree.get<Task>(t.id);
      // taken meanwhile (a conversation's session), or done: left as it is
      if (!x || x.retracted || x.state !== "open") return;
      if (failed) {
        update<Task>(tree, t.id, "task", (y) => ({ ...y, lookAddress: { at, failed: true } }), { op: "task.edit", summary: `${t.id}: the services did not answer — looked up again later` });
        out.failed.push(t.id);
      } else if (!report.candidates.length) {
        // where it stands not found before, nothing new since (spec 145 T17, 14 Dec): said so, short
        const days = housesOfTask(t).map((id) => tree.get<House>(id)).map((y) => (y ? locateNothingNew(tree, y) : undefined));
        const day = days.length && days.every(Boolean) ? days.sort().at(-1) : undefined;
        const result = day ? phrase(tree.lang, "house.look.find.nonew", { day: humanDay(`${day}T12:00:00.000Z`, tree.lang) }) : phrase(tree.lang, "house.look.find.noplace");
        update<Task>(tree, t.id, "task", (y) => ({ ...y, state: "done", result, lookAddress: { at, found: 0 } }), {
          op: "task.done",
          summary: `${t.id} done: no picture of ${h.id} by its street and number, where it stands not known (no session)`,
        });
        for (const id of housesOfTask(t))
          setHouse(tree, id, (y) => void (y.pictureSearch = { at, found: false, text: phrase(tree.lang, "house.look.find.noplace.text"), task: t.id }), `${id}: its picture looked for (none: where it stands not known)`);
        out.closed.push(t.id);
      } else {
        update<Task>(tree, t.id, "task", (y) => ({ ...y, lookAddress: { at, found: report.candidates.length } }), { op: "task.edit", summary: `${t.id}: ${report.candidates.length} picture(s) by its street and number — the agent picks` });
        out.found.push(t.id);
      }
    });
  }
  return out;
}
