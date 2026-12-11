// "Only add" (spec 173 V6): what an agent writes while it works the person's instruction (a session of a task of an
// instruction, core/instruction.ts) adds to the research and never takes from it — one check where every record is
// written (Tree.put, Tree.putMany), whatever the command. Of a record the research had before the instruction:
// - nothing retracted or merged away (a person, a family, a source, a place, a fact, a hypothesis…);
// - a name never taken off (another spelling, a birth name, a nickname added: yes); a known sex never changed;
// - a fact's date, place or value never changed once it has one (an empty one filled: yes), no citation taken off;
// - a family's partner or child never taken off, a child's relation to it (to both, or to one partner) never changed
//   once known (an unknown one made known: yes); a note never taken off.
// What the instruction's sessions made themselves they may change and take back (a duplicate they made merged into the
// person of the tree; of a record of before what they added to it: a child they added to a family and its relation, a
// fact they added or filled — the record is held to what it was before their first write of it, and held as it is once
// anyone else wrote it since: what the person, a send of the app or another session wrote stays theirs). A different
// value is another fact with its citation and a conflict (strom conflict add), another
// parent or spouse a hypothesis (strom hypothesis add): the method's page of the instruction says so to the agent.
// What looks wrong is taken back only on the person's yes to exactly that (D15b, core/takeback.ts): the task asks
// (strom task wait T… --take-back <ID…>), their answer allows it — a fact or a record of before then retracted by the
// task's sessions passes; nothing else of it (a value, a merge) does. Asked and not allowed: it stays, never asked again.
// Pure: no records read here, the Tree gives both versions.

import { UsageError } from "./errors.ts";
import type { AnyRecord, ChildLink, Citation, Event, Family, Name, Note, Person } from "./model.ts";

/** What the guard holds: the task of the instruction and when it was given (records made since are its own). */
export interface AddOnly {
  task: string;
  since: string;
  /**
   * The record as it was before the instruction's first write of it (none: never written by it, written by anyone else
   * since, or not known). A write
   * refused against the record as it is now passes when it takes nothing from this one: what the instruction's sessions
   * made of a record of before (a child they added to a family of before, a fact they filled) is theirs to change.
   */
  original?: (record: AnyRecord) => AnyRecord | undefined;
  /** The facts and records the person's answers to this task allow it to take back (retract), and those it asked of them. */
  allowed?: ReadonlySet<string>;
  asked?: ReadonlySet<string>;
}

const FIELDS = ["date", "place", "value"] as const;
/** The records the instruction's work may not take from (a task's, a session's, a lesson's own bookkeeping: not these). */
const GUARDED = new Set(["person", "family", "source", "repository", "recordset", "place", "search", "conflict", "hypothesis", "input", "media", "house"]);

const nameKey = (n: Name) => `${(n.given ?? "").normalize("NFC").trim()}|${(n.surname ?? "").normalize("NFC").trim()}`;
const citeKey = (c: Citation) => `${c.source}|${c.locator ?? ""}`;
const noteKey = (n: Note) => `${n.at}|${n.by}`;
const filled = (v: string | undefined) => (v ?? "").trim() !== "";

/**
 * The refusal of a write that takes from a record held: one the research had before the instruction — or, written by
 * anyone else since it was given (a child the person added to a family while the instruction was at work), what they
 * wrote (said so: never "had before it" of what came later, 1206 note).
 */
function refusal(prev: AnyRecord, what: string, guard: AddOnly, hint: string): UsageError {
  const id = prev.id;
  const whose = (prev.updated ?? "") >= guard.since ? "which the research had before it or someone else wrote since it was given" : "which the research had before it";
  return new UsageError(`${guard.task} is the person's instruction: it only adds — ${what} of ${id}, ${whose}, is not changed; nothing written`, {
    code: "task.add-only",
    params: { task: guard.task, id },
    hint,
  });
}

/** How a retraction of `id` may come about while working an instruction: the person's yes asked for, or what they said. */
function takeBackHint(id: string, guard: AddOnly): string {
  if (guard.asked?.has(id))
    return `the person's answer did not allow taking ${id} back: it stays as it is — say so in the close (strom session close --done …); never asked again`;
  return `only on the person's yes: strom task wait ${guard.task} --take-back ${id} --on "<what looks wrong, for the person, in the research language>" — their answer yes lets this task take ${id} back (nothing else), in its next session; meanwhile other work`;
}

const OTHER_VALUE = "a different value: add it as another fact with the material's citation (status lead) and a conflict naming both (strom conflict add); another parent or spouse: strom hypothesis add";

/** A fact of before as it is now: removed, retracted, a value it had changed, a citation taken off — or nothing. */
function factTaken(before: Event, after: Event | undefined): string | undefined {
  if (!after || (after.retracted && !before.retracted)) return `the fact ${before.id} taken off`;
  for (const f of FIELDS) if (filled(before[f]) && (after[f] ?? "").normalize("NFC").trim() !== (before[f] ?? "").normalize("NFC").trim()) return `the ${f} of the fact ${before.id}`;
  const cites = new Set((after.citations ?? []).map(citeKey));
  if ((before.citations ?? []).some((c) => !cites.has(citeKey(c)))) return `a citation of the fact ${before.id} taken off`;
  return undefined;
}

