// What of a result waits for the person when the agent decided it (spec 201 U19): what nobody decided is held back with
// everything that stands on it, and is offered again by the same file (core/taskplan.ts: `left`). A record a kept thing
// only leans on — its source, the image, the place — comes with it; a person, a family or a fact never comes that way.

import type { AnyRecord } from "./model.ts";
import type { PlanItem, TaskPlan } from "./taskplan.ts";

/** Why it waits for the person: the agent could not tell, was not asked or did not answer, saw another thing on the scan, it changed since, or it is a person who may be here already. */
export const HELD_WHYS = ["later", "unreviewed", "mismatch", "moved", "person"] as const;
export type HeldWhy = (typeof HELD_WHYS)[number];

const LEANT_ON: ReadonlySet<string> = new Set(["source", "media", "input", "place", "repository", "recordset"]);

/** What of the plan is held, by its number there (a record) or its key (a fact, a value, an item). */
export interface Held {
  fresh: ReadonlyMap<string, HeldWhy>;
  facts: ReadonlyMap<string, HeldWhy>;
  added: ReadonlyMap<string, HeldWhy>;
  items: ReadonlyMap<PlanItem, HeldWhy>;
}

function* words(v: unknown): Generator<string> {
  if (typeof v === "string") yield v;
  else if (v && typeof v === "object") for (const x of Object.values(v)) yield* words(x);
}

/** `said`: what nobody decided, by the keys of the plan (a pair of people holds the new one); `items`: those that are to be written, or asked. */
export function heldBack(plan: TaskPlan, said: ReadonlyMap<string, HeldWhy>, items: Iterable<PlanItem>): Held {
  type Unit = { map: "fresh" | "facts" | "added" | "items"; key: string | PlanItem; value: unknown; leant: boolean; held?: HeldWhy };
  const units: Unit[] = [
    ...plan.fresh.map((r: AnyRecord): Unit => ({ map: "fresh", key: r.id, value: r, leant: LEANT_ON.has(r.type) })),
    ...plan.facts.map((f): Unit => ({ map: "facts", key: f.key, value: f.fact, leant: false })),
    ...plan.added.map((x): Unit => ({ map: "added", key: x.key, value: [x.to, x.cites], leant: false })),
    ...[...items].map((x): Unit => ({ map: "items", key: x, value: [x.id, x.like, x.to, x.cites, x.into], leant: false })),
  ];
  // whose number a record names: a record that comes, or the fact of one
  const of = new Map<string, Unit>();
  for (const u of units) {
    if (u.map === "fresh") {
      of.set(u.key as string, u);
      for (const e of (u.value as { events?: { id: string }[] }).events ?? []) of.set(e.id, u);
    } else if (u.map === "facts") of.set((u.value as { id: string }).id, u);
  }
  const people = new Map(plan.items.filter((x) => x.sort === "possible" && said.has(x.key)).map((x) => [x.id, said.get(x.key)!]));
  for (const u of units) {
    const why = u.map === "items" ? undefined : (said.get(u.key as string) ?? (u.map === "fresh" ? people.get(u.key as string) : undefined));
    if (why) u.held = why;
  }
  const leans = new Map(units.map((u) => [u, [...new Set([...words(u.value)].flatMap((w) => ((x) => (x && x !== u ? [x] : []))(of.get(w))))]]));
  /** What keeps a unit from coming, through what it leans on. */
  const kept = (u: Unit, seen: Set<Unit>): HeldWhy | undefined => {
    for (const x of leans.get(u)!) {
      if (seen.has(x)) continue;
      seen.add(x);
      if (x.held && !x.leant) return x.held;
      const why = x.leant ? kept(x, seen) : undefined;
      if (why) return why;
    }
    return undefined;
  };
  for (let more = true; more; ) {
    more = false;
    for (const u of units) {
      if (u.held) continue;
      const why = kept(u, new Set([u]));
      if (why) more = !!(u.held = why);
    }
  }
  // what the kept ones lean on comes along
  const comes = (u: Unit): void => {
    for (const x of leans.get(u)!)
      if (x.held) {
        delete x.held;
        comes(x);
      }
  };
  for (const u of units.filter((x) => !x.held)) comes(u);
  const map = <K>(m: Unit["map"]): Map<K, HeldWhy> => new Map(units.filter((u) => u.map === m && u.held).map((u) => [u.key as K, u.held!]));
  return { fresh: map("fresh"), facts: map("facts"), added: map("added"), items: map("items") };
}
