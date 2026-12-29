// What a variant of a hypothesis would connect (strom hypothesis link): the
// checks of a link and its writing, one way for the command and for strom
// itself. Hypotheses written before the command existed name their people only
// in the words of their variants ("the son of P0012 and P0013"); the Strom app
// shows what a variant would connect only from its links. Once per research
// strom fills them in where the words say it beyond doubt (settleHypothesisLinks:
// the first run of a newer strom, the bridge's start) — a wrong link is worse
// than none — and leaves the rest to the agent as tasks.

import path from "node:path";
import type { ChildLink, Family, Hypothesis, HypothesisPrevious, HypothesisVariant, HypothesisWrote, Person, Source, Task, VariantLink } from "./model.ts";
import { HYPOTHESIS_BAPTISM_ORIGIN } from "./model.ts";
import { UsageError } from "./errors.ts";
import { create, normId, update } from "./records.ts";
import { birthEvent, closesCircle, familiesAsChild, familiesAsPartner, isBirthFamily } from "./people.ts";
import { foldText } from "./text.ts";
import { phrase } from "./phrases.ts";
import { liveHolder } from "./lock.ts";
import { liveWorkers, runsAtWork } from "./workers.ts";
import { readJson } from "./json.ts";
import { writableUnasked } from "./integrity.ts";
import { now, TREE_FILE, typeOfId, VERSION, type Tree } from "./tree.ts";
import { addChild, addFamily } from "./actions.ts";
import { isSmall } from "./smalltree.ts";

/**
 * A variant whose link the tree records already: it gets none (nothing uncertain to show — strom hypothesis show marks
 * it, the Strom app shows it as the tree's own), and the hypothesis stays open until the records decide it.
 */
const RECORDED_HINT = "the tree records this already: the variant gets no link (strom hypothesis show marks it); the hypothesis stays open until the records decide it";

export const LINK_HOW = "--child P… --of F… | --child P… --parents P… [P…] | --same P… P… | --partners P… P… | --siblings P… P… [P…]";

/** A person a link may name: there, not retracted, not merged. */
export function linkPerson(tree: Tree, ref: string): string {
  const id = normId(ref, "person");
  if (typeOfId(id) !== "person") throw new UsageError(`"${ref}" is not a person ID: a link names people by ID (P0001)`, { hint: "strom person list" });
  const p = tree.get<Person>(id);
  if (!p) throw new UsageError(`no person ${id}`, { hint: "strom person list", code: "record.none", params: { kind: "person", id } });
  if (p.mergedInto) throw new UsageError(`${id} was merged into ${p.mergedInto}`, { hint: `use ${p.mergedInto}`, code: "record.merged", params: { id, into: p.mergedInto } });
  if (p.retracted) throw new UsageError(`${id} is retracted`, { hint: `strom person show ${id}` });
  return id;
}

function distinct(ids: string[], what: string): string[] {
  const set = [...new Set(ids)];
  if (set.length !== ids.length) throw new UsageError(`${what}: the same person twice (${ids.join(" ")})`);
  return set;
}

/** The family whose partners are exactly these people. */
export function familyOf(tree: Tree, partners: string[]): Family | undefined {
  return tree.list<Family>("family").find((f) => !f.retracted && f.partners.length === partners.length && partners.every((p) => f.partners.includes(p)));
}

/** "child P… of F…" or "child P… of P… [P…]", checked against the tree. */
export function childLink(tree: Tree, childRef: string, of: string | undefined, parents: string[]): VariantLink {
  const child = linkPerson(tree, childRef);
  if (of !== undefined && parents.length) throw new UsageError("a family (--of) or parents (--parents), not both", { hint: LINK_HOW });
  if (of !== undefined) {
    const famId = normId(of, "family");
    if (typeOfId(famId) !== "family") throw new UsageError(`"${of}" is not a family ID (F0001)`, { hint: "strom family list" });
    const f = tree.get<Family>(famId);
    if (!f) throw new UsageError(`no family ${famId}`, { hint: "strom family list", code: "record.none", params: { kind: "family", id: famId } });
    if (f.mergedInto) throw new UsageError(`${famId} was merged into ${f.mergedInto}`, { hint: `use ${f.mergedInto}`, code: "record.merged", params: { id: famId, into: f.mergedInto } });
    if (f.retracted) throw new UsageError(`${famId} is retracted`);
    if (f.children.some((c) => c.person === child)) throw new UsageError(`${child} is a child of ${famId} already: nothing uncertain to show`, { hint: RECORDED_HINT });
    if (f.partners.includes(child)) throw new UsageError(`${child} is a partner of ${famId}`);
    return { kind: "child", person: child, family: famId };
  }
  if (!parents.length) throw new UsageError("whose child: --of F… (a family of the tree) or --parents P… [P…]", { hint: LINK_HOW });
  if (parents.length > 2) throw new UsageError("one or two parents", { hint: LINK_HOW });
  const ps = distinct(parents.map((p) => linkPerson(tree, p)), "--parents");
  if (ps.includes(child)) throw new UsageError(`${child} cannot be their own parent`);
  const fam = familyOf(tree, ps);
  if (fam?.children.some((c) => c.person === child)) throw new UsageError(`${child} is a child of ${fam.id} already: nothing uncertain to show`, { hint: RECORDED_HINT });
  if (fam) throw new UsageError(`${ps.join(" and ")} are a family of the tree: ${fam.id}`, { hint: `strom hypothesis link H… <variant> --child ${child} --of ${fam.id}` });
  return { kind: "child", person: child, parents: ps };
}

/** "same", "partners" or "siblings" of these people, checked against the tree. */
export function personsLink(tree: Tree, kind: "same" | "partners" | "siblings", refs: string[]): VariantLink {
  const persons = distinct(refs.map((p) => linkPerson(tree, p)), `--${kind}`);
  if (kind === "siblings" ? persons.length < 2 : persons.length !== 2)
    throw new UsageError(kind === "siblings" ? "--siblings takes two or more people" : `--${kind} takes two people`, { hint: `--${kind} P… P…${kind === "siblings" ? " [P…]" : ""}` });
  const together = kind === "partners" ? familyOf(tree, persons) : undefined;
  if (together) throw new UsageError(`${persons.join(" and ")} are partners of ${together.id} already: nothing uncertain to show`, { hint: RECORDED_HINT });
  return { kind, persons };
}

/** One link as a key: the same link given again is the same, whatever the order of its people. */
export function linkKey(l: VariantLink): string {
  return l.kind === "child" ? `child ${l.person} ${l.family ?? [...(l.parents ?? [])].sort().join("+")}` : `${l.kind} ${[...l.persons].sort().join("+")}`;
}

/** One link in a few words: "child P0006 of F0001", "same P0005 = P0003". */
export function linkText(l: VariantLink): string {
  if (l.kind === "child") return `child ${l.person} of ${l.family ?? (l.parents ?? []).join(" + ")}`;
  return `${l.kind} ${l.persons.join(l.kind === "same" ? " = " : l.kind === "partners" ? " + " : ", ")}`;
}

/** The options of strom hypothesis link that say this link: "--child P0006 --of F0001". */
export function linkOptions(l: VariantLink): string {
  if (l.kind === "child") return `--child ${l.person} ${l.family ? `--of ${l.family}` : `--parents ${(l.parents ?? []).join(" ")}`}`;
  return `--${l.kind} ${l.persons.join(" ")}`;
}

export function linkIds(l: VariantLink): string[] {
  return l.kind === "child" ? [l.person, ...(l.family ? [l.family] : []), ...(l.parents ?? [])] : l.persons;
}

/**
 * What a new link would say that the variant did not (its letter is one claim's: the Strom app remembers "H0022,
 * variant B"): links again after all were taken off, naming anyone they did not; a child it named, given other
 * parents. Adding to what it says is fine.
 */
function otherPeople(v: HypothesisVariant, l: VariantLink): string[] {
  const before = new Set(v.linked ?? []);
  if (!before.size) return [];
  const ids = linkIds(l);
  if (!v.links?.length) return ids.filter((x) => !before.has(x));
  if (l.kind === "child" && before.has(l.person)) return ids.filter((x) => x !== l.person && !before.has(x));
  return [];
}

/**
 * A variant's link written (or taken off: `remove`, with no link every one of the variant) — the one way strom
 * hypothesis link and strom itself write it. Under the tree's lock; the caller commits.
 */