/** The first fact of before taken from, and whether it is its retraction (the fact kept, retracted) — or nothing. */
function eventsTaken(before: Event[], after: Event[], guard: AddOnly): { what: string; id: string; retracted: boolean } | undefined {
  const now = new Map(after.map((e) => [e.id, e]));
  for (const e of before) {
    if (e.retracted) continue;
    const next = now.get(e.id);
    const retracted = !!next?.retracted;
    // retracted on the person's yes to exactly it (strom task wait --take-back): the task may
    if (retracted && guard.allowed?.has(e.id)) continue;
    const taken = factTaken(e, next);
    if (taken) return { what: taken, id: e.id, retracted };
  }
  return undefined;
}

const relationOf = (c: ChildLink, partner?: string) => (partner !== undefined ? c.relations?.[partner] : undefined) ?? c.relation ?? "birth";

/** The first child of before whose relation to the family (or to one partner of it) is changed now, once known. */
function relationChanged(before: Family, after: Family): string | undefined {
  const now = new Map(after.children.map((c) => [c.person, c]));
  for (const c of before.children) {
    const n = now.get(c.person);
    if (!n) continue;
    const partners = [...new Set([...before.partners, ...Object.keys(c.relations ?? {})])];
    for (const who of partners.length ? partners : [undefined]) {
      const was = relationOf(c, who);
      if (was !== "unknown" && relationOf(n, who) !== was) return c.person;
    }
  }
  return undefined;
}

function notesTaken(before: Note[] | undefined, after: Note[] | undefined): boolean {
  const now = new Set((after ?? []).map(noteKey));
  return (before ?? []).some((n) => !now.has(noteKey(n)));
}

/**
 * The refusal of a write that takes from what the research had before the instruction (`guard`), else undefined. `prev`:
 * the record as it is before the write (none: a new record).
 */
export function takesAway(prev: AnyRecord | undefined, next: AnyRecord, guard: AddOnly): UsageError | undefined {
  if (!prev || prev.type !== next.type || !GUARDED.has(next.type)) return undefined;
  // made by the instruction's own work: its to change
  if (prev.created >= guard.since) return undefined;
  // a merge retracts the record merged away too: said as the merge it is, with the way to merge right
  if (next.mergedInto && !prev.mergedInto) return refusal(prev, "the record merged away", guard, "merge the other way: the research's person keeps, the new one goes into it (strom person merge <old> <new>), only with proof of more than the name");
  if (next.retracted && !prev.retracted) {
    // the person's yes to taking exactly this back (strom task wait --take-back): the task may
    if (guard.allowed?.has(prev.id)) return undefined;
    return refusal(prev, "the whole record taken back", guard, takeBackHint(prev.id, guard));
  }
  if (next.type === "person") {
    const p = prev as Person;
    const n = next as Person;
    const names = new Set(n.names.map(nameKey));
    if (p.names.some((x) => !names.has(nameKey(x)))) return refusal(p, "a name taken off or rewritten", guard, "add the other spelling as a name of its own (strom name add <P…> …), the one there stays");
    if (p.sex !== "U" && n.sex !== p.sex) return refusal(p, "the sex", guard, OTHER_VALUE);
    const taken = eventsTaken(p.events, n.events, guard);
    if (taken) return refusal(p, taken.what, guard, taken.retracted ? takeBackHint(taken.id, guard) : OTHER_VALUE);
    if (notesTaken(p.notes, n.notes)) return refusal(p, "a note taken off", guard, "add a note of its own instead");
  }
  if (next.type === "family") {
    const p = prev as Family;
    const n = next as Family;
    if (p.partners.some((x) => !n.partners.includes(x))) return refusal(p, "a partner taken off", guard, OTHER_VALUE);
    const kids = new Set(n.children.map((c) => c.person));
    if (p.children.some((c) => !kids.has(c.person))) return refusal(p, "a child taken off", guard, OTHER_VALUE);
    const child = relationChanged(p, n);
    if (child) return refusal(p, `the relation of the child ${child}`, guard, "another relation of the child (adopted, a stepchild, a foster child): a hypothesis with the material's citation (strom hypothesis add), the relation there stays");
    const taken = eventsTaken(p.events, n.events, guard);
    if (taken) return refusal(p, taken.what, guard, taken.retracted ? takeBackHint(taken.id, guard) : OTHER_VALUE);
    const cites = new Set((n.citations ?? []).map(citeKey));
    if ((p.citations ?? []).some((c) => !cites.has(citeKey(c)))) return refusal(p, "a citation taken off", guard, "add the citation of the material beside it");
    if (notesTaken(p.notes, n.notes)) return refusal(p, "a note taken off", guard, "add a note of its own instead");
  }
  return undefined;
}
