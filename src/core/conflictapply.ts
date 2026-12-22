// The value a decided conflict chose written into the fact (strom conflict apply, the bridge's POST /conflict/apply —
// spec 196 §G): the person's act, never an agent's. The fact's date or place set to the value, citing the source of the
// claim picked; the old value kept by the fact's history; an alternative record of the same fact that holds the value
// now retracted with the reason, its citations the fact's — nothing deleted.

import { isSharedNumber } from "./sharednumber.ts";
import type { Citation, Conflict, Event, Family, Person, Source } from "./model.ts";
import type { Tree } from "./tree.ts";
import { UsageError } from "./errors.ts";
import { chosenValue, type ChosenValue } from "./conflicts.ts";
import { normalizeDate } from "./gdate.ts";
import { preferred } from "./people.ts";
import { editEvent, findEventOwner, retractEvent } from "./actions.ts";
import { personChangedFact } from "./origin.ts";
import { altRecordOf } from "./labelkind.ts";
import { phrase } from "./phrases.ts";

/** What strom conflict apply did: the fact, its value before and now, the alternatives retracted, the sources cited. */
export interface ConflictApplied {
  conflict: string;
  event: string;
  owner: string;
  scope: ChosenValue["scope"];
  value: string;
  /** The fact's value before ("": none). */
  was: string;
  /** Nothing written: the fact holds the value already. */
  changed: boolean;
  retracted: string[];
  cited: string[];
}

/** A value as the fact holds it, to compare: a date in its GEDCOM form, a place as written (spaces collapsed). */
function comparable(scope: ChosenValue["scope"], v: string | undefined): string {
  const t = (v ?? "").normalize("NFC").replace(/\s+/gu, " ").trim();
  return scope === "date" ? (normalizeDate(t) ?? t) : t;
}

/** The kinds a conflict's fact is told by (a baptism the research wrote as a christening, or the other way round). */
const kindsOf = (fact: string): string[] => (fact === "CHR" ? ["CHR", "BAPM"] : fact === "BAPM" ? ["BAPM", "CHR"] : [fact]);

/**
 * The fact a conflict's value goes into: the fact of the user's edit (or of an agent's proposal), else the one of its
 * kind that counts (people.ts preferred) of the first person or couple it is about. None: no such fact any more.
 */
export function conflictTarget(tree: Tree, c: Conflict): { owner: Person | Family; event: Event } | undefined {
  const kinds = kindsOf(c.fact ?? "");
  if (c.edit?.event) {
    try {
      const found = findEventOwner(tree, c.edit.event);
      if (kinds.includes(found.event.kind) && !found.event.retracted && found.event.status !== "disproven" && !found.owner.retracted) return found;
    } catch (e) {
      if (isSharedNumber(e)) throw e;
      // gone: the fact of its kind that counts, below
    }
  }
  const owners: (Person | Family)[] = [];
  const persons = c.subject.filter((s) => /^P\d+$/u.test(s));
  for (const id of c.subject) {
    const r = tree.get<Person | Family>(id);
    if (r && (r.type === "person" || r.type === "family") && !r.retracted) owners.push(r);
  }
  // a couple named by its partners: their family
  if (persons.length >= 2)
    for (const f of tree.list<Family>("family")) if (!f.retracted && persons.every((p) => f.partners.includes(p)) && !owners.includes(f)) owners.push(f);
  for (const owner of owners)
    for (const kind of kinds) {
      const event = preferred(owner.events, kind);
      if (event) return { owner, event };
    }
  return undefined;
}

/**
 * The other records of the fact whose date is now the fact's (a second birth or death, the Strom app's alternative
 * record of one in any of its languages): what K1.1 would find against the fact once the value is written.
 */
function alternatives(owner: Person | Family, fact: Event, value: string): Event[] {
  return owner.events.filter(
    (e) =>
      e.id !== fact.id &&
      !e.retracted &&
      e.status !== "disproven" &&
      (e.kind === fact.kind || altRecordOf(e) === fact.kind) &&
      comparable("date", e.date) === value,
  );
}

/**
 * Write the value a decided conflict chose into its fact, as the person's decision (the command is the person's own,
 * under the tree's lock). `value`: the value the person was shown (the Strom file's _STROM_VALUE), `expect`: the fact as
 * they saw it — either different now refuses (conflict.changed). Refused: no conflict or no fact (conflict.no-match),
 * open (conflict.open), no value to write (conflict.no-value). The fact holding the value already: nothing written.
 */