export function writeVariantLink(tree: Tree, id: string, label: string, link: VariantLink | undefined, opts: { remove?: boolean; reason?: string } = {}): Hypothesis {
  const said = link ? linkText(link) : "every link";
  return update<Hypothesis>(
    tree,
    id,
    "hypothesis",
    (h) => {
      if (h.state !== "open") throw new UsageError(`${id} is ${h.state}: what a variant would connect is for an open hypothesis`, { hint: `strom hypothesis show ${id}` });
      const v = h.variants.find((x) => foldText(x.label) === foldText(label));
      if (!v) throw new UsageError(`no variant ${label} in ${id}`, { hint: h.variants.map((x) => x.label).join(", ") });
      const had = v.links ?? [];
      const at = link ? had.findIndex((l) => linkKey(l) === linkKey(link)) : -1;
      if (opts.remove) {
        if (!had.length) throw new UsageError(`${id} ${v.label} has no links`, { hint: `strom hypothesis show ${id}` });
        if (link && at < 0) throw new UsageError(`${id} ${v.label} has no link ${linkText(link)}`, { hint: had.map(linkText).join(" · ") });
        const rest = link ? had.filter((_, i) => i !== at) : [];
        if (rest.length) v.links = rest;
        else delete v.links;
      } else {
        if (!link) throw new UsageError("say what the variant would connect", { hint: LINK_HOW });
        if (at >= 0) throw new UsageError(`${id} ${v.label} has that link already: ${linkText(link)}`, { hint: `strom hypothesis show ${id}` });
        const other = otherPeople(v, link);
        if (other.length)
          throw new UsageError(`${id} ${v.label} said other people before (${(v.linked ?? []).join(" ")}): a variant's letter stays one claim's — ${other.join(" ")} is a new variant`, {
            hint: `strom hypothesis variant ${id} "<the claim>", then strom hypothesis link ${id} <its letter> …`,
          });
        v.links = [...had, link];
        v.linked = [...new Set([...(v.linked ?? []), ...linkIds(link)])];
      }
      return h;
    },
    {
      op: "hypothesis.link",
      summary: `${id} ${label}: ${opts.remove ? `${said} taken off` : said}`,
      targets: link ? linkIds(link) : [],
      ...(opts.reason ? { reason: opts.reason } : {}),
    },
  );
}

// ── reading a claim ─────────────────────────────────────────────────────────
// Only what says the subject's parents beyond doubt: "the son of P0012 and P0013", "syn Josefa P0012 a Marie P0013",
// "Tochter von P0012 und P0013", "parents: P0012 and P0013". Words compared folded (no accents, no capitals, any
// script), never with \b or [a-z]. Anything that may say another thing — a spouse, a witness, a godparent, a sibling,
// the same person, "or", a question, a negation, more people, another family — and nothing is read.

/** Words that make the subject a child of the two named after them (one of them, once in the claim). */
const CHILD_WORDS = new Set([
  // Czech, Slovak
  "syn", "synem", "synom", "dcera", "dcerou", "dite", "ditetem", "dieta", "dietatom", "potomek", "potomkem",
  // English
  "son", "daughter", "child",
  // German ("Kind" only before von/des/der: "a kind of" is no child)
  "sohn", "tochter", "kind",
]);
/** Words that name the two after them as the parents. Never "parents of …" / "Eltern von …" (their parents). */
const PARENT_WORDS = new Set(["rodice", "rodicia", "parents", "eltern"]);
/** Between a parent word and the first of them: what may stand there. */
const PARENTS_BETWEEN = new Set([":", "-", "–", "—", "(", ",", "jsou", "byli", "byla", "su", "boli", "sind", "waren", "are", "were", "his", "her", "jeho", "jeji", "sein", "seine", "ihre", "ihr"]);
/** "and" of the two parents. */
const AND = new Set(["a", "and", "und", "&", "+", ","]);
/** Whole words that make a claim doubtful anywhere in it. */
const DOUBT_WORDS = new Set([
  // or
  "or", "nebo", "ci", "oder", "alebo", "albo", "lub", "either", "entweder", "bzw", "beziehungsweise", "respektive", "resp", "pripadne", "versus", "vs",
  // not
  "not", "nor", "neither", "nicht", "weder", "ne", "neni", "nebyl", "nebyla", "nebylo", "nejsou", "nebyli", "nikoli", "nikoliv", "ani", "nie", "nebol", "nebola",
  // the same person
  "same", "derselbe", "dieselbe", "dasselbe", "tentyz", "tataz", "tytez", "totez", "tyz", "taz", "titez",
  // a wife, a husband
  "zena", "zeny", "zene", "zenou", "chot", "choti", "mann", "mannes", "manne", "frau", "wife", "husband",
  // a father or mother named alone ("son of P1, whose mother P2")
  "otec", "otce", "otci", "otcem", "matka", "matky", "matce", "matku", "matkou", "vater", "mutter", "father", "mother",
  // a godparent (Pate)
  "pate", "paten", "patin",
  // in-law
  "law", "zet", "snacha",
  "teta", "deda", "ded", "otcim", "macecha", "step", "kin",
]);
/** Beginnings of words that make a claim doubtful anywhere in it. */
const DOUBT_STEMS = [
  // a spouse, a marriage
  "manzel", "nemanzel", "spous", "wife", "husband", "widow", "vdov", "witw", "ehe", "gatt", "frau", "married", "marriage", "zenat", "vdan", "heirat", "verheirat", "snoub", "brautig",
  // a witness, a godparent
  "witness", "svedk", "svedek", "svedok", "zeug", "trauzeug", "godf", "godm", "godp", "godch", "sponsor", "kmotr", "krstn", "taufpat",
  // a sibling, a relative
  "brat", "sestr", "sourozen", "surodenc", "bruder", "brud", "schwest", "geschwist", "sibling", "brother", "sister", "cousin", "vetter", "neffe", "nicht", "nephew", "niece", "synovec", "neter", "uncle", "aunt", "onkel", "tante", "stryc", "grand", "vnuk", "vnuc", "enkel", "gross", "praded", "prababi", "babick", "dedeck", "relativ", "related", "verwandt", "pribuz", "kinship",
  // not a child of both: step, adopted, foster, in-law
  "stepso", "stepda", "stepch", "stepfa", "stepmo", "steppa", "stief", "nevlastn", "adopt", "foster", "pflege", "pestoun", "tchan", "tchyn", "schwieger",
  // the same person
  "identi", "totozn", "stejn",
];
/** Words that make a parent uncertain between the parent word and the second of them. */
const HEDGES = ["maybe", "perhaps", "possibl", "probabl", "likely", "asi", "snad", "mozna", "pravdepodob", "vielleicht", "eventuell", "wohl", "moglicherweise", "wahrscheinlich", "unlikely", "unwahrschein", "unknown", "neznam", "unbekannt", "nezn"];

const doubtful = (w: string) => DOUBT_WORDS.has(w) || DOUBT_STEMS.some((s) => w.startsWith(s));
/**
 * A question about another relation than the subject's parents ("Was P0012 the brother of …?", "the same man as …?"):
 * its "yes, the son of P1 and P2" may be somebody else's. Its "or", "?" and "father" are a question's own.
 */
const otherRelation = (w: string) => DOUBT_STEMS.some((s) => w.startsWith(s)) || ["same", "derselbe", "dieselbe", "tentyz", "tataz", "tyz", "taz", "zena", "zeny", "zenou", "chot", "wife", "husband", "pate", "patin", "step", "kin"].includes(w);
const hedged = (w: string) => HEDGES.some((s) => w.startsWith(s));

const ID_TOKEN = /^\p{L}\d{4,}$/u;
/** IDs that may stand anywhere (a citation: a source, a book, an image, an archive, a place, an input, a search, a lesson). */
const CITED = new Set(["S", "B", "M", "R", "L", "I", "Q", "K", "T", "N", "G"]);

/** The words of a text folded (no accents, no capitals), with its marks one by one. */
function tokens(text: string): string[] {
  return foldText(text.normalize("NFC")).match(/[\p{L}\p{M}\p{N}]+|[^\s\p{L}\p{M}\p{N}]/gu) ?? [];
}

function yearOf(date: string | undefined): number | undefined {
  const m = date ? /(?<!\p{N})(\d{4})(?!\p{N})/u.exec(date) : null;
  return m ? Number(m[1]) : undefined;
}

/** The people below a person (children, their children …): never a parent of theirs. */
function descendants(tree: Tree, id: string): Set<string> {
  const out = new Set<string>();
  const queue = [id];
  while (queue.length) {
    const p = queue.shift()!;
    for (const f of familiesAsPartner(tree, p))
      for (const c of f.children)
        if (!out.has(c.person) && c.person !== id) {
          out.add(c.person);
          queue.push(c.person);
        }
  }
  return out;
}

/** A person a link may name: there, neither retracted nor merged. */
function usable(tree: Tree, id: string): Person | undefined {
  const p = tree.get<Person>(id);
  return p && p.type === "person" && !p.retracted && !p.mergedInto ? p : undefined;
}

/**
 * The link the claim of a variant says beyond doubt: the subject of the hypothesis (its one subject, a person with no
 * birth family) the child of the two people it names as the parents — of their one family, or of the two when they
 * have none. Undefined: the words leave any doubt, or the tree does.
 */
