// A person's family tree (spec 093 U5, `strom export gedcom --person`): the cut of the tree one person gets, by the one
// rule of the Strom app's "Person's family tree" (its gift-tree.ts giftCutIds on lineage.ts familySet) — the person with
// all their ancestors, all their descendants, the siblings of the person and of every ancestor, the descendants of the
// ancestors up to the chosen depth (second cousins by default), everyone's partners, and the person's stepchildren with
// their families. Not in it: the ancestors of partners, people linked only through partners, islands. Descent goes
// through birth, adopted and unknown links (never step or foster), as the app's. Also the person's household (the app's
// giftHouseholdIds): the person, their partners but those divorced or separated from, their children. Nothing is changed.

import type { Family, Person } from "./model.ts";
import type { Tree } from "./tree.ts";
import { familiesAsChild, familiesAsPartner, relationTo } from "./people.ts";

/** How far the descendants of the ancestors reach: none, first cousins, second cousins, all (the app's GiftDepth). */
export type CutDepth = 0 | 1 | 2 | "all";

/** The depths as typed (the app's names and its numbers). */
const CUT_DEPTHS: Record<string, CutDepth> = { none: 0, "0": 0, cousins: 1, "1": 1, second: 2, "second-cousins": 2, "2": 2, all: "all" };

/** The default: second cousins (the app's GIFT_DEFAULT_DEPTH). */
export const CUT_DEFAULT_DEPTH: CutDepth = 2;

export function cutDepthOf(word: string | undefined): CutDepth | undefined {
  const w = word?.trim().toLowerCase();
  return w !== undefined && Object.hasOwn(CUT_DEPTHS, w) ? CUT_DEPTHS[w] : undefined;
}

/** The persons and families as the cut reads them: none removed, none merged into another. */
class Kin {
  private readonly tree: Tree;
  constructor(tree: Tree) {
    this.tree = tree;
  }

  has(id: string): boolean {
    const p = this.tree.get<Person>(id);
    return !!p && p.type === "person" && !p.retracted && !p.mergedInto;
  }

  /** The parents that carry descent (not step or foster), each once, in the order of the families. */
  descentParents(id: string): string[] {
    const out: string[] = [];
    for (const f of familiesAsChild(this.tree, id)) {
      const link = f.children.find((c) => c.person === id)!;
      for (const p of f.partners) {
        const rel = relationTo(link, p);
        if (rel === "step" || rel === "foster" || !this.has(p) || out.includes(p)) continue;
        out.push(p);
      }
    }
    return out;
  }

  /** Every child of a person's families (a stepchild too). */
  children(id: string): { person: string; descent: boolean }[] {
    const out = new Map<string, boolean>();
    for (const f of familiesAsPartner(this.tree, id)) {
      for (const c of f.children) {
        if (!this.has(c.person)) continue;
        const rel = relationTo(c, id);
        const descent = rel !== "step" && rel !== "foster";
        out.set(c.person, (out.get(c.person) ?? false) || descent);
      }
    }
    return [...out].map(([person, descent]) => ({ person, descent }));
  }

  descentChildren(id: string): string[] {
    return this.children(id).filter((c) => c.descent).map((c) => c.person);
  }

  /** The siblings through the parents that carry descent (half-siblings too). */
  descentSiblings(id: string): string[] {
    const out = new Set<string>();
    for (const par of this.descentParents(id)) for (const ch of this.descentChildren(par)) if (ch !== id) out.add(ch);
    return [...out];
  }

  /** The partners of a person's families as a couple (two parents of a child who are no couple: none). */
  partners(id: string, keep: (f: Family) => boolean = () => true): string[] {
    const out: string[] = [];
    for (const f of familiesAsPartner(this.tree, id)) {
      if (f.noCouple || !keep(f)) continue;
      for (const p of f.partners) if (p !== id && this.has(p) && !out.includes(p)) out.push(p);
    }
    return out;
  }

  /** The ancestors by generation (index 0: the parents), each once at the nearest generation. */
  ancestorGenerations(id: string): string[][] {
    const out: string[][] = [];
    const seen = new Set([id]);
    let frontier = [id];
    while (frontier.length) {
      const next: string[] = [];
      for (const child of frontier)
        for (const par of this.descentParents(child)) {
          if (seen.has(par)) continue;
          seen.add(par);
          next.push(par);
        }
      if (next.length) out.push(next);
      frontier = next;
    }
    return out;
  }

  /** A person and all their descendants, into `out`. */
  addDescendants(id: string, out: Set<string>): void {
    let frontier = [id];
    const seen = new Set([id]);
    out.add(id);
    while (frontier.length) {
      const next: string[] = [];
      for (const pid of frontier)
        for (const ch of this.descentChildren(pid)) {
          if (seen.has(ch)) continue;
          seen.add(ch);
          out.add(ch);
          next.push(ch);
        }
      frontier = next;
    }
  }

  addPartners(out: Set<string>): void {
    const partners = new Set<string>();
    for (const id of out) for (const p of this.partners(id)) if (!out.has(p)) partners.add(p);
    for (const p of partners) out.add(p);
  }
}

/** The people of a person's family tree at a depth (the app's recipientCut); a person not in the tree: none. */
export function personCut(tree: Tree, id: string, depth: CutDepth = CUT_DEFAULT_DEPTH): Set<string> {
  const kin = new Kin(tree);
  if (!kin.has(id)) return new Set();
  const all = new Set([id]);
  const gens = kin.ancestorGenerations(id);
  for (const g of gens) for (const a of g) all.add(a);
  kin.addDescendants(id, all);
  // sideways: the siblings of the person and of every ancestor; the ancestors' descendants up to the depth
  for (const x of [id, ...gens.flat()]) for (const sib of kin.descentSiblings(x)) all.add(sib);
  const top = depth === "all" ? gens.length : Math.min(gens.length, depth + 1);
  for (let g = 0; g < top; g++) for (const a of gens[g]!) kin.addDescendants(a, all);
  kin.addPartners(all);
  // the person's stepchildren with their descendants and partners
  const own = new Set(kin.children(id).filter((c) => kin.descentParents(c.person).includes(id)).map((c) => c.person));
  const step = new Set<string>(kin.children(id).filter((c) => !own.has(c.person)).map((c) => c.person));
  for (const p of kin.partners(id)) for (const c of kin.children(p)) if (!own.has(c.person)) step.add(c.person);
  for (const s of step) {
    const family = new Set<string>();
    kin.addDescendants(s, family);
    kin.addPartners(family);
    for (const x of family) all.add(x);
  }
  return all;
}

/** A couple that ended: divorced or separated, or a divorce recorded after its last marriage. */
function ended(f: Family): boolean {
  if (f.union) return f.union === "divorced" || f.union === "separated";
  const events = f.events.filter((e) => !e.retracted);
  const year = (d: string | undefined) => Number(/(\d{3,4})(?!.*\d{3,4})/u.exec(d ?? "")?.[1] ?? NaN);
  const divorce = events.filter((e) => e.kind === "DIV");
  if (!divorce.length) return false;
  const last = Math.max(...divorce.map((e) => year(e.date)).filter((y) => !Number.isNaN(y)), -Infinity);
  return !events.some((e) => e.kind === "MARR" && year(e.date) > last);
}

/** The person's household, shown in full in a file for them: the person, their partners but the ended couples, their children. */
export function personHousehold(tree: Tree, id: string): Set<string> {
  const kin = new Kin(tree);
  if (!kin.has(id)) return new Set();
  return new Set([id, ...kin.partners(id, (f) => !ended(f)), ...kin.children(id).map((c) => c.person)]);
}
