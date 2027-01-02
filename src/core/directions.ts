// Which direction of a research (G…) a task belongs to. A task names its
// research when it was added in a session of one (or named it); a task added
// elsewhere belongs to the direction its people are in — the narrowest one when
// several reach them (the ancestors of a grandmother before those of her
// grandson). The queue, the menu and the Strom app go by the same answer.

import type { Family, Hypothesis, HypothesisVariant, Person, Research, Task, VariantLink } from "./model.ts";
import { linePeople, researchPeople } from "./frontier.ts";
import { onlyLine, servesLine } from "./linework.ts";
import { subjectPeople } from "./records.ts";
import { typeOfId, type Tree } from "./tree.ts";
import { idOrder } from "./idorder.ts";

/**
 * A research with the people strom proposes work for (researchPeople). None does not mean the whole tree: a line of
 * descendants and a question have people all the same (linePeople), a review whose people are all proven has none left.
 */
export interface Scope {
  research: Research;
  people: Map<string, number>;
}

export function scopes(tree: Tree): Scope[] {
  return tree.list<Research>("research").map((research) => ({ research, people: researchPeople(tree, research) }));
}

/** The people a task is about: its persons, the partners of its families, the people of its conflicts and hypotheses. */
export function aboutPeople(tree: Tree, subject: string[]): string[] {
  const partners = subject.filter((id) => typeOfId(id) === "family").flatMap((id) => tree.get<Family>(id)?.partners ?? []);
  return [...new Set([...subjectPeople(tree, subject), ...partners])];
}

/** Whether a text names a record by its ID (any script around it: never \b, which knows only ASCII letters). */
export function namesId(text: string, id: string): boolean {
  // most texts name no ID at all: a regular expression each is built only for those that hold its letters
  return text.includes(id) && new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])${id}(?![\\p{L}\\p{M}\\p{N}])`, "u").test(text);
}

const PERSON_ID = /(?<![\p{L}\p{M}\p{N}])P\d{4,}(?![\p{L}\p{M}\p{N}])/gu;

/**
 * The people a hypothesis is about: those of its subject, and the people its variants' links would connect (strom
 * hypothesis link). A hypothesis no variant of which says what it would connect yet: the people of the tree its
 * question and its variants' claims name by ID instead ("the son of P0012 and P0013") — a variant that names a family
 * nothing links to the tree would join it, though the subject names only the person of the tree. Once links say it,
 * an ID in a claim is context (a wife, a witness), not who it is about. What each variant cites for or against it is
 * evidence, never who it is about.
 */
export function hypothesisPeople(tree: Tree, h: Hypothesis): string[] {
  const linked = h.variants.some((v) => v.links?.length);
  const named = linked
    ? h.variants.flatMap((v) => (v.links ?? []).flatMap((l) => linkPeople(tree, l)))
    : [h.question, ...h.variants.map((v) => v.claim)].flatMap((text) => text.match(PERSON_ID) ?? []);
  const people = named.filter((id) => {
    const p = tree.get<Person>(id);
    return p && !p.retracted;
  });
  return [...new Set([...aboutPeople(tree, h.subject), ...people])];
}

/** The people one variant names: those its links would connect and those its claim names by ID. */
export function variantPeople(tree: Tree, v: HypothesisVariant): string[] {
  return [...new Set([...(v.links ?? []).flatMap((l) => linkPeople(tree, l)), ...(v.claim.match(PERSON_ID) ?? [])])];
}

/** The variants that would join these people (any of them): by their links, or their claim naming them by ID. */
export function joiningVariants(tree: Tree, h: Hypothesis, people: Iterable<string>): string[] {
  const set = new Set(people);
  return h.variants.filter((v) => variantPeople(tree, v).some((x) => set.has(x))).map((v) => v.label);
}

/** The people a variant's link would connect: the child and its parents (the partners of its family), or its persons. */
export function linkPeople(tree: Tree, l: VariantLink): string[] {
  if (l.kind !== "child") return l.persons;
  const family = l.family ? tree.get<Family>(l.family) : undefined;
  return [l.person, ...(l.parents ?? []), ...(family && !family.retracted ? family.partners : [])];
}

/** The direction a task belongs to: its own, else the narrowest one its people are in; none for a task about nobody. */
export function directionOf(tree: Tree, t: Pick<Task, "subject"> & { research?: string }, all: Scope[]): string | undefined {
  if (t.research) return t.research;
  const about = aboutPeople(tree, t.subject);
  if (!about.length) return undefined;
  return all
    .filter((s) => about.some((p) => s.people.has(p)))
    .sort((a, b) => a.people.size - b.people.size || idOrder(a.research.id, b.research.id))[0]?.research.id;
}

/**
 * The direction a task counts toward now: its own (directionOf); of a line ended (strom research done), the narrowest
 * active line its people are in — computed, nothing written (the task keeps its research), so the line's tasks are its
 * own again once it is resumed. A paused line keeps its tasks (they wait: "not now"); an ended line no active line
 * reaches: its own, as before. The queue, the frontier's work, a session's line and the app go by it.
 */
export function effectiveDirection(tree: Tree, t: Pick<Task, "subject"> & { research?: string }, all: Scope[]): string | undefined {
  const own = directionOf(tree, t, all);
  if (!own) return undefined;
  const line = all.find((s) => s.research.id === own)?.research ?? tree.get<Research>(own);
  if (line?.state !== "done") return own;
  const about = aboutPeople(tree, t.subject);
  return (
    all
      .filter((s) => s.research.state === "active" && !s.research.retracted && about.some((p) => s.people.has(p)))
      .sort((a, b) => a.people.size - b.people.size || idOrder(a.research.id, b.research.id))[0]?.research.id ?? own
  );
}

/**
 * Which tasks are work of a research (strom session start --research, strom
 * run --research): its own, or about the people of its line (a task added
 * elsewhere or before it began) — of a line of descendants the descendants, of
 * a question its person; a task about nobody and of no research (a house, a
 * book, a place) when it serves those people (core/linework.ts) or the tree has
 * no other line that has not ended — else it is of no line, and the common
 * queue has it. The line's people are worked out once, for all the tasks asked.
 */
export function ofResearch(tree: Tree, research: Research): (t: Task) => boolean {
  const people = linePeople(tree, research);
  const alone = onlyLine(tree) === research.id;
  const serves = servesLine(tree, research);
  return (t) => {
    if (t.research === research.id) return true;
    const about = aboutPeople(tree, t.subject);
    return about.length ? about.some((p) => people.has(p)) : !t.research && (alone || serves(t));
  };
}