export function claimLink(tree: Tree, h: Hypothesis, v: HypothesisVariant): VariantLink | undefined {
  if (h.subject.length !== 1) return undefined;
  const child = h.subject[0]!;
  const subject = typeOfId(child) === "person" ? usable(tree, child) : undefined;
  if (!subject || familiesAsChild(tree, child).length) return undefined;
  const words = tokens(v.claim);
  if (words.includes("?")) return undefined;
  if (tokens(h.question).some(otherRelation)) return undefined;
  // the IDs it names: two people besides the subject, each once; a family only theirs; no other hypothesis or conflict
  const ids = words.map((w, i) => ({ w, i })).filter(({ w }) => ID_TOKEN.test(w));
  const people: { id: string; at: number }[] = [];
  const families: string[] = [];
  for (const { w, i } of ids) {
    const id = w.toUpperCase();
    const prefix = id[0]!;
    // a mark right after an ID: "P0013's", a possessive — whose, then?
    if (["'", "’"].includes(words[i + 1] ?? "")) return undefined;
    if (prefix === "P") {
      if (id !== child) people.push({ id, at: i });
    } else if (prefix === "F") families.push(id);
    else if (!CITED.has(prefix)) return undefined;
  }
  if (people.length !== 2 || people[0]!.id === people[1]!.id) return undefined;
  const [first, second] = people as [{ id: string; at: number }, { id: string; at: number }];
  if (words.some(doubtful)) return undefined;
  // the one word that says parents, shortly before the first of them
  const said = words.map((w, i) => ({ w, i })).filter(({ w }) => CHILD_WORDS.has(w) || PARENT_WORDS.has(w));
  if (said.length !== 1 || said[0]!.i >= first.at) return undefined;
  const { w: word, i: k } = said[0]!;
  const before = words.slice(k + 1, first.at);
  if (PARENT_WORDS.has(word)) {
    // "parents: P1 and P2", "rodiče P0123 jsou P1 a P2" — never "parents of" anyone
    if (!before.every((w) => PARENTS_BETWEEN.has(w) || w === child.toLowerCase())) return undefined;
  } else {
    if (word === "kind" && !["von", "des", "der"].includes(words[k + 1] ?? "")) return undefined;
    // names, "of", an article between — no ID of anyone (the subject named there: whose son, then?)
    if (before.length > 6 || before.some((w) => ID_TOKEN.test(w) && !CITED.has(w[0]!.toUpperCase()))) return undefined;
    if (before.some((w) => [";", "/", "|", "=", ":"].includes(w))) return undefined;
  }
  // between the two: "and" — with names, parentheses, a citation; nothing else
  const between = words.slice(first.at + 1, second.at);
  if (between.length > 8 || !between.some((w) => AND.has(w))) return undefined;
  if (between.some((w) => [";", "/", "|", "=", ":"].includes(w) || (ID_TOKEN.test(w) && !CITED.has(w[0]!.toUpperCase())))) return undefined;
  if (words.slice(k, second.at + 1).some(hedged)) return undefined;
  // the people: there, not the subject's own descendants, not of one sex, older than the child
  const ps = [usable(tree, first.id), usable(tree, second.id)];
  if (!ps[0] || !ps[1]) return undefined;
  if (ps[0].sex !== "U" && ps[0].sex === ps[1].sex) return undefined;
  const below = descendants(tree, child);
  if (below.has(first.id) || below.has(second.id)) return undefined;
  const born = yearOf(birthEvent(subject)?.date);
  for (const p of ps as Person[]) {
    const y = yearOf(birthEvent(p)?.date);
    if (born !== undefined && y !== undefined && y > born - 12) return undefined;
  }
  // their family: one, or none — more, and which?
  const theirs = familiesAsPartner(tree, first.id).filter((f) => !f.mergedInto && f.partners.includes(second.id));
  if (theirs.length > 1) return undefined;
  const fam = theirs[0];
  if (families.some((f) => f !== fam?.id)) return undefined;
  try {
    return fam ? childLink(tree, child, fam.id, []) : childLink(tree, child, undefined, [first.id, second.id]);
  } catch (e) {
    if (e instanceof UsageError) return undefined;
    throw e;
  }
}

// ── what the tree records already ─────────────────────────────────────────
// A variant may say what the tree holds now ("the parents as the tree has them: P0012 and P0013, F0005"): its link
// would show nothing uncertain, and strom hypothesis link refuses it. Such a variant is no link to make — it is said
// as the tree's own (strom hypothesis show, the brief, the Strom app's _INTREE) and the hypothesis stays open until the
// records decide it. Read from the words only where they name that family (or both its partners) and nothing else.

/** Whole words after which a claim is no plain statement of the tree's link: or, not, another, unknown. */
const NOT_THE_TREE = new Set([
  "or", "nebo", "ci", "oder", "alebo", "albo", "lub", "either", "entweder", "bzw", "beziehungsweise", "respektive", "resp", "pripadne", "versus", "vs",
  "not", "nor", "neither", "nicht", "kein", "keine", "keiner", "keinem", "keinen", "weder", "ne", "neni", "nebyl", "nebyla", "nebylo", "nejsou", "nebyli", "nikoli", "nikoliv", "ani", "nie", "nebol", "nebola",
  "other", "another", "instead", "andere", "anderer", "anderen", "anderem", "anderes", "statt", "anstatt", "jiny", "jina", "jine", "jineho", "jinem", "jinou", "jinych", "jinym", "misto", "cizi", "fremd", "fremde", "fremder", "fremden",
]);
/** Beginnings of words that say another link than the tree's: step, adopted, foster, unknown, unidentified. */
const NOT_THE_TREE_STEMS = ["stepso", "stepda", "stepch", "stepfa", "stepmo", "steppa", "stief", "nevlastn", "adopt", "foster", "pflege", "pestoun", "neznam", "nezjist", "unknown", "unbekannt", "unident"];

const usableFamily = (f: Family | undefined): f is Family => !!f && f.type === "family" && !f.retracted && !f.mergedInto;

/**
 * Whether the tree records this link now: the child in that family (or of those parents), the couple, the siblings.
 * Parents named with no family (only the father, say): the child is of them in any family it is a birth child of that
 * has them all — the other parent, known besides, takes nothing from it.
 */
export function linkInTree(tree: Tree, l: VariantLink): Family | undefined {
  if (l.kind === "child") {
    const f = linkFamily(tree, l);
    if (usableFamily(f) && f.children.some((c) => c.person === l.person)) return f;
    if (l.family || !l.parents?.length) return undefined;
    return familiesAsChild(tree, l.person).find((x) => usableFamily(x) && isBirthFamily(x, l.person) && l.parents!.every((p) => x.partners.includes(p)));
  }
  if (l.kind === "partners") {
    const f = familyOf(tree, [...new Set(l.persons)]);
    return usableFamily(f) ? f : undefined;
  }
  if (l.kind === "siblings") {
    const [first, ...rest] = [...new Set(l.persons)];
    if (!first || !rest.length) return undefined;
    return familiesAsChild(tree, first).find((f) => usableFamily(f) && rest.every((p) => f.children.some((c) => c.person === p)));
  }
  // two records of one person are never both in the tree as one
  return undefined;
}

/**
 * The tree's own link a claim says, read from its words: the subjects already children of the family it names — by its
 * ID, or both its partners with a word that says parents ("son of P0012 and P0013") — naming nobody else, with no
 * word of doubt, of another relation (a wife, a brother, the same person) or of another link. Of a question about
 * another relation (a brother, the same person) none: whose child, then? Children of two families: which, then?
 */
function claimInTree(tree: Tree, h: Hypothesis, v: HypothesisVariant): VariantLink[] {
  const words = tokens(v.claim);
  if (words.includes("?")) return [];
  if (words.some((w) => doubtful(w) || NOT_THE_TREE.has(w) || NOT_THE_TREE_STEMS.some((s) => w.startsWith(s)))) return [];
  // "stejnojmenný" (a namesake) asks whose child; "stejný" (the same person) another relation
  if (tokens(h.question).some((w) => otherRelation(w) && !w.startsWith("stejnojmen"))) return [];
  const persons = new Set<string>();
  const families = new Set<string>();
  for (const [i, w] of words.entries()) {
    if (!ID_TOKEN.test(w)) continue;
    // a mark right after an ID: "P0013's", a possessive — whose, then?
    if (["'", "’"].includes(words[i + 1] ?? "")) return [];
    const id = w.toUpperCase();
    if (id[0] === "P") persons.add(id);
    else if (id[0] === "F") families.add(id);
    else if (!CITED.has(id[0]!)) return [];
  }
  if (families.size > 1 || (!families.size && persons.size !== 2)) return [];
  const parentWord = words.some((w) => CHILD_WORDS.has(w) || PARENT_WORDS.has(w));
  const found: { child: string; family: string }[] = [];
  for (const child of h.subject.filter((s) => typeOfId(s) === "person" && usable(tree, s)))
    for (const f of familiesAsChild(tree, child).filter(usableFamily)) {
      const named = families.size ? families.has(f.id) : parentWord && f.partners.length === 2 && f.partners.every((p) => persons.has(p));
      if (named && [...persons].every((p) => p === child || f.partners.includes(p))) found.push({ child, family: f.id });
    }
  if (new Set(found.map((x) => x.family)).size !== 1) return [];
  return found.map((x) => ({ kind: "child", person: x.child, family: x.family }));
}

