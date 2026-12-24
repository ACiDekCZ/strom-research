// The family of a house (spec 145 T34): someone of a house's history off the tree (a holder or a resident with no
// person) who may be of the family of a person of the tree. strom finds those of the same surname itself, in the
// family's time there; an agent writes one a record links to the family (strom house family add). Each is a hypothesis
// of the research (Hypothesis.house) only the person decides — linking the item to a person of the tree (strom house
// family link, POST /houses/resident) or in What waits. Its check is a task of its own (origin house-family:<A…>, one
// per house, level verify): what the records of the family's time say, written by the agent (strom house family
// result) — never a new person of the tree.

import { linkSure, sureLinks } from "./housepeople.ts";
import { UsageError } from "./errors.ts";
import { HOUSE_AGE, HOUSE_SPAN } from "./houseauto.ts";
import { historyDoneOf, yearIn } from "./housewindow.ts";
import { findHouse, houseRows, type HouseRow } from "./houses.ts";
import type { House, HouseCertainty, HouseFamilyOutcome, HouseFamilyRelation, HouseHolder, HouseResident, HouseSource, Hypothesis, HypothesisHouse, Person, Place, Task } from "./model.ts";
import { displayName, lifespan, parseName } from "./people.ts";
import { phrase } from "./phrases.ts";
import { create, update } from "./records.ts";
import { actsAsArchive } from "./state.ts";
import { sameFamily } from "./surnames.ts";
import { foldText } from "./text.ts";
import { now, type Tree } from "./tree.ts";
import { idOrder } from "./idorder.ts";

/** The origin of the check of a house's hypotheses: house-family:<A…> (no task of a house's research: no house: prefix). */
export const HOUSE_FAMILY_PREFIX = "house-family:";
export const familyOrigin = (house: string): string => `${HOUSE_FAMILY_PREFIX}${house}`;
/** A task checking the hypotheses of a house's family. */
export const forFamilyCheck = (t: Pick<Task, "origin">): boolean => typeof t.origin === "string" && t.origin.startsWith(HOUSE_FAMILY_PREFIX);
/** The house (A…) a check of its family is of. */
export const familyHouseOf = (t: Pick<Task, "origin">): string | undefined => (forFamilyCheck(t) ? t.origin.slice(HOUSE_FAMILY_PREFIX.length) : undefined);

/** What one check of a house's family takes before this research measured them (minutes; no price). */
export const FAMILY_CHECK_MINUTES = 15;

const LIVE = new Set<Task["state"]>(["open", "doing", "parked", "waiting"]);
type Item = (HouseHolder | HouseResident) & { list: "holders" | "residents" };

/** The hypotheses of houses (of one house): neither retracted nor merged. */
export function houseHypotheses(tree: Tree, house?: string): Hypothesis[] {
  return tree.list<Hypothesis>("hypothesis").filter((h) => !!h.house && !h.retracted && !(h as { mergedInto?: string }).mergedInto && (!house || h.house.house === house));
}

/** How many open hypotheses of its family each house has (GET /houses summary.family). */
export function openFamilyCounts(tree: Tree): Map<string, number> {
  const out = new Map<string, number>();
  for (const h of houseHypotheses(tree)) if (h.state === "open") out.set(h.house!.house, (out.get(h.house!.house) ?? 0) + 1);
  return out;
}

const itemsOf = (h: House): Item[] => [...(h.holders ?? []).map((x) => ({ ...x, list: "holders" as const })), ...(h.residents ?? []).map((x) => ({ ...x, list: "residents" as const }))];

/** An item's years: from and to as written (either alone stands for both); none without a year. */
function itemYears(item: { from?: string; to?: string }): { lo: number; hi: number } | undefined {
  const a = yearIn(item.from);
  const b = yearIn(item.to);
  if (a === undefined && b === undefined) return undefined;
  return { lo: a ?? b!, hi: b ?? a! };
}

/** An item reaching the last HOUSE_AGE years: one of the living may be among them — never a hypothesis, never checked. */
export function recentItem(item: { from?: string; to?: string }, year = new Date().getFullYear()): boolean {
  const y = itemYears(item);
  return !!y && y.hi >= year - HOUSE_AGE;
}

