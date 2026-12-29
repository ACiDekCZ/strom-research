// Who may be living is never written of a house by an agent (spec 210 K5.6): a holder or a resident whose time there
// reaches the last HOUSE_AGE years, unless their death is documented — in the tree (a death or a burial with a source, or
// one the user or an import says), or by the source of the item itself (died). Only what an agent writes now: what is
// written already, what the person writes in the app or their terminal stays as it is.

import { UsageError } from "./errors.ts";
import { HOUSE_AGE } from "./houseauto.ts";
import type { HouseHolder, HouseResident, Person, Source } from "./model.ts";
import { ownerOf } from "./origin.ts";
import type { Tree } from "./tree.ts";

type Dweller = Pick<HouseHolder | HouseResident, "name" | "person" | "from" | "to" | "died" | "sources">;

/** A digit of any script by its value: the digits of a script stand one after another. */
const digit = (c: string): string => {
  const at = c.codePointAt(0)!;
  let n = 0;
  while (n < 9 && /^\p{Nd}$/u.test(String.fromCodePoint(at - n - 1))) n++;
  return String(n);
};

/** The years of a date as written ("1868-05", "12. 3. 1931", "1920–1931"), in the digits of any script. */
export const yearsIn = (date: string | undefined): number[] =>
  [...(date ?? "").normalize("NFKC").replace(/\p{Nd}/gu, digit).matchAll(/(?<![0-9])[0-9]{3,4}(?![0-9])/gu)].map((m) => Number(m[0]));

/** Whether someone's time in a house reaches the last HOUSE_AGE years: by its years, an end that is no year ("today"), else by the date of its sources. */
export function reachesLiving(tree: Pick<Tree, "get">, x: Dweller, year = new Date().getFullYear()): boolean {
  const from = year - HOUSE_AGE;
  if (x.to && !/\p{Nd}/u.test(x.to.normalize("NFKC"))) return true;
  const said = [...yearsIn(x.from), ...yearsIn(x.to)];
  const years = said.length ? said : (x.sources ?? []).flatMap((s) => (s.source ? yearsIn(tree.get<Source>(s.source)?.date) : []));
  return years.some((y) => y >= from);
}

const DEATHS: ReadonlySet<string> = new Set(["DEAT", "BURI"]);

/** Whether the death of a person of the tree is documented: a source says it, the person confirmed it, or it is the user's or an import's. */
export const deathRecorded = (p: Pick<Person, "events"> | undefined): boolean =>
  !!p?.events.some((e) => DEATHS.has(e.kind) && !e.retracted && e.status !== "disproven" && (e.citations.length > 0 || !!e.verified || ownerOf(e.origin) !== "research"));

/** Whether a time says a century that surely ended before the living were born, in words of any language: "18. století". */
const oldCentury = (d: string | undefined): boolean => {
  const said = (d ?? "").match(/\p{Nd}+/gu) ?? [];
  return said.length > 0 && said.every((n) => n.length <= 2 && Number(n.normalize("NFKC")) <= 19);
};

/** Whether anything says when someone was there: a year of their own, of their death, a century, the date of a source of theirs. */
const datedAt = (tree: Pick<Tree, "get">, x: Dweller): boolean =>
  [x.from, x.to, x.died].some((d) => yearsIn(d).length > 0 || oldCentury(d)) || !!x.sources?.some((s) => s.source && yearsIn(tree.get<Source>(s.source)?.date).length > 0);

/**
 * Refuse one who may be living to an agent (code house.living), saying why and what would hold; so one nothing says the
 * time of, until the agent says that it is not known (undated).
 */
export function assertNotLiving(tree: Pick<Tree, "get">, x: Dweller, what: "holder" | "resident", undated = false): void {
  if (x.died && x.sources?.length) return;
  const p = x.person ? tree.get<Person>(x.person) : undefined;
  if (deathRecorded(p)) return;
  if (!reachesLiving(tree, x)) {
    if (undated || datedAt(tree, x)) return;
    throw new UsageError(`${x.name}: a ${what} with no year, and nothing of its source says when — whether they may be living is not known`, {
      code: "house.undated",
      hint: `when they were there: --since <year> or --until <year>; the source says no time and nobody of the last ${HOUSE_AGE} years is meant: --undated; otherwise they are left out`,
    });
  }
  const time = [x.from, x.to].filter(Boolean).join("–");
  throw new UsageError(`${x.name}${time ? ` ${time}` : ""}: a ${what} within the last ${HOUSE_AGE} years with no death recorded${p ? ` (${p.id})` : ""} may be living — an agent never writes them`, {
    code: "house.living",
    hint: `their death in a source: --died <year> with that --source${p ? `, or first the death of ${p.id} with its source` : ""}; otherwise they are left out, in a note or an event too`,
  });
}