/**
 * The links of a variant the tree records already: those it was given that the tree has since, or — a variant nobody
 * gave any — the one its words say of the tree as it is. None to make: the hypothesis stays open until the records
 * decide it (never decided by strom).
 */
export function recordedLinks(tree: Tree, h: Hypothesis, v: HypothesisVariant): VariantLink[] {
  if (h.state !== "open") return [];
  if (v.links?.length) return v.links.filter((l) => linkInTree(tree, l));
  // links taken off: somebody said what it connects — never read again from its words
  if (v.linked?.length) return [];
  return claimInTree(tree, h, v);
}

/** What strom says of a variant the tree records already: "the tree records this already: child P0006 of F0001". */
export function recordedText(links: VariantLink[]): string {
  return `the tree records this already: ${links.map(linkText).join(" · ")} — no link to make; open until the records decide it`;
}

// ── once per research ──────────────────────────────────────────────────────

/** The marker in strom.json: the variants' links filled in once (an optional field: an older strom keeps it). */
export const HYPOTHESIS_LINKS_SETTLED = "hypothesis-links";
/** Where a task to fill in what the variants would connect comes from. */
export const HYPOTHESIS_LINKS_ORIGIN = "hypothesis:links";
/** Hypotheses in one task: the work is short — reading the variants and a command each. */
export const HYPOTHESIS_LINKS_BATCH = 10;
/**
 * The priority of such a task: the highest the queue knows. Until its links are said the Strom app shows each variant
 * as "not linked yet", and the work is short — it comes first (core/queue.ts linksFirst), not after the research.
 */
export const HYPOTHESIS_LINKS_PRIORITY = 5;
/** Sessions on such a task after which it no longer comes first by itself: nothing is taken forever. */
export const HYPOTHESIS_LINKS_TRIES = 2;
/**
 * The marker in strom.json: the open tasks an older strom made (priority 2, behind the research) raised to the front
 * once (an optional field: an older strom keeps it). A priority the person set after that stays theirs.
 */
export const HYPOTHESIS_LINKS_FIRST = "hypothesis-links-first";

/**
 * A task to say what the variants of hypotheses would connect that comes first in the queue: the priority strom gives
 * it (a person who lowered it put it back among the rest), tried fewer than HYPOTHESIS_LINKS_TRIES times.
 */
export function linksFirst(t: Pick<Task, "origin" | "priority">, tried: number): boolean {
  return t.origin === HYPOTHESIS_LINKS_ORIGIN && t.priority >= HYPOTHESIS_LINKS_PRIORITY && tried < HYPOTHESIS_LINKS_TRIES;
}

const PERSON_ID = /(?<![\p{L}\p{M}\p{N}])P\d{4,}(?![\p{L}\p{M}\p{N}])/gu;

/** A variant nobody said anything of yet: no links, none ever (taken off: somebody decided). */
const untouched = (v: HypothesisVariant) => !v.links?.length && !v.linked?.length;

/** Whether a variant's words name people of the tree a link could join: someone besides the subject, or two. */
function namesPeople(tree: Tree, h: Hypothesis, v: HypothesisVariant): boolean {
  const named = [...new Set(v.claim.normalize("NFC").match(PERSON_ID) ?? [])].filter((id) => {
    const p = tree.get<Person>(id);
    return p?.type === "person" && !p.retracted;
  });
  if (!named.length) return false;
  const subject = h.subject.filter((s) => typeOfId(s) === "person");
  return new Set([...named, ...subject]).size >= 2;
}

/**
 * A variant to say links of: nobody did yet, its words name people of the tree a link could join, and what they say is
 * not what the tree records already (that one has no link to make).
 */
export function toLink(tree: Tree, h: Hypothesis, v: HypothesisVariant): boolean {
  return untouched(v) && namesPeople(tree, h, v) && !recordedLinks(tree, h, v).length;
}

/** The open hypotheses nobody has said any links of yet (written before strom hypothesis link). */
function olderHypotheses(tree: Tree): Hypothesis[] {
  return tree.list<Hypothesis>("hypothesis").filter((h) => h.state === "open" && !h.retracted && !h.mergedInto && h.variants.every(untouched));
}

export interface SettledLinks {
  linked: { hypothesis: string; variant: string; link: VariantLink; claim: string }[];
  tasks: { id: string; hypotheses: string[] }[];
}

const shortText = (t: string, n: number) => ([...t].length > n ? `${[...t].slice(0, n - 1).join("")}…` : t);

/**
 * Once per research: the links of the variants of older open hypotheses filled in where their claims say them beyond
 * doubt (each written as strom hypothesis link writes it, with the reason), the rest a task for the agent (one for up
 * to HYPOTHESIS_LINKS_BATCH hypotheses, never twice for one), the marker in strom.json — in one commit. Nothing to do:
 * nothing written (looked at again next time, cheaply). Skipped while somebody is at work on the tree or holds its
 * lock, and while strom may not write it unasked — another computer's seal waiting for the person's adoption, data
 * changed outside strom (next time); never in a dry run. A failure on the way leaves nothing written.
 */
export function settleHypothesisLinks(tree: Tree): SettledLinks | undefined {
  if (tree.dryRun || isSmall(tree)) return undefined;
  if (tree.config.settled?.includes(HYPOTHESIS_LINKS_SETTLED)) return undefined;
  if (!olderHypotheses(tree).some((h) => h.variants.some((v) => toLink(tree, h, v)))) return undefined;
  if (!quiet(tree)) return undefined;
  let out: SettledLinks | undefined;
  tree.atomically(() => {
    // read afresh under the lock: another strom may have written it meanwhile
    if (!freshConfig(tree)) return;
    if (tree.config.settled?.includes(HYPOTHESIS_LINKS_SETTLED)) return;
    if (!writableUnasked(tree)) return;
    const result: SettledLinks = { linked: [], tasks: [] };
    const older = olderHypotheses(tree);
    for (const h of older) {
      const found = h.variants.filter(untouched).map((v) => ({ v, link: claimLink(tree, h, v) }));
      // two variants saying the same link: what tells them apart is not a link — neither
      const keys = found.filter((f) => f.link).map((f) => linkKey(f.link!));
      for (const { v, link } of found) {
        if (!link || keys.filter((k) => k === linkKey(link)).length > 1) continue;
        const reason = `read from the claim of ${h.id} ${v.label} by strom ${VERSION} ("${shortText(v.claim, 80)}"); not what it would connect: strom hypothesis link ${h.id} ${v.label} --remove`;
        try {
          writeVariantLink(tree, h.id, v.label, link, { reason });
          result.linked.push({ hypothesis: h.id, variant: v.label, link, claim: v.claim });
        } catch (e) {
          if (!(e instanceof UsageError)) throw e;
        }
      }
    }
    // the rest: a variant whose words name people, still without links — for the agent; one that says what the tree
    // records already is no link to make (strom hypothesis link refuses it)
    const tasks = tree.list<Task>("task").filter((t) => t.origin === HYPOTHESIS_LINKS_ORIGIN);
    const rest = older
      .map((h) => tree.get<Hypothesis>(h.id)!)
      .filter((h) => h.variants.some((v) => toLink(tree, h, v)))
      .filter((h) => !tasks.some((t) => t.subject.includes(h.id)))
      .map((h) => h.id);
    for (let i = 0; i < rest.length; i += HYPOTHESIS_LINKS_BATCH) {
      const batch = rest.slice(i, i + HYPOTHESIS_LINKS_BATCH);
      const list = batch.join(", ");
      const t = create<Task>(
        tree,
        "task",
        {
          level: "enrich",
          priority: HYPOTHESIS_LINKS_PRIORITY,
          what: phrase(tree.lang, "hypothesis.links.what", { list }),
          where: batch,
          why: phrase(tree.lang, "hypothesis.links.why"),
          doneWhen: phrase(tree.lang, "hypothesis.links.done", { first: batch[0]! }),
          subject: batch,
          state: "open",
          origin: HYPOTHESIS_LINKS_ORIGIN,
        } as never,
        (id) => `+${id} task "say what the variants of ${list} would connect"`,
      );
      result.tasks.push({ id: t.id, hypotheses: batch });
    }
    if (!result.linked.length && !result.tasks.length) return;
    tree.updateConfig(
      (c) => {
        // its tasks come first already: nothing an older strom made to raise later
        c.settled = [...new Set([...(c.settled ?? []), HYPOTHESIS_LINKS_SETTLED, HYPOTHESIS_LINKS_FIRST])];
      },
      { op: "tree.settle", summary: "the links of the hypotheses' variants filled in once" },
    );
    const linked = result.linked.map((l) => `${l.hypothesis} ${l.variant}: ${linkText(l.link)}`).join(", ");
    const left = result.tasks.map((t) => `${t.id} (${t.hypotheses.join(", ")})`).join(", ");
    tree.commit(
      result.linked.length
        ? `Links of hypothesis variants filled in from their claims (${linked})${left ? `; the rest for the agent: ${left}` : ""}`
        : `Links of hypothesis variants left to the agent: ${left}`,
    );
    out = result;
  });
  return out;
}

