// A write of a file of the material taken back (spec 199, the Undo of the Strom app's Accept): what the file was before
// the write, part by part, and how the write left each part (core/materialsave.ts keeps both with the write's answer).
// A part nobody touched since is put back exactly as it was, with no mark that anything was there: nobody "taken off by
// the person", no frame "turned down", the research's title the research's again — so the same proposal may be taken once
// more. A part somebody changed since is theirs: nothing of it is written over.

import { canonicalize } from "./json.ts";
import { assignHouses, assignMaterial, live, materialPersons } from "./material.ts";
import type { Input, MediaLink } from "./model.ts";
import { update } from "./records.ts";
import { REGIONS_MOST } from "./regions.ts";
import { sha256 } from "./seal.ts";
import type { Tree } from "./tree.ts";

/** The most people one file of a write adds or takes off: 50 of its own and one a frame (what takes a write back names them all). */
export const SAVE_MOST_PEOPLE = 50 + REGIONS_MOST;

/** The fields of a file a write may change, by what goes back together. */
const PARTS = {
  title: ["title", "titled"],
  kind: ["materialKind"],
  date: ["date"],
  people: ["persons", "sorted", "declined", "links"],
  houses: ["houses", "declinedHouses"],
  regions: ["regions", "regionsProposed"],
} as const satisfies Record<string, readonly (keyof Input)[]>;
type Part = keyof typeof PARTS;
const ALL = Object.keys(PARTS) as Part[];

/** A file's parts as its record has them (a field it does not have: none). */
export type FileParts = Record<Part, Partial<Input>>;

export interface Back {
  /** The parts the write changed, as they were before it. */
  before: Partial<FileParts>;
  /** The same parts as it left them (a hash of each). */
  after: Partial<Record<Part, string>>;
  /** When it was done (ISO). */
  at: string;
  /** A sort's proposal taken (or that taken back): undone also where a part was changed since, that part left as it is. */
  accepted?: true;
  /** The people the write put on the tasks the file waits in (T… → P…). */
  tasks?: Record<string, string[]>;
}

export function partsOf(i: Input): FileParts {
  const of = (fields: readonly (keyof Input)[]) => Object.fromEntries(fields.filter((k) => i[k] !== undefined).map((k) => [k, structuredClone(i[k])])) as Partial<Input>;
  return Object.fromEntries(ALL.map((p) => [p, of(PARTS[p])])) as FileParts;
}

const markOf = (part: Partial<Input>) => sha256(JSON.stringify(canonicalize(part)));

/** Whether a part is not as it was. */
export const partChanged = (part: Part, was: FileParts, now: FileParts): boolean => markOf(was[part]) !== markOf(now[part]);

/** What takes a write back: the parts it changed (none: undefined). */
export function backOf(was: FileParts, now: FileParts, o: { at: string; accepted: boolean; tasks?: Record<string, string[]> | undefined }): Back | undefined {
  const parts = ALL.filter((p) => partChanged(p, was, now));
  if (!parts.length) return undefined;
  return {
    before: Object.fromEntries(parts.map((p) => [p, was[p]])),
    after: Object.fromEntries(parts.map((p) => [p, markOf(now[p])])),
    at: o.at,
    ...(o.accepted ? { accepted: true as const } : {}),
    ...(o.tasks && Object.keys(o.tasks).length ? { tasks: o.tasks } : {}),
  };
}

/** The parts of a write as it left them still (its frames aside: a write says itself which frames it was made of). */
const untouched = (b: Back, now: FileParts): Part[] => (Object.keys(b.before) as Part[]).filter((p) => p === "regions" || markOf(now[p]) === b.after[p]);

/** Whether a part is back already: a write that takes it back ended on the way, asked again (the places it took back stay on the record). */
function isBack(b: Back, p: Part, now: FileParts): boolean {
  const was = b.before[p]!;
  if (p !== "people" || !now.people.links) return markOf(now[p]) === markOf(was);
  const n = was.links?.length ?? 0;
  const { links, ...rest } = now.people;
  return links.slice(n).every((l) => l.retracted?.undone) && markOf(n ? { ...rest, links: links.slice(0, n) } : rest) === markOf(was);
}

/** Whether a write may be taken back part by part: none of it changed since, or a sort's proposal taken. */
export function takesBack(b: Back, i: Input): boolean {
  const now = partsOf(i);
  const same = untouched(b, now);
  return !!b.accepted || (Object.keys(b.before) as Part[]).every((p) => same.includes(p) || isBack(b, p, now));
}

/**
 * The write taken back: each part untouched since as it was before; the people and houses of a part changed since: only
 * what the write itself put there or took off (a place somebody gave the file at a person since stays); a title, a kind,
 * a date changed since stays. `regions`: whether the frames go back too (the caller checked their version). A place in
 * the app's tree the write gave stays on the record as taken back (`undone`): the app is to learn it is gone. The
 * caller holds the tree lock.
 */
export function takeBack(tree: Tree, id: string, b: Back, ask: { add: string[]; remove: string[]; addHouses: string[]; removeHouses: string[]; regions: boolean }): void {
  const i = tree.get<Input>(id)!;
  const parts = untouched(b, partsOf(i)).filter((p) => p !== "regions" || ask.regions);
  if (parts.length) {
    const at = new Date().toISOString();
    update<Input>(
      tree,
      id,
      "input",
      (x) => {
        const next: Input = { ...x };
        for (const p of parts) {
          for (const k of PARTS[p]) delete next[k];
          Object.assign(next, structuredClone(b.before[p]));
        }
        if (parts.includes("people")) {
          const had: MediaLink[] = next.links ?? [];
          const given = (x.links ?? []).slice(had.length).map((l) => (l.retracted ? l : { ...l, retracted: { at, reason: "removed" as const, undone: true as const } }));
          if (given.length) next.links = [...had, ...given];
        }
        return next;
      },
      { op: "input.back", summary: `${id}: ${parts.join(", ")} as before the write taken back`, targets: parts.includes("people") ? [...new Set([...ask.add, ...ask.remove])] : [] },
    );
  }
  if (b.before.people && !parts.includes("people")) {
    const now = tree.get<Input>(id)!;
    const on = new Set(materialPersons(tree, now));
    const since = (p: string) => (now.links ?? []).some((l) => !l.retracted && l.at > b.at && live(tree, l.ref) === p);
    const add = ask.add.filter((p) => !on.has(p));
    const remove = ask.remove.filter((p) => on.has(p) && !since(p));
    if (add.length || remove.length) assignMaterial(tree, { files: [id], add, remove, undone: true, most: SAVE_MOST_PEOPLE });
  }
  if (b.before.houses && !parts.includes("houses")) assignHouses(tree, id, { add: ask.addHouses, remove: ask.removeHouses, undone: true });
}