export function applyConflict(tree: Tree, ref: string, ask: { value?: string | undefined; expect?: string | undefined } = {}): ConflictApplied {
  return tree.withTreeLock(() => {
    const id = /^[Xx]\d+$/u.test(ref.trim()) ? `X${ref.trim().slice(1).padStart(4, "0")}` : ref.trim();
    const c = tree.get<Conflict>(id);
    if (!c || c.type !== "conflict" || c.retracted) throw new UsageError(`no conflict ${ref} in the research`, { hint: "strom conflict list --all", code: "conflict.no-match", params: { id: ref } });
    if (c.state !== "resolved") throw new UsageError(`${id} is open: decide it first (strom conflict resolve ${id})`, { code: "conflict.open", params: { id } });
    const chosen = chosenValue(tree, c);
    if (!chosen)
      throw new UsageError(`${id} chose no date or place of a fact (its conclusion: ${c.resolution ?? ""}): change the fact with strom event edit`, { code: "conflict.no-value", params: { id } });
    if (ask.value !== undefined && comparable(chosen.scope, ask.value) !== comparable(chosen.scope, chosen.value))
      throw new UsageError(`${id} chose ${chosen.value} now, not ${ask.value}`, { hint: `strom conflict show ${id}`, code: "conflict.changed", params: { id, value: chosen.value } });
    const target = conflictTarget(tree, c);
    if (!target) throw new UsageError(`${id}: the research has no ${c.fact} of ${c.subject.join(", ")} to write ${chosen.value} into`, { hint: `strom conflict show ${id}`, code: "conflict.no-match", params: { id } });
    const { owner, event } = target;
    const was = event[chosen.scope] ?? "";
    if (ask.expect !== undefined && comparable(chosen.scope, ask.expect) !== comparable(chosen.scope, was))
      throw new UsageError(`${event.id} holds ${was || "no " + chosen.scope} now, not ${ask.expect}`, { hint: `strom conflict show ${id}`, code: "conflict.changed", params: { id, event: event.id, now: was } });
    const done = { conflict: id, event: event.id, owner: owner.id, scope: chosen.scope, value: chosen.value, was };
    if (comparable(chosen.scope, was) === comparable(chosen.scope, chosen.value)) return { ...done, changed: false, retracted: [], cited: [] };
    const others = chosen.scope === "date" ? alternatives(owner, event, comparable("date", chosen.value)) : [];
    // the citations of the records it came from, and the source of the claim picked (where nothing cites it yet)
    const cites: Citation[] = others.flatMap((e) => e.citations.map(({ main: _main, ...plain }) => plain));
    const source = chosen.source ? tree.get<Source>(chosen.source) : undefined;
    if (source?.type === "source" && !source.retracted && ![...event.citations, ...cites].some((x) => x.source === source.id)) cites.push({ source: source.id });
    // never a citation the person took off this fact (spec 095 K3)
    const removed = (x: Citation) => (event.uncited ?? []).some((u) => !u.cleared && u.source === x.source && (u.locator ?? "") === (x.locator ?? ""));
    const kept = cites.filter((x) => !removed(x));
    const reason = phrase(tree.lang, "conflict.apply", { id, was: was || "—" });
    editEvent(tree, event.id, { ...(chosen.scope === "date" ? { date: chosen.value } : { place: chosen.value }), mark: (b, n) => personChangedFact(tree, b, n, kept) }, reason);
    for (const e of others) retractEvent(tree, e.id, phrase(tree.lang, "conflict.apply.retract", { event: event.id, id }));
    return { ...done, changed: true, retracted: others.map((e) => e.id), cited: [...new Set(kept.map((x) => x.source))] };
  });
}

/**
 * A decided conflict whose value the fact does not hold (strom conflict resolve says how to write it: strom conflict
 * apply): the fact, its value now and the value chosen. None: no value chosen, no fact, or the fact holds it.
 */
export function applyOffer(tree: Tree, c: Conflict): { event: string; was: string; value: string } | undefined {
  const chosen = chosenValue(tree, c);
  const target = chosen ? conflictTarget(tree, c) : undefined;
  if (!chosen || !target) return undefined;
  const was = target.event[chosen.scope] ?? "";
  return comparable(chosen.scope, was) === comparable(chosen.scope, chosen.value) ? undefined : { event: target.event.id, was, value: chosen.value };
}