/** Nobody at work on the tree (an agent present, a run) or holding its lock, and its seal this computer's own. */
export function quiet(tree: Tree): boolean {
  // somebody at work on it or holding its lock: next time
  if (liveWorkers(tree.root).length || runsAtWork(tree.root).length || liveHolder(path.join(tree.root, ".strom", "tree.lock"))) return false;
  // another computer's seal (a copy, a research brought here): the person adopts it first — nothing written till then
  return !!tree.key;
}

/** Open tasks to say the variants' links an older strom made behind the research (priority 2); one a person lowered to 1 stays. */
function behind(tree: Tree): Task[] {
  return tree
    .list<Task>("task")
    .filter((t) => t.origin === HYPOTHESIS_LINKS_ORIGIN && (t.state === "open" || t.state === "doing") && t.priority >= 2 && t.priority < HYPOTHESIS_LINKS_PRIORITY);
}

/**
 * Once per research: the open tasks to say what the variants would connect that an older strom made with priority 2 —
 * behind hundreds of others, while the Strom app shows the variants "not linked yet" — raised to HYPOTHESIS_LINKS_PRIORITY,
 * each logged with the reason, the marker in strom.json, in one commit. Done and put-aside ones (an archive's) stay as
 * they are; none to raise: nothing written (looked at again next time — an archive's come back open when research is
 * switched on). Skipped as settleHypothesisLinks is: somebody at work, another computer's seal, data changed outside
 * strom, a dry run. The raised task IDs, else undefined.
 */
export function raiseHypothesisLinkTasks(tree: Tree): string[] | undefined {
  if (tree.dryRun || isSmall(tree)) return undefined;
  if (tree.config.settled?.includes(HYPOTHESIS_LINKS_FIRST)) return undefined;
  if (!behind(tree).length) return undefined;
  if (!quiet(tree)) return undefined;
  let out: string[] | undefined;
  tree.atomically(() => {
    if (!freshConfig(tree)) return;
    if (tree.config.settled?.includes(HYPOTHESIS_LINKS_FIRST)) return;
    if (!writableUnasked(tree)) return;
    const raised: string[] = [];
    for (const t of behind(tree)) {
      update<Task>(tree, t.id, "task", (x) => ({ ...x, priority: HYPOTHESIS_LINKS_PRIORITY }), {
        op: "task.edit",
        summary: `${t.id} priority ${t.priority} → ${HYPOTHESIS_LINKS_PRIORITY}`,
        reason: `strom ${VERSION}: the links of hypothesis variants come first — short work the Strom app waits for`,
      });
      raised.push(t.id);
    }
    if (!raised.length) return;
    tree.updateConfig(
      (c) => {
        c.settled = [...new Set([...(c.settled ?? []), HYPOTHESIS_LINKS_FIRST])];
      },
      { op: "tree.settle", summary: "the tasks to say the hypotheses' links raised to the front once" },
    );
    tree.commit(`Tasks to say what the variants of hypotheses would connect first in the queue (${raised.join(", ")})`);
    out = raised;
  });
  return out;
}

/**
 * strom.json as it is on disk now (another strom may have written it since this one opened the tree): what is written
 * next is written on top of that, never of what this one read before. False: unreadable — nothing written.
 */
export function freshConfig(tree: Tree): boolean {
  let now: Record<string, unknown>;
  try {
    now = readJson<Record<string, unknown>>(path.join(tree.root, TREE_FILE));
  } catch {
    return false;
  }
  if (!now || typeof now !== "object" || now.id !== tree.config.id) return false;
  const cfg = tree.config as unknown as Record<string, unknown>;
  for (const k of Object.keys(cfg)) delete cfg[k];
  Object.assign(cfg, now);
  return true;
}

/** The hint after a variant is recorded: what to run so the Strom app shows what it would connect. */
export function linkHints(tree: Tree, h: Hypothesis, labels: string[]): string[] {
  const out: string[] = [];
  for (const label of labels) {
    const v = h.variants.find((x) => x.label === label);
    if (!v || v.links?.length || !namesPeople(tree, h, v)) continue;
    const recorded = recordedLinks(tree, h, v);
    if (recorded.length) {
      out.push(`${label}: ${recordedText(recorded)}`);
      continue;
    }
    const link = claimLink(tree, h, v);
    out.push(
      link
        ? `${label} names its people only in words — if it says ${linkText(link)}: strom hypothesis link ${h.id} ${label} ${linkOptions(link)}`
        : `${label} names its people only in words — say what it would connect: strom hypothesis link ${h.id} ${label} ${LINK_HOW} (none when it connects nothing clear)`,
    );
  }
  return out;
}

// ── a decision the user made: what goes on the tree ───────────────────────

/**
 * The sources a decided hypothesis names (its chosen variant, its decision) that none of the facts of its
 * people cite — said when it is decided (found live: a fallen soldier's memorial and a casualty list kept in the
 * research's notes while who he was stayed a hypothesis; decided by a marriage entry, his death was never written).
 */
export function sourcesNotOnPeople(tree: Tree, h: Hypothesis): { person: string; sources: string[] }[] {
  // the chosen variant's own (its claim, what supports it) and the decision's: never another variant's, what speaks
  // against it, nor an earlier decision kept in the notes — a decision changed would cite the old one's sources
  const v = h.variants.find((x) => x.label === h.chosen);
  const text = [h.decision ?? "", ...(v ? [v.claim, ...v.support] : [])].join("\n");
  const named = [...new Set(text.match(/(?<![\p{L}\p{N}])S\d{4,}(?!\p{N})/gu) ?? [])].filter((s) => {
    const src = tree.get<Source>(s);
    return src?.type === "source" && !src.retracted;
  });
  if (!named.length) return [];
  const out: { person: string; sources: string[] }[] = [];
  for (const id of h.subject.filter((x) => x.startsWith("P"))) {
    const p = tree.get<Person>(id);
    if (!p || p.type !== "person" || p.retracted) continue;
    const cited = new Set<string>();
    const add = (cs?: { source: string }[]) => cs?.forEach((c) => cited.add(c.source));
    for (const e of p.events) add(e.citations);
    for (const n of p.names) add(n.citations);
    for (const f of tree.list<Family>("family").filter((f) => !f.retracted && (f.partners.includes(id) || f.children.some((c) => c.person === id)))) {
      add(f.citations);
      for (const e of f.events) add(e.citations);
    }
    const missing = named.filter((s) => !cited.has(s));
    if (missing.length) out.push({ person: id, sources: missing });
  }
  return out;
}

/** Whether the tree records a link of a decided variant: as linkInTree, and two records of one person merged. */
function recordedNow(tree: Tree, l: VariantLink): boolean {
  if (l.kind !== "same") return !!linkInTree(tree, l);
  const [a, b] = l.persons;
  const pa = a ? tree.get<Person>(a) : undefined;
  const pb = b ? tree.get<Person>(b) : undefined;
  return !!a && !!b && (pa?.mergedInto === b || pb?.mergedInto === a);
}

/**
 * Whether an agent decided a hypothesis (hypotheses.decide agent): its mark, and no mark of the person's — an older strom
 * the person decided with after the agent kept the agent's field but set the person's.
 */
export function agentDecided(h: Hypothesis): boolean {
  return h.state !== "open" && !!h.decidedByAgent && h.decidedBy !== "user";
}

/** A hypothesis the user decided whose decision is not on the tree yet: the links of its variant, the sources it names. */
export interface DecidedToRecord {
  hypothesis: Hypothesis;
  links: VariantLink[];
  sources: { person: string; sources: string[] }[];
}

/**
 * The hypotheses the user decided (strom hypothesis decide is the person's own) — or an agent the person let decide
 * them (hypotheses.decide agent) — whose chosen variant's links the tree does not record yet, or whose named sources
 * none of its people's facts cite: the agent's next work records them (the brief says so). Abandoned ones have nothing
 * to record; one an agent decided under an older strom (no mark) was its own work.
 */
export function decidedToRecord(tree: Tree): DecidedToRecord[] {
  const out: DecidedToRecord[] = [];
  for (const h of tree.list<Hypothesis>("hypothesis")) {
    if (h.state !== "decided" || (h.decidedBy !== "user" && !agentDecided(h)) || h.retracted) continue;
    const v = h.variants.find((x) => x.label === h.chosen);
    // a child the person left in its family (strom hypothesis move --keep): nothing of it to record
    const kept = new Set(h.moveKept ?? []);
    const links = (v?.links ?? []).filter((l) => !recordedNow(tree, l) && !(l.kind === "child" && kept.has(l.person)));
    const sources = sourcesNotOnPeople(tree, h);
    if (links.length || sources.length) out.push({ hypothesis: h, links, sources });
  }
  return out;
}