const WORD = /[\p{L}\p{M}\p{N}]+(?:[-'’][\p{L}\p{M}\p{N}]+)*/gu;

/** Where the name of someone of a house ends and what the record says of them begins: a comma, a semicolon, a colon, a spaced dash. */
export const NAME_END = /[,;:，、،；]|\s[-–—]\s/u;
/** A part in brackets: another form of the name, a reading unsure, a note ("Wenzel (Václav) Lhoták", "Jan Lh[otá?]k"). */
const BRACKETS = /\([^()]*\)|\[[^[\]]*\]/gu;

/**
 * The words of a name that may be its surname: the one between slashes, else the words of the name itself — what an
 * item says before what the record says of them ("Jan Lhoták, cottager, with his wife … († 1857)": Jan, Lhoták; never
 * the year, the number or a word of the note at its end), without a part in brackets, a number, an abbreviation ("st.",
 * "Jr.") or a word in lower case beside words in upper case ("roz.", "s manželkou", "van"). Two words at least: a given
 * name alone ("Barbora, daughter of …") is no one's surname.
 */
export function surnameWords(name: string): string[] {
  const n = name.normalize("NFC");
  if (n.includes("/")) {
    const s = parseName(n).surname;
    return s ? [s] : [];
  }
  const part = n.replace(BRACKETS, " ").split(NAME_END)[0] ?? "";
  const found = [...part.matchAll(WORD)].map((m) => ({ word: m[0], abbreviation: part[m.index! + m[0].length] === "." && [...m[0]].length <= 3 }));
  const words = found.filter((x) => !x.abbreviation && !/\p{N}/u.test(x.word)).map((x) => x.word);
  if (words.length < 2) return [];
  const upper = words.filter((w) => !/^\p{Ll}/u.test(w));
  const kept = upper.length ? upper : words;
  return kept.length < 2 ? [] : [...new Set(kept)];
}

/** The surnames of a person of the tree: of birth and of marriage. */
const surnamesOf = (p: Person): string[] => [...new Set(p.names.map((n) => n.surname?.trim() ?? "").filter(Boolean))];

/** The years of the facts of a person of the tree in the house. */
function yearsIn(row: HouseRow, id: string): number[] {
  return (row.tree?.events ?? [])
    .filter((e) => (e.owner.type === "person" ? e.owner.id === id : (e.owner.partners ?? []).includes(id)))
    .map((e) => yearIn(e.event.date))
    .filter((y): y is number => y !== undefined);
}

const distance = (ys: number[], y: { lo: number; hi: number }): number => (ys.length ? Math.min(...ys.map((v) => (v < y.lo ? y.lo - v : v > y.hi ? v - y.hi : 0))) : Number.MAX_SAFE_INTEGER);

/** A house's candidate: an item off the tree, the person of the tree, the relation, how sure. */
export interface FamilyFind {
  item: Item;
  to: string;
  relation: HouseFamilyRelation;
  certainty: HouseCertainty;
}

/**
 * Those of a house's history off the tree who may be of the family of its people (strom's own find, by surname): its
 * holders and residents with no person and no hypothesis of their own, in the family's time there (± HOUSE_SPAN years,
 * none without a year, none of the last HOUSE_AGE years), whose surname is one of the tree's people in the house (birth
 * or married, its forms for a man and a woman, or a form the person made one family with it: sameFamily) — the name
 * of an item its words before what the record says of them (surnameWords). The person nearest in time; a holder handing
 * it to that person by inheritance or marriage a parent, one taking it from them by inheritance a child, else a relative.
 */
export function findFamily(tree: Tree, row: HouseRow, year = new Date().getFullYear()): FamilyFind[] {
  const h = row.record ? tree.get<House>(row.record.id) : undefined;
  if (!h || !row.tree || !row.years) return [];
  const had = new Set(houseHypotheses(tree, h.id).map((x) => x.house!.item));
  const own = new Set((h.name?.match(WORD) ?? []).map((w) => foldText(w)));
  const people = [...row.tree.persons].map((id) => tree.get<Person>(id)).filter((p): p is Person => !!p && !p.retracted && !(p as { mergedInto?: string }).mergedInto);
  const family = sameFamily(tree);
  const out: FamilyFind[] = [];
  for (const item of itemsOf(h)) {
    if (item.person || had.has(item.id)) continue;
    const y = itemYears(item);
    if (!y || y.hi >= year - HOUSE_AGE) continue;
    if (y.hi < row.years.from - HOUSE_SPAN || y.lo > row.years.to + HOUSE_SPAN) continue;
    const words = surnameWords(item.name).filter((w) => !own.has(foldText(w)));
    if (!words.length) continue;
    const same = people.filter((p) => surnamesOf(p).some((s) => words.some((w) => family(w, s))));
    if (!same.length) continue;
    const to = same.map((p) => ({ id: p.id, d: distance(yearsIn(row, p.id), y) })).sort((a, b) => a.d - b.d || idOrder(a.id, b.id))[0]!.id;
    out.push({ item, to, ...relationOf(h, item, to) });
  }
  return out;
}

/** A holder before or after the person's own holding, handed on by inheritance (or marriage): parent or child, medium. */
function relationOf(h: House, item: Item, to: string): { relation: HouseFamilyRelation; certainty: HouseCertainty } {
  if (item.list === "holders") {
    const holder = item as HouseHolder & Item;
    for (const mine of h.holders.filter((x) => x.person === to)) {
      const from = yearIn(mine.from);
      const end = yearIn(mine.to);
      const handed = yearIn(holder.to);
      const took = yearIn(holder.from);
      if (from !== undefined && handed !== undefined && Math.abs(handed - from) <= 2 && (mine.how === "inheritance" || mine.how === "marriage")) return { relation: "parent", certainty: "medium" };
      if (end !== undefined && took !== undefined && Math.abs(took - end) <= 2 && holder.how === "inheritance") return { relation: "child", certainty: "medium" };
    }
  }
  return { relation: "relative", certainty: "guess" };
}

const placeName = (tree: Tree, h: House): string => tree.get<Place>(h.place)?.names[0]?.name ?? h.place;
const houseLabel = (tree: Tree, h: House): string => `${placeName(tree, h)} ${h.house}${h.name ? ` (${h.name})` : ""}`;
/**
 * A person of the tree in a text of a house's family: the name and the years, never the research's id (P…) — the app
 * shows the text as it is; the id goes beside it as a field of its own (Hypothesis.subject, HypothesisHouse.to).
 */
const personLabel = (tree: Tree, id: string): string => {
  const p = tree.get<Person>(id);
  if (!p) return id;
  const years = lifespan(p);
  return `${displayName(p)}${years ? ` (${years})` : ""}`;
};

/**
 * The why of a hypothesis of a house for the app (familyOut text): strom's own of the surname said again in the tree's
 * language (none written before kept its "(P…)"), the agent's of a record without the source strom put before it (the
 * source is a field of its own, sources) — never an id of the research strom wrote into it.
 */
function familyText(tree: Tree, x: Hypothesis): string {
  const hh = x.house!;
  if (hh.basis === "surname") return phrase(tree.lang, "house.family.basis.surname", { name: hh.name, person: personLabel(tree, hh.to) });
  const first = x.variants.find((v) => v.label === "A")?.support[0];
  if (first === undefined) return x.question;
  const sourced = hh.sources?.find((s) => s.source)?.source;
  return sourced && first.startsWith(`${sourced} `) ? first.slice(sourced.length + 1) : first;
}

/** Write a hypothesis of a house: its question, its two variants (of the family, or only of the house), Hypothesis.house. */
export function addFamilyHypothesis(
  tree: Tree,
  h: House,
  item: Item,
  what: { to: string; relation: HouseFamilyRelation; basis: "surname" | "record"; certainty: HouseCertainty; sources?: HouseSource[]; text?: string },
): Hypothesis {
  const lang = tree.lang;
  const name = item.name.normalize("NFC");
  const person = personLabel(tree, what.to);
  const house = houseLabel(tree, h);
  const role = phrase(lang, item.list === "holders" ? "house.family.role.holder" : "house.family.role.resident");
  const relation = phrase(lang, `house.family.rel.${what.relation}`);
  const support = what.basis === "surname" ? phrase(lang, "house.family.basis.surname", { name, person }) : what.text!;
  const sourced = what.sources?.find((s) => s.source)?.source;
  const info: HypothesisHouse = {
    house: h.id,
    item: item.id,
    name,
    to: what.to,
    relation: what.relation,
    basis: what.basis,
    certainty: what.certainty,
    ...(what.sources?.length ? { sources: what.sources } : {}),
  };
  return create<Hypothesis>(
    tree,
    "hypothesis",
    {
      question: phrase(lang, "house.family.question", { name, person, house }).slice(0, 300),
      subject: [what.to, h.id],
      variants: [
        { label: "A", claim: phrase(lang, "house.family.claim.a", { name, relation, person }).slice(0, 500), support: [sourced && !support.includes(sourced) ? `${sourced} ${support}` : support], against: [] },
        { label: "B", claim: phrase(lang, "house.family.claim.b", { name, person, role, house }).slice(0, 500), support: [], against: [] },
      ],
      state: "open",
      house: info,
    },
    (id) => `+${id} hypothesis of the house ${h.id}: ${item.id} of the family of ${what.to} (${what.basis})`,
    [what.to, h.id],
  );
}

/** strom's own find in a house (findFamily) written: its hypotheses, none twice. Inside the tree's lock. */
export function writeFamilyFinds(tree: Tree, row: HouseRow): Hypothesis[] {
  const h = row.record ? tree.get<House>(row.record.id) : undefined;
  if (!h || tree.dryRun || actsAsArchive(tree)) return [];
  return findFamily(tree, row).map((f) => addFamilyHypothesis(tree, h, f.item, { to: f.to, relation: f.relation, basis: "surname", certainty: f.certainty, ...(f.item.sources?.length ? { sources: f.item.sources } : {}) }));
}

/** The item of a house a hypothesis may be written of (strom house family add): off the tree, of its time, none yet. */
export function familyItem(tree: Tree, h: House, itemId: string): Item {
  const item = itemsOf(h).find((x) => x.id === itemId);
  if (!item) throw new UsageError(`no ${itemId} among the holders and residents of ${h.id}`, { code: "house.row.unknown", hint: `strom house show ${h.id}` });
  return item;
}

/** The open hypothesis of an item, if any. */
export const itemHypothesis = (tree: Tree, house: string, item: string): Hypothesis | undefined => houseHypotheses(tree, house).find((x) => x.house!.item === item);

/** The live check of a house's family (its task alive), if any. */
export function liveFamilyCheck(tree: Tree, house: string): Task | undefined {
  return tree.list<Task>("task").find((t) => !t.retracted && t.origin === familyOrigin(house) && LIVE.has(t.state));
}

/** The hypotheses a check of a house takes: open, with no outcome yet (or those named). */
const unchecked = (tree: Tree, house: string): Hypothesis[] => houseHypotheses(tree, house).filter((x) => x.state === "open" && !x.house!.check?.outcome && !recentItem(itemOf(tree, x) ?? {}));

const itemOf = (tree: Tree, x: Hypothesis): Item | undefined => {
  const h = tree.get<House>(x.house!.house);
  return h ? itemsOf(h).find((i) => i.id === x.house!.item) : undefined;
};

/**
 * The check of a house's hypotheses (one task per house, level verify): its task alive taken (the hypotheses named
 * added to it; asked: moved up), else a new one for its open hypotheses with no outcome (or those named). None in an
 * archive, none with nothing to check. Inside the tree's lock.
 */
export function familyCheckTask(tree: Tree, houseId: string, opts: { hypotheses?: Hypothesis[]; asked?: string; top?: boolean } = {}): { task?: Task; made: boolean } {
  if (tree.dryRun || actsAsArchive(tree)) return { made: false };
  const h = tree.get<House>(houseId);
  if (!h) return { made: false };
  const these = opts.hypotheses ?? unchecked(tree, houseId);
  const live = liveFamilyCheck(tree, houseId);
  if (live) {
    const add = these.map((x) => x.id).filter((id) => !live.subject.includes(id));
    const task =
      add.length || opts.asked
        ? update<Task>(
            tree,
            live.id,
            "task",
            (t) => ({
              ...t,
              subject: [...new Set([...t.subject, ...add, ...these.map((x) => x.house!.to)])],
              ...(opts.asked ? { asked: opts.asked, ...(t.state === "parked" ? { state: "open" as const } : {}), ...(opts.top ? { queueAt: { do: "next" as const, at: opts.asked } } : {}) } : {}),
            }),
            { op: "task.edit", summary: `${live.id} check of the family of ${houseId}${add.length ? ` +${add.join(", ")}` : ""}${opts.asked ? " asked by the person" : ""}` },
          )
        : live;
    for (const x of these) markCheck(tree, x, task.id);
    return { task, made: false };
  }
  if (!these.length) return { made: false };
  const lang = tree.lang;
  const house = houseLabel(tree, h);
  const task = create<Task>(
    tree,
    "task",
    {
      level: "verify",
      priority: 3,
      subject: [...new Set([...these.map((x) => x.id), ...these.map((x) => x.house!.to)])],
      state: "open",
      what: phrase(lang, "house.family.what", { house }).slice(0, 200),
      where: [phrase(lang, "house.family.where", { house })],
      why: phrase(lang, "house.family.why", { house, count: these.length }).slice(0, 1000),
      doneWhen: phrase(lang, "house.family.done", { ids: these.map((x) => x.id).join(", ") }).slice(0, 500),
      origin: familyOrigin(houseId),
      ...(opts.asked ? { asked: opts.asked, ...(opts.top ? { queueAt: { do: "next" as const, at: opts.asked } } : {}) } : {}),
    },
    (id) => `+${id} task "check of the family of the house ${houseId}" (${these.map((x) => x.id).join(", ")})`,
  );
  for (const x of these) markCheck(tree, x, task.id);
  return { task, made: true };
}

/** A hypothesis's check: its task (a new check: what the one before found stays in its notes). */
function markCheck(tree: Tree, x: Hypothesis, task: string): void {
  const cur = tree.get<Hypothesis>(x.id) ?? x;
  if (cur.house!.check?.task === task && !cur.house!.check.outcome) return;
  update<Hypothesis>(tree, x.id, "hypothesis", (y) => ({ ...y, house: { ...y.house!, check: { task } } }), { op: "hypothesis.house", summary: `${x.id} checked in ${task}` });
}

/**
 * What a check found (strom house family result, the agent's): its outcome, the hypothesis's certainty now, the records
 * read, its argument (up: for A, down: against A, refuted: for B). Refuted: the hypothesis stays open, strom proposes
 * the person abandon it.
 */
export function familyResult(
  tree: Tree,
  x: Hypothesis,
  r: { outcome: HouseFamilyOutcome; certainty: HouseCertainty; text: string; sources?: HouseSource[]; task?: string },
): Hypothesis {
  const at = new Date().toISOString();
  const source = r.sources?.find((s) => s.source)?.source;
  const said = source && !r.text.includes(source) ? `${source} ${r.text}` : r.text;
  return update<Hypothesis>(
    tree,
    x.id,
    "hypothesis",
    (y) => {
      const task = y.house!.check?.task ?? r.task!;
      const variants = y.variants.map((v) =>
        r.outcome === "up" && v.label === "A"
          ? { ...v, support: [...v.support, said] }
          : r.outcome === "down" && v.label === "A"
            ? { ...v, against: [...v.against, said] }
            : r.outcome === "refuted" && v.label === "B"
              ? { ...v, support: [...v.support, said] }
              : v,
      );
      const sources = [...(y.house!.sources ?? []), ...(r.sources ?? [])];
      return {
        ...y,
        variants,
        house: { ...y.house!, certainty: r.certainty, ...(sources.length ? { sources } : {}), check: { task, outcome: r.outcome, at: at.slice(0, 10), text: r.text } },
        ...(r.outcome === "refuted" ? { proposal: { variant: "B", decision: r.text.slice(0, 1000), abandon: true as const, by: tree.actor, at } } : {}),
      };
    },
    { op: "hypothesis.house", summary: `${x.id} checked: ${r.outcome} (${r.certainty})${r.outcome === "refuted" ? ", proposed to abandon" : ""}` },
  );
}

/**
 * The person links an item of a house to a person of the tree (strom house family link, POST /houses/resident): its
 * person written; its open hypothesis decided as the person's — of the family (A) unless the relation is none (B).
 */
export function familyLink(tree: Tree, houseId: string, itemId: string, personId: string, opts: { relation?: HouseFamilyRelation | "none"; fromApp?: boolean } = {}): { house: House; hypothesis?: Hypothesis } {
  return tree.withTreeLock(() => {
    const h = tree.get<House>(houseId);
    if (!h || h.retracted) throw new UsageError(`no house ${houseId}`, { code: "house.unknown", hint: "strom house list" });
    const p = tree.get<Person>(personId);
    if (!p || p.type !== "person" || p.retracted) throw new UsageError(`no person ${personId} in the tree`, { code: "house.person.unknown", hint: "strom person find <name>" });
    const item = familyItem(tree, h, itemId);
    if (item.person && item.person !== personId) throw new UsageError(`${houseId} ${itemId} is already ${item.person}`, { code: "house.row.linked", hint: `strom house show ${houseId}` });
    const house =
      item.person === personId
        ? h
        : update<House>(
            tree,
            houseId,
            "house",
            (x) => {
              const list = (x[item.list] ?? []) as (HouseHolder | HouseResident)[];
              const i = list.findIndex((y) => y.id === itemId);
              const { unlinked, ...rest } = list[i]!;
              const persons = unlinked?.persons.filter((y) => y !== personId) ?? [];
              // the user's own: strom never changes it (spec 145 T36)
              list[i] = { ...rest, person: personId, link: { by: "user", at: now().slice(0, 10) }, ...(persons.length ? { unlinked: { ...unlinked!, persons } } : {}) } as HouseHolder | HouseResident;
              return x;
            },
            { op: "house.link", summary: `${houseId} ${itemId} is ${personId}: the user's word`, targets: [itemId] },
          );
    const open = itemHypothesis(tree, houseId, itemId);
    if (!open || open.state !== "open") return { house, ...(open ? { hypothesis: open } : {}) };
    const none = opts.relation === "none";
    const relation = opts.relation && opts.relation !== "none" ? opts.relation : open.house!.relation;
    const lang = tree.lang;
    const decision = phrase(lang, none ? "house.family.decided.b" : "house.family.decided.a", { name: open.house!.name, person: personLabel(tree, open.house!.to), linked: personLabel(tree, personId) });
    const at = now();
    const hypothesis = update<Hypothesis>(
      tree,
      open.id,
      "hypothesis",
      (y) => {
        const { proposal: _p, leftOpen: _l, decidedByAgent: _a, decidedVia: _v, ...rest } = y;
        return {
          ...rest,
          state: "decided" as const,
          chosen: none ? "B" : "A",
          decision: decision.slice(0, 1000),
          decidedBy: "user" as const,
          decidedAt: at,
          ...(opts.fromApp ? { decidedIn: "app" as const } : {}),
          house: { ...y.house!, relation, linked: personId },
        };
      },
      { op: "hypothesis.decide", summary: `${open.id} decided for ${none ? "B" : "A"}: ${itemId} of ${houseId} is ${personId}` },
    );
    return { house, hypothesis };
  });
}

/** What a check of a house's family still lacks before an agent closes it done: a result of each of its hypotheses. */
export function familyCheckLacks(tree: Tree, t: Task): string[] {
  return t.subject
    .map((id) => tree.get<Hypothesis>(id))
    .filter((x): x is Hypothesis => !!x && x.type === "hypothesis" && !!x.house && !x.retracted && x.state === "open" && x.house.check?.task === t.id && !x.house.check.outcome)
    .map((x) => `${x.id} (${x.house!.name}): what the records say — strom house family result ${x.id} --outcome up|down|refuted --certainty high|medium|guess --text "<what was read>" --source S… --locator "…"`);
}

/** A house hypothesis as the bridge's detail gives it beside its item (feature house.family). */
export function familyOut(tree: Tree, x: Hypothesis, archive = actsAsArchive(tree)): Record<string, unknown> {
  const hh = x.house!;
  const t = hh.check?.task ? tree.get<Task>(hh.check.task) : undefined;
  const status = hh.check?.outcome ? "done" : !t || archive || !LIVE.has(t.state) ? "none" : t.state === "doing" ? "running" : t.state === "waiting" ? "waiting" : "queued";
  return {
    hypothesis: x.id,
    to: hh.to,
    relation: hh.relation,
    basis: hh.basis,
    certainty: hh.certainty,
    text: familyText(tree, x),
    sources: hh.sources ?? [],
    status: x.state,
    ...(x.proposal?.abandon ? { proposal: "abandon" } : {}),
    check: {
      status,
      ...(hh.check?.task && !archive ? { task: hh.check.task } : {}),
      ...(hh.check?.at ? { at: hh.check.at } : {}),
      ...(hh.check?.outcome ? { outcome: hh.check.outcome } : {}),
    },
  };
}

/** The hypotheses of a house by their item (h…/r…): the latest of each. */
export function familyByItem(tree: Tree, house: string): Map<string, Hypothesis> {
  const out = new Map<string, Hypothesis>();
  for (const x of houseHypotheses(tree, house).sort((a, b) => a.created.localeCompare(b.created))) out.set(x.house!.item, x);
  return out;
}

/** The brief of a check of a house's family: its hypotheses, each item and the person of the tree, the family's time. */
export function familyBrief(tree: Tree, t: Task): string | undefined {
  const houseId = familyHouseOf(t);
  const h = houseId ? tree.get<House>(houseId) : undefined;
  if (!h) return undefined;
  let row: HouseRow | undefined;
  try {
    row = findHouse(tree, h.id, houseRows(tree));
  } catch {
    row = undefined;
  }
  const these = t.subject.map((id) => tree.get<Hypothesis>(id)).filter((x): x is Hypothesis => !!x && x.type === "hypothesis" && !!x.house && !x.retracted);
  const out = [`## The family of the house ${h.id}: ${houseLabel(tree, h)}`];
  if (row?.years) out.push(`  the family's time here: ${row.years.from}–${row.years.to} — search only in it (± ${HOUSE_SPAN} years)`);
  for (const x of these) {
    const hh = x.house!;
    const item = itemOf(tree, x);
    const p = tree.get<Person>(hh.to);
    const years = item?.from || item?.to ? ` ${item.from ?? ""}–${item.to ?? ""}` : "";
    const role = item ? (item.list === "holders" ? `holder (${(item as HouseHolder).how})` : `resident (${(item as HouseResident).role})`) : "item";
    const src = (hh.sources ?? []).map((s) => s.source ? `${s.source}${s.page ? ` ${s.page}` : ""}` : s.url).filter(Boolean).join("; ");
    out.push(
      `- ${x.id} [${x.state}${hh.check?.outcome ? `, checked: ${hh.check.outcome}` : ""}] ${hh.item} "${hh.name}", ${role}${years} — ${hh.relation} of ${p ? `${displayName(p)} (${p.id}${lifespan(p) ? `, ${lifespan(p)}` : ""})` : hh.to}? basis: ${hh.basis}, ${hh.certainty}${src ? `; sources: ${src}` : ""}`,
    );
    const facts = row ? (row.tree?.events ?? []).filter((e) => (e.owner.type === "person" ? e.owner.id === hh.to : (e.owner.partners ?? []).includes(hh.to))) : [];
    for (const f of facts.slice(0, 6)) out.push(`    ${hh.to}: ${f.event.kind} ${f.event.date ?? ""} ${f.event.place ?? ""}`.trimEnd());
  }
  out.push("  nothing new into the tree: no person, family or fact of them — only what each record says, by strom house family result");
  return out.join("\n");
}

/** A house the person asked strom to find the family of, and what came of it. */
export interface FamilyFindOut {
  hypotheses: { house: string; hypothesis: string; item: string }[];
  /** The holders and residents linked to a person of the tree they are for certain (spec 145 T36). */
  links: { house: string; item: string; person: string }[];
  tasks: { house: string; task: string; made: boolean }[];
  skipped: { house: string; reasonCode: string }[];
  /**
   * A preview's houses, as the other previews of several houses (the app reads them so): those that get something new
   * and no check of theirs alive (houses), those whose check lives already — the new hypotheses join it, no new task,
   * nothing more to pay (alive). A house skipped is in neither.
   */
  houses: string[];
  alive: string[];
  /** A preview: how many hypotheses, tasks and links it would write. */
  count?: { hypotheses: number; tasks: number; links: number };
  estimate: { minutes: number; usd?: number; measured: boolean };
}

/**
 * strom's find of the family in houses the person names (strom house family find, POST /houses/family find): those who
 * are a person of the tree for certain linked to it (core/housepeople.ts), then each researched house's finds written as hypotheses and — check true — a check of its family asked (one task a house). A
 * house not researched yet: skipped house.family.unresearched; nothing found and nothing to check: house.family.none.
 * preview: nothing written, what it would write counted, and what its checks would take.
 */
export function familyFind(tree: Tree, refs: string[], opts: { check: boolean; preview?: boolean; top?: boolean; perCheck: { minutes: number; usd?: number; measured: boolean } }): FamilyFindOut {
  const out: FamilyFindOut = { hypotheses: [], links: [], tasks: [], skipped: [], houses: [], alive: [], estimate: { minutes: 0, measured: opts.perCheck.measured } };
  const rows = houseRows(tree, { on: true });
  const asked = new Date().toISOString();
  let would = 0;
  let sure = 0;
  let checks = 0;
  const seen = new Set<string>();
  for (const ref of refs) {
    let row: HouseRow;
    try {
      row = findHouse(tree, ref, rows);
    } catch {
      out.skipped.push({ house: ref, reasonCode: "house.unknown" });
      continue;
    }
    const key = row.id ?? row.key;
    if (seen.has(key)) continue;
    seen.add(key);
    if (!row.id || !historyDoneOf(tree, row)) {
      out.skipped.push({ house: key, reasonCode: "house.family.unresearched" });
      continue;
    }
    const live = liveFamilyCheck(tree, row.id);
    if (opts.preview) {
      const links = new Set(sureLinks(tree, row).map((l) => l.item));
      const finds = findFamily(tree, row).filter((f) => !links.has(f.item.id)).length;
      const open = unchecked(tree, row.id).filter((x) => !links.has(x.house!.item)).length;
      if (!links.size && !finds && !(opts.check && (open || live))) {
        out.skipped.push({ house: key, reasonCode: "house.family.none" });
        continue;
      }
      (opts.check && live ? out.alive : out.houses).push(row.id);
      would += finds;
      sure += links.size;
      if (opts.check && !live && finds + open) checks++;
      continue;
    }
    const linked = tree.withTreeLock(() => linkSure(tree, row));
    for (const l of linked) out.links.push({ house: l.house, item: l.item, person: l.person });
    const made = tree.withTreeLock(() => writeFamilyFinds(tree, row));
    for (const x of made) out.hypotheses.push({ house: row.id, hypothesis: x.id, item: x.house!.item });
    const check = opts.check ? tree.withTreeLock(() => familyCheckTask(tree, row.id!, { asked, ...(opts.top ? { top: true } : {}) })) : { made: false };
    if (check.task) {
      out.tasks.push({ house: row.id, task: check.task.id, made: check.made });
      if (check.made) checks++;
    }
    if (!linked.length && !made.length && !check.task) out.skipped.push({ house: key, reasonCode: "house.family.none" });
  }
  if (opts.preview) out.count = { hypotheses: would, tasks: checks, links: sure };
  out.estimate = { minutes: checks * opts.perCheck.minutes, ...(opts.perCheck.usd !== undefined ? { usd: Math.round(checks * opts.perCheck.usd * 100) / 100 } : {}), measured: opts.perCheck.measured };
  return out;
}

/**
 * Why a hypothesis of a house cannot be checked now (the person's "check it", strom house family check, POST
 * /houses/family): decided or abandoned (house.family.done), of the last HOUSE_AGE years (house.family.recent). Else
 * undefined.
 */
export function familyCheckRefusal(tree: Tree, x: Hypothesis): { reasonCode: string; why: string } | undefined {
  if (x.state !== "open") return { reasonCode: "house.family.done", why: `${x.id} is ${x.state}: nothing to check` };
  const item = itemOf(tree, x);
  if (item && recentItem(item)) return { reasonCode: "house.family.recent", why: `${x.house!.item} of ${x.house!.house} reaches the last ${HOUSE_AGE} years: one of the living is never looked for` };
  return undefined;
}
