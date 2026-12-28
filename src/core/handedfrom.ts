// Whom a fact, a source or a search came from (spec 201 V3): the result of a task somebody else worked on, taken in by
// the person. For the Strom app alone (`_STROM_FROM` of the bridge's /tree.ged): the name is of a living helper, so no
// file that leaves the research says it — no GEDCOM written out, no book, no gift, no task handed over.
//
// Read of the results that stand (`handovers[].results`): the numbers they got here (`ids`), and what each fact they
// wrote or changed says (`says`: its mark). A fact somebody here gave another value since is not theirs any more; a
// result undone says nothing. A result of the person's own other computer is the person's own work: no mark.

import { takenResults } from "./handover.ts";
import type { AnyRecord, Event, Name, Person, Task } from "./model.ts";
import { nameEid } from "./namestatus.ts";
import { primaryName } from "./people.ts";
import { factMark, nameMark } from "./readers.ts";
import type { Tree } from "./tree.ts";

/** Whom a value came from: the name given at the hand-over, which result of the task it was. */
export interface HandedFrom {
  name: string;
  result: number;
  task: string;
}

/** What the facts and the name of a record say, each by its id (E…, P….N) as its mark. */
export function saysOf(r: AnyRecord | undefined): Record<string, string> {
  if (r?.type !== "person" && r?.type !== "family") return {};
  const out: Record<string, string> = Object.fromEntries((r.events ?? []).map((e) => [e.id, factMark(e)]));
  const name = r.type === "person" && r.names.length ? primaryName(r) : undefined;
  if (name) out[nameEid(r)] = nameMark(name);
  return out;
}

/** What taking a result in wrote or changed in facts and names: what they say after it, where it is not what they said before. */
export function saidAnew(before: Pick<Tree, "get">, records: readonly AnyRecord[]): Record<string, string> {
  const had = new Map(records.flatMap((r) => Object.entries(saysOf(before.get<AnyRecord>(r.id)))));
  return Object.fromEntries(records.flatMap((r) => Object.entries(saysOf(r))).filter(([id, mark]) => had.get(id) !== mark));
}

export interface HandedValues {
  fact(e: Event): HandedFrom | undefined;
  name(p: Person, n: Name): HandedFrom | undefined;
  /** A source, a search: brought by the result. */
  record(id: string): HandedFrom | undefined;
}

/** Whom the values of a research came from; undefined: nobody's result stands in it. */
export function handedValues(tree: Tree): HandedValues | undefined {
  const records = new Map<string, HandedFrom>();
  const says = new Map<string, { mark?: string; from: HandedFrom }>();
  // (of several tasks handed over as one: whose of them it is)
  const all = tree.list<Task>("task").flatMap((t) => (t.handovers ?? []).filter((h) => !h.own && h.lead === undefined).flatMap((h) => takenResults(h).map((r) => ({ r, from: (id: string): HandedFrom => ({ name: h.to, result: r.seq, task: (r.of?.[id] ?? r.of?.[id.replace(/\.N$/u, "")] ?? r.tasks)?.[0] ?? t.id }) }))));
  // of two results that wrote the same fact the later one
  for (const { r, from } of all.sort((a, b) => (a.r.at < b.r.at ? -1 : a.r.at > b.r.at ? 1 : 0))) {
    const joined = new Set(r.joined ?? []);
    for (const id of Object.values(r.ids ?? {})) {
      if (joined.has(id)) continue;
      // taken in by a strom that kept no marks: by the number alone
      if (id.startsWith("E")) says.set(id, { from: from(id) });
      else records.set(id, from(id));
    }
    for (const [id, mark] of Object.entries(r.says ?? {})) says.set(id, { mark, from: from(id) });
  }
  if (!records.size && !says.size) return undefined;
  const said = (id: string, mark: string): HandedFrom | undefined => {
    const x = says.get(id);
    return x && (x.mark === undefined || x.mark === mark) ? x.from : undefined;
  };
  return {
    fact: (e) => said(e.id, factMark(e)),
    name: (p, n) => (n === primaryName(p) ? said(nameEid(p), nameMark(n)) : undefined),
    record: (id) => records.get(id),
  };
}