/**
 * What of a decided hypothesis is the agent's to record still (said to the person after the decision, never in an
 * archive): links of its variant not on the tree, sources it names its people's facts do not cite, both, or nothing.
 */
export function leftToAgent(tree: Tree, id: string): "both" | "links" | "sources" | undefined {
  const todo = decidedToRecord(tree).find((x) => x.hypothesis.id === id);
  if (!todo) return undefined;
  return todo.links.length && todo.sources.length ? "both" : todo.links.length ? "links" : "sources";
}

// ── decided in the Strom app (spec 074) ────────────────────────────────────

/**
 * Whether a hypothesis is one the Strom app may decide by its link with a variant (strom-research://hypothesis?…&
 * do=decide&variant=): a pick among closed choices — every link of every variant says whose child or which couple. One
 * whose variants connect nothing is a pick too (spec 074 K1.6): only the decision is written, the tree stays as it is.
 * Two records of one person (same) and siblings are decided in the research (a merge of people follows them), and so is
 * one where any variant says either.
 */
export function pickableInApp(h: Hypothesis): boolean {
  return h.variants.every((v) => (v.links ?? []).every((l) => l.kind === "child" || l.kind === "partners"));
}

/** The links of a decided hypothesis's variant the tree records now (by the decision itself or by other work). Of an abandoned or open one: none. */
export function recordedOfDecision(tree: Tree, h: Hypothesis): VariantLink[] {
  if (h.state !== "decided") return [];
  const v = h.variants.find((x) => x.label === h.chosen);
  return (v?.links ?? []).filter((l) => recordedNow(tree, l));
}

// ── the person's decision on the tree at once (spec 074 K1.5) ──────────────

/** The sources (S…) a variant's support cites that the research has. */
export function citedInSupport(tree: Tree, v: HypothesisVariant): string[] {
  const found = v.support.join("\n").match(/(?<![\p{L}\p{M}\p{N}])S\d+(?![\p{L}\p{M}\p{N}])/gu) ?? [];
  const named = [...new Set(found.map((s) => `S${s.slice(1).replace(/^0+(?=\d)/, "").padStart(4, "0")}`))];
  return named.filter((id) => {
    const src = tree.get(id);
    return src?.type === "source" && !src.retracted;
  });
}

/** What a person's decision wrote on the tree, and the links it left (the agent's work, or refused by the tree: why). */
export interface DecisionWritten {
  wrote: HypothesisWrote[];
  left: { link: VariantLink; why: string }[];
}

/** One link of whose child or which couple written as an agent records it (strom family child / family add --cite S…). */
function writeLink(tree: Tree, l: VariantLink, source: string | undefined): Omit<HypothesisWrote, "at"> {
  const citation = source ? { source } : undefined;
  if (l.kind !== "child") {
    const f = addFamily(tree, { partners: [...new Set(l.persons)], children: [], citation });
    return { link: l, family: f.id, made: true, ...(source ? { cited: [source] } : {}) };
  }
  const there: Family | undefined = l.family ? tree.get<Family>(l.family) : l.parents?.length ? familyOf(tree, [...new Set(l.parents)]) : undefined;
  const usable = usableFamily(there);
  const into = there?.mergedInto;
  if (l.family && !usable) throw new UsageError(`${l.family} is ${into ? `merged into ${into}` : "no family of the tree"}`);
  if (there && usable) {
    const had = (there.citations ?? []).some((c) => c.source === source && !c.locator);
    addChild(tree, there.id, l.person, "birth", citation);
    return { link: l, family: there.id, ...(source && !had ? { cited: [source] } : {}) };
  }
  if (!l.parents?.length) throw new UsageError(`whose child ${l.person} is: no parents named`);
  const f = addFamily(tree, { partners: [...new Set(l.parents)], children: [l.person], citation });
  return { link: l, family: f.id, made: true, ...(source ? { cited: [source] } : {}) };
}

/**
 * The links of the variant the person decided for, written on the tree at once — as an agent records them (the child
 * into its family, a new family of the parents or of the couple, citing the first source its support cites), without
 * an agent, in an archive too. Whose child and which couple only: two records of one person (a merge) and siblings stay
 * the agent's; a link the tree refuses (the child has other birth parents, would be their own ancestor) stays too, with
 * why. A link the tree records already is left as it is. Under the tree's lock; the caller commits — one command, one
 * commit, put back whole if it fails.
 */
export function writeDecision(tree: Tree, v: HypothesisVariant): DecisionWritten {
  const out: DecisionWritten = { wrote: [], left: [] };
  const source = citedInSupport(tree, v)[0];
  return tree.withTreeLock(() => {
    const written: Omit<HypothesisWrote, "at">[] = [];
    for (const l of v.links ?? []) {
      if (recordedNow(tree, l)) continue;
      if (l.kind !== "child" && l.kind !== "partners") {
        out.left.push({ link: l, why: l.kind === "same" ? "two records of one person are merged by the agent (strom person merge)" : "siblings are recorded by the agent (strom family add --child …)" });
        continue;
      }
      // the tree's checks come before anything is written (strom family add / child): a refusal writes nothing
      try {
        written.push(writeLink(tree, l, source));
      } catch (e) {
        if (!(e instanceof UsageError)) throw e;
        out.left.push({ link: l, why: e.message });
      }
    }
    // stamped after the last write: whatever changes the link's family or people later is other work
    const at = now();
    out.wrote = written.map((w) => ({ ...w, at }));
    return out;
  });
}

/** The people a written link joins: the child and its parents, or the couple. */
function linkPeople(tree: Tree, w: HypothesisWrote): Set<string> {
  const f = tree.get<Family>(w.family);
  return new Set(w.link.kind === "child" ? [w.link.person, ...(f?.partners ?? [])] : linkIds(w.link));
}

/**
 * Whether other work stands on a link the person's decision wrote (spec 074 K2.2): what rests on the link itself — its
 * family changed after it (another child, a fact, a source of the family, its partners), its family or one of its
 * people merged (into another record, or another one into them), or a family made since with one of them (more people
 * joined through it). A person's own facts, names and sources do not rest on whose child or which couple they are: a
 * birth added to the child keeps the link the decision's, taken off with it. Then the link is not taken off: the
 * decision is changed or decided in the research, never undone over the work. A family gone meanwhile (taken off by
 * the person): none.
 */
export function workOnLink(tree: Tree, w: HypothesisWrote): boolean {
  const f = tree.get<Family>(w.family);
  if (!f || f.type !== "family") return false;
  if (f.mergedInto) return true;
  if (f.retracted) return false;
  if (f.updated > w.at) return true;
  // a child moved here: the family it came from gone or merged meanwhile — it has nowhere to go back to
  // (one the move itself retracted, nobody left in it, comes back with the child)
  const from = w.moved ? tree.get<Family>(w.moved.from) : undefined;
  const byMove = !!w.moved?.retracted && !!from?.retracted && !from.mergedInto;
  if (w.moved && !byMove && !usableFamily(from)) return true;
  if (w.made && (f.events.some((e) => !e.retracted) || f.notes.length)) return true;
  const people = linkPeople(tree, w);
  for (const id of people) if (tree.get<Person>(id)?.mergedInto) return true;
  // another record merged into one of its people since (the merged one is kept as a stub that points to them)
  if (tree.list<Person>("person").some((p) => !!p.mergedInto && people.has(p.mergedInto) && p.updated > w.at)) return true;
  return tree.list<Family>("family").some((g) => g.id !== f.id && !g.retracted && g.created > w.at && (g.partners.some((x) => people.has(x)) || g.children.some((c) => people.has(c.person))));
}

/**
 * What changing the person's decision to another variant would leave (spec 074 K1.5, said before it is changed): the
 * links the decision wrote that stay on the tree (other work stands on them), and the links of the new variant that
 * cannot be written because of them — the child stays the child of the family the old link put it in. Nothing blocked:
 * the change takes the old links off and writes the new ones (or the tree refuses them for a reason of its own).
 */
export function changeKeeps(tree: Tree, h: Hypothesis, v: HypothesisVariant | undefined): { kept: HypothesisWrote[]; blocked: VariantLink[] } {
  if (h.state !== "decided" || h.chosen === v?.label) return { kept: [], blocked: [] };
  const kept = (h.wrote ?? []).filter((w) => workOnLink(tree, w));
  const children = new Set(kept.flatMap((w) => (w.link.kind === "child" ? [w.link.person] : [])));
  const blocked = (v?.links ?? []).filter((l) => l.kind === "child" && children.has(l.person) && !recordedNow(tree, l));
  return { kept, blocked };
}

/**
 * Why a link of a decided variant is not on the tree (said to the person in their language): two records of one person
 * and siblings are the agent's, a child that has birth parents in another family, one who would be their own ancestor.
 */
export function whyNotWritten(tree: Tree, l: VariantLink): { code: "merge" | "siblings" | "parents" | "ancestor" | "other"; family?: string } {
  if (l.kind === "same") return { code: "merge" };
  if (l.kind === "siblings") return { code: "siblings" };
  if (l.kind !== "child") return { code: "other" };
  const there = l.family ? tree.get<Family>(l.family) : l.parents?.length ? familyOf(tree, [...new Set(l.parents)]) : undefined;
  const other = familiesAsChild(tree, l.person).find((f) => f.id !== there?.id && usableFamily(f) && isBirthFamily(f, l.person));
  if (other) return { code: "parents", family: other.id };
  if (closesCircle(tree, there?.partners ?? [...new Set(l.parents ?? [])], l.person)) return { code: "ancestor" };
  return { code: "other" };
}

/** The links of the person's decision taken off the tree, and those kept because other work stands on them. */
export interface DecisionUndone {
  undone: HypothesisWrote[];
  kept: HypothesisWrote[];
}

/**
 * What the person's decision wrote, taken off again (the decision changed or taken back): a family it made withdrawn,
 * a child it put into a family of the tree taken out of it with the source it cited there. A link other work stands on
 * is kept (workOnLink) — it stays the tree's own. Under the tree's lock; the caller commits.
 */
export function undoDecision(tree: Tree, h: Hypothesis, reason: string): DecisionUndone {
  const out: DecisionUndone = { undone: [], kept: [] };
  return tree.withTreeLock(() => {
    for (const w of h.wrote ?? []) {
      const f = tree.get<Family>(w.family);
      if (!f || f.type !== "family" || (f.retracted && !f.mergedInto)) continue;
      if (workOnLink(tree, w)) {
        out.kept.push(w);
        continue;
      }
      if (w.made) update<Family>(tree, f.id, "family", (x) => ({ ...x, retracted: { at: now(), reason } }), { op: "family.retract", summary: `${f.id} retracted: ${reason}`, reason, targets: linkIds(w.link) });
      else if (w.link.kind === "child") {
        const child = w.link.person;
        const cited = new Set(w.cited ?? []);
        update<Family>(
          tree,
          f.id,
          "family",
          (x) => {
            const citations = (x.citations ?? []).filter((c) => !(cited.has(c.source) && !c.locator));
            const { citations: _c, ...rest } = x;
            return { ...rest, children: x.children.filter((c) => c.person !== child), ...(citations.length ? { citations } : {}) };
          },
          { op: "family.edit", summary: `${f.id} -${child}`, reason, targets: [child] },
        );
        // moved here from its other birth parents (strom hypothesis move): back there, where it was among the children
        const back = w.moved;
        if (back)
          update<Family>(
            tree,
            back.from,
            "family",
            ({ retracted: was, ...x }) => ({
              ...x,
              ...(was && !back.retracted ? { retracted: was } : {}),
              children: x.children.some((c) => c.person === child) ? x.children : [...x.children.slice(0, back.index), back.child, ...x.children.slice(back.index)],
            }),
            { op: "family.edit", summary: `${back.from} +child ${child} back from ${f.id}${back.retracted ? ", the family back" : ""}`, reason, targets: [child] },
          );
      }
      out.undone.push(w);
    }
    return out;
  });
}

// ── a child moved after the decision (spec 194 K5.1) ───────────────────────

/** A child the person's decision names in a family while it has birth parents in another one: the move offered. */
export interface MoveOffer {
  person: string;
  /** The family it is a birth child of now. */
  from: string;
  /** The family the decision names. */
  to: string;
  fromParents: string[];
  toParents: string[];
}

/** The family a link of whose child names: its own, or the one of the parents it names. */
function linkFamily(tree: Tree, l: Extract<VariantLink, { kind: "child" }>): Family | undefined {
  return l.family ? tree.get<Family>(l.family) : l.parents?.length ? familyOf(tree, [...new Set(l.parents)]) : undefined;
}

/** The families a child is a birth child of, but this one. */
function otherBirthFamilies(tree: Tree, child: string, but: string): Family[] {
  return familiesAsChild(tree, child).filter((f) => f.id !== but && usableFamily(f) && isBirthFamily(f, child));
}

/**
 * The move of a link of whose child the tree refused (the child has birth parents in another family): offered when the
 * family the link names is there, the child has birth parents in exactly one other family, everyone is there and the
 * child would not be their own ancestor. A link of parents with no family of theirs: none (the tree has no family to
 * move it to); one the tree records already (its parents among the child's birth parents now): none, the move would
 * only take the other parent from the child.
 */
export function moveOffer(tree: Tree, l: VariantLink): MoveOffer | undefined {
  if (l.kind !== "child" || linkInTree(tree, l)) return undefined;
  const to = linkFamily(tree, l);
  if (!usableFamily(to) || to.children.some((c) => c.person === l.person) || to.partners.includes(l.person)) return undefined;
  if (!usable(tree, l.person) || to.partners.some((p) => !usable(tree, p))) return undefined;
  const others = otherBirthFamilies(tree, l.person, to.id);
  if (others.length !== 1 || closesCircle(tree, to.partners, l.person)) return undefined;
  return { person: l.person, from: others[0]!.id, to: to.id, fromParents: [...others[0]!.partners], toParents: [...to.partners] };
}

/**
 * What an agent is told of a decided link that moves a child out of its other birth parents' family the decision did
 * not move (the user put it back or left it, or a decision of an older strom): never its to record.
 */
export const MOVE_IS_USERS = "the child has birth parents in another family and the decision did not move it (the user put it back or left it, or the offer waits for them in What waits) — where it belongs is the user's own: never record it yourself (no family child, no family add)";

/** A child an agent's decision moved (spec 194 K5.1), said in What waits with Undo until the person leaves it so. */
export interface AgentMove {
  person: string;
  from: string;
  to: string;
  fromParents: string[];
  toParents: string[];
  at: string;
}

/** The children an agent's decision of this hypothesis moved, still where it put them, the person not yet leaving them so. */
export function agentMoves(tree: Tree, h: Hypothesis): AgentMove[] {
  if (h.state !== "decided" || h.retracted || h.mergedInto) return [];
  const seen = new Set(h.movedSeen ?? []);
  return (h.wrote ?? []).flatMap((w) => {
    const m = w.moved;
    if (!m?.byAgent || w.link.kind !== "child" || seen.has(w.link.person)) return [];
    const to = tree.get<Family>(w.family);
    const from = tree.get<Family>(m.from);
    const child = w.link.person;
    if (!usableFamily(to) || !to.children.some((c) => c.person === child) || !from || (!from.retracted && from.children.some((c) => c.person === child))) return [];
    return [{ person: child, from: m.from, to: w.family, fromParents: [...from.partners], toParents: [...to.partners], at: w.at }];
  });
}

/**
 * A child a decision moved, put back where it was (strom hypothesis move --undo, spec 194 K5.1): the move alone taken
 * off — the decision stays, the offer closed (moveKept). Refused: no such move (move.none), other work on it since
 * (move.changed). Under the tree's lock; the caller commits.
 */
export function undoMove(tree: Tree, h: Hypothesis, person: string, reason: string): { w: HypothesisWrote; h: Hypothesis } {
  return tree.withTreeLock(() => {
    const w = (h.wrote ?? []).find((x) => x.moved && x.link.kind === "child" && x.link.person === person);
    if (h.state !== "decided" || !w) throw new UsageError(`${h.id} moved no child ${person}`, { hint: `strom hypothesis show ${h.id}`, code: "move.none", params: { id: h.id, person, to: w?.family ?? "" } });
    const out = undoDecision(tree, { ...h, wrote: [w] }, reason);
    if (!out.undone.length) throw new UsageError(`other work stands on ${person} in ${w.family} since the move: it stays`, { hint: `strom person show ${person}`, code: "move.changed", params: { id: h.id, person, to: w.family } });
    const next = update<Hypothesis>(tree, h.id, "hypothesis", (x) => {
      const wrote = (x.wrote ?? []).filter((y) => !(y.moved && y.link.kind === "child" && y.link.person === person));
      const seen = (x.movedSeen ?? []).filter((p) => p !== person);
      const { wrote: _w, movedSeen: _s, ...rest } = x;
      return { ...rest, ...(wrote.length ? { wrote } : {}), ...(seen.length ? { movedSeen: seen } : {}), moveKept: [...new Set([...(x.moveKept ?? []), person])] };
    }, { op: "hypothesis.move", summary: `${h.id}: ${person} back from ${w.family} to ${w.moved!.from}`, reason, targets: [person] });
    return { w, h: next };
  });
}

/** The moves a decided hypothesis offers now: of its variant's links, those the person did not leave as they are. */
export function moveOffers(tree: Tree, h: Hypothesis): MoveOffer[] {
  if (h.state !== "decided" || h.retracted || h.mergedInto) return [];
  const kept = new Set(h.moveKept ?? []);
  const v = h.variants.find((x) => x.label === h.chosen);
  return (v?.links ?? []).flatMap((l) => {
    const o = l.kind === "child" && !kept.has(l.person) ? moveOffer(tree, l) : undefined;
    return o ? [o] : [];
  });
}

/** The command that moves the child (or leaves it: --keep), as the person is told it. */
export function moveCommand(h: string, o: Pick<MoveOffer, "person" | "to" | "from">): string {
  return `strom hypothesis move ${h} --person ${o.person} --to ${o.to} --from ${o.from}`;
}

/**
 * The link of the decided variant a move asks for (the child, the family it names), or why there is none: the
 * hypothesis not decided (hypothesis.decided), no such link or the person left it (move.none).
 */
export function moveLink(tree: Tree, h: Hypothesis, person: string, to: string): Extract<VariantLink, { kind: "child" }> {
  if (h.state !== "decided") throw new UsageError(`${h.id} is ${h.state}: a child is moved only by a decided hypothesis`, { hint: `strom hypothesis show ${h.id}`, code: "hypothesis.decided", params: { id: h.id, state: h.state } });
  const v = h.variants.find((x) => x.label === h.chosen);
  const l = (v?.links ?? []).find((x): x is Extract<VariantLink, { kind: "child" }> => x.kind === "child" && x.person === person && linkFamily(tree, x)?.id === to);
  if (!l || (h.moveKept ?? []).includes(person))
    throw new UsageError(`${h.id} offers no move of ${person} to ${to}${l ? " (left where it is)" : ""}`, { hint: `strom hypothesis show ${h.id}`, code: "move.none", params: { id: h.id, person, to } });
  return l;
}

/**
 * The child moved into the family the decided variant names, out of its other birth parents' (strom hypothesis move,
 * spec 194 K5.1): one change, citing the variant's first source as the decision does — kept with the decision
 * (Hypothesis.wrote, `moved`), so opening it again or deciding it otherwise puts the child back. Refused: no such offer
 * (move.none), the child's parents not those the person saw (`from`; move.changed), a person gone or a circle of
 * ancestors (move.refused, reasonCode). Under the tree's lock; the caller commits.
 */
export function moveByDecision(tree: Tree, h: Hypothesis, ask: { person: string; to: string; from?: string }, reason: string, byAgent = false): HypothesisWrote {
  const l = moveLink(tree, h, ask.person, ask.to);
  const v = h.variants.find((x) => x.label === h.chosen)!;
  const params = { id: h.id, person: ask.person, to: ask.to };
  return tree.withTreeLock(() => {
    const to = tree.get<Family>(ask.to);
    if (!usableFamily(to) || to.children.some((c) => c.person === ask.person)) throw new UsageError(`${h.id} offers no move of ${ask.person} to ${ask.to}: ${usableFamily(to) ? "the child is there already" : "no such family now"}`, { code: "move.none", params });
    if (!usable(tree, ask.person) || to.partners.some((p) => !usable(tree, p)))
      throw new UsageError(`${ask.person} or a partner of ${ask.to} is no longer in the research`, { code: "move.refused", params: { ...params, reasonCode: "parents.person-gone" } });
    const has = linkInTree(tree, l);
    if (has) throw new UsageError(`${h.id} offers no move of ${ask.person} to ${ask.to}: the parents it names are its birth parents already (${has.id})`, { code: "move.none", params });
    const others = otherBirthFamilies(tree, ask.person, ask.to);
    if (others.length !== 1 || (ask.from !== undefined && others[0]!.id !== ask.from)) {
      if (!others.length && ask.from === undefined) throw new UsageError(`${ask.person} has no other birth parents: nothing to move`, { code: "move.none", params });
      throw new UsageError(`${ask.person}'s birth parents changed meanwhile (now ${others.map((f) => f.id).join(", ") || "none"})`, { hint: `strom person show ${ask.person}`, code: "move.changed", params: { ...params, from: others.map((f) => f.id).join(",") } });
    }
    if (closesCircle(tree, to.partners, ask.person))
      throw new UsageError(`in ${ask.to} ${ask.person} would be their own ancestor`, { code: "move.refused", params: { ...params, reasonCode: "family.own-ancestor" } });
    const old = others[0]!;
    const index = old.children.findIndex((c) => c.person === ask.person);
    const child: ChildLink = old.children[index]!;
    // the last of siblings of no known parents: nobody left in the family — retracted, its record keeping the child (as moveChild of core/sync.ts)
    const nobody = old.children.length === 1 && !old.partners.length;
    update<Family>(tree, old.id, "family", (f) => (nobody ? { ...f, retracted: { at: now(), reason: `its child moved to ${to.id}: ${reason}` } } : { ...f, children: f.children.filter((c) => c.person !== ask.person) }), { op: "family.edit", summary: `${old.id} child ${ask.person} moved to ${to.id} by ${h.id}${nobody ? ", the family left with nobody retracted" : ""}`, reason, targets: [ask.person] });
    const source = citedInSupport(tree, v)[0];
    const had = !!source && (to.citations ?? []).some((c) => c.source === source && !c.locator);
    addChild(tree, to.id, ask.person, "birth", source ? { source } : undefined);
    return { link: l, family: to.id, moved: { from: old.id, child, index, ...(nobody ? { retracted: true as const } : {}), ...(byAgent ? { byAgent: true as const } : {}) }, ...(source && !had ? { cited: [source] } : {}), at: now() };
  });
}

export { HYPOTHESIS_BAPTISM_ORIGIN };
const BAPTISM_EVENTS = ["BIRT", "CHR", "BAPM"];
const OPEN_TASK = ["open", "doing", "waiting", "parked"];

/**
 * The person's decision of a variant whose support cites a baptism (a source of that kind, or one a baptism of the tree
 * cites) for a child it names, while no birth or baptism of the child cites it (spec 194 K5.3): a task for the agent
 * to record it — never twice while one is open. The tasks made (their IDs); the caller commits.
 */
export function baptismTasks(tree: Tree, h: Hypothesis, v: HypothesisVariant): string[] {
  const children = [...new Set((v.links ?? []).flatMap((l) => (l.kind === "child" && usable(tree, l.person) ? [l.person] : [])))];
  if (!children.length) return [];
  const cited = citedInSupport(tree, v);
  const baptisms = new Set(
    tree
      .list<Person>("person")
      .flatMap((p) => p.events)
      .filter((e) => !e.retracted && (e.kind === "CHR" || e.kind === "BAPM"))
      .flatMap((e) => e.citations.map((c) => c.source)),
  );
  const sources = cited.filter((s) => tree.get<Source>(s)?.kind === "baptism" || baptisms.has(s));
  const open = tree.list<Task>("task").filter((t) => t.origin === HYPOTHESIS_BAPTISM_ORIGIN && OPEN_TASK.includes(t.state));
  const made: string[] = [];
  for (const child of children)
    for (const source of sources) {
      const p = tree.get<Person>(child)!;
      if (p.events.some((e) => !e.retracted && BAPTISM_EVENTS.includes(e.kind) && e.citations.some((c) => c.source === source))) continue;
      if (open.some((t) => t.subject.includes(child) && t.where.includes(source))) continue;
      const values = { source, child, hypothesis: h.id };
      const t = create<Task>(
        tree,
        "task",
        {
          level: "link",
          priority: 3,
          what: phrase(tree.lang, "hypothesis.baptism.what", values),
          where: [source],
          why: phrase(tree.lang, "hypothesis.baptism.why", values),
          doneWhen: phrase(tree.lang, "hypothesis.baptism.done", values),
          subject: [child, h.id],
          state: "open",
          origin: HYPOTHESIS_BAPTISM_ORIGIN,
        } as never,
        (id) => `+${id} task "record the baptism from ${source} for ${child}" (${h.id})`,
      );
      made.push(t.id);
    }
  return made;
}

/**
 * Why a decided hypothesis cannot be opened again (spec 074 K2.2, the Strom app's _REOPEN): links of its variant the
 * tree records that the decision did not write itself (an agent recorded them, with its sources: `tree`), or links it
 * wrote that other work stands on (`work`) — with how many. None: it can be taken back (what it wrote taken off).
 * An abandoned one always can.
 */
export function reopenBlock(tree: Tree, h: Hypothesis): { type: "tree" | "work"; count: number } | undefined {
  if (h.state !== "decided") return undefined;
  const mine = new Set((h.wrote ?? []).map((w) => linkKey(w.link)));
  const other = recordedOfDecision(tree, h).filter((l) => !mine.has(linkKey(l)));
  if (other.length) return { type: "tree", count: other.length };
  const work = (h.wrote ?? []).filter((w) => workOnLink(tree, w)).length;
  return work ? { type: "work", count: work } : undefined;
}

/** The decision of a hypothesis as it is now, kept when a later one replaces it (none of an open one). */
export function previousOf(h: Hypothesis): HypothesisPrevious | undefined {
  if (h.state === "open") return undefined;
  return {
    state: h.state,
    ...(h.state === "decided" && h.chosen ? { chosen: h.chosen } : {}),
    ...(h.decision ? { decision: h.decision } : {}),
    ...(h.decidedAt ? { at: h.decidedAt } : {}),
    by: agentDecided(h) ? "agent" : "user",
    ...(h.decidedIn === "app" && !agentDecided(h) ? { in: "app" as const } : {}),
  };
}
