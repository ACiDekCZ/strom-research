// Domain write operations. Every change to the evidence goes through here,
// under the tree lock, validated and sealed by Tree.put.

import { sharedNumber } from "./sharednumber.ts";
import { joinEmails } from "./contact.ts";
import { DirectionExists, UsageError } from "./errors.ts";
import { workOrder } from "./order.ts";
import { normalizeDate, reversedRange } from "./gdate.ts";
import { normalizeAge } from "./age.ts";
import { checkStatus, citableSource, defaultStatus } from "./evidence.ts";
import { clearRemoved, refuseRemoved } from "./citeorder.ts";
import {
  eventKind,
  FAMILY_EVENT_KINDS,
  NOTE_MAX,
  STATUSES,
  treeNoteText,
  type ChildRelation,
  type Citation,
  type Direction,
  type Event,
  type Family,
  type Name,
  type Note,
  type Person,
  type Research,
  type Sex,
  type Status,
  type Participant,
  type ParticipantRole,
  PARTICIPANT_ROLES,
  NAME_KINDS,
  RECORD_TYPES,
  type AnyRecord,
  type RecordType,
  type Source,
  type Story,
  type StoryDraft,
  type Union,
  type House,
} from "./model.ts";
import { cleanTitle, displayName, familiesAsChild, familiesAsPartner, gedcomName, gedcomTitledName, closesCircle, isAncestorOf, isBirthFamily, keepSides, notAName, parseName, primaryName, sameName, shownName, slashInName, withoutMark } from "./people.ts";
import { foldText } from "./text.ts";
import { latestVersion, linkKey, linksIn, sourcesNamed, storyLosses, storySources, type StoryLoss } from "./storykeep.ts";
import { roleWord } from "./roles.ts";
import { checkParticipant, trailingNote } from "./participants.ts";
import { now, typeOfId, type Tree } from "./tree.ts";
import { settleProposals } from "./proposalsettle.ts";
import { joinIds, mergedAway } from "./originalids.ts";
import { nameStatusAfter, refuseConfirmedName, usersName, withNameStatus } from "./namestatus.ts";
import { parentsHeld } from "./heldparents.ts";

/** Kinds that only make sense on a couple (a reader drops them on a person). */
const FAMILY_ONLY = new Set(["MARR", "MARB", "MARC", "MARL", "MARS", "DIV", "DIVF", "ANUL", "ENGA"]);

export function makeNote(tree: Tree, text: string): Note {
  const t = text.trim();
  if (!t) throw new UsageError("the note is empty");
  if (t.length > NOTE_MAX)
    throw new UsageError(`note is ${t.length} characters (max ${NOTE_MAX})`, {
      hint: "keep notes short; longer reasoning belongs in a conflict or hypothesis, the words of a record in the source transcript",
    });
  return { text: t, at: now(), by: tree.actor };
}

/** A note of the user's own family tree (its intake, the Strom app's): whole however long — its beginning `text`, the whole `whole`. */
export function treeNote(tree: Tree, text: string): Note {
  const t = treeNoteText(text);
  if (!t.text) throw new UsageError("the note is empty");
  return { ...t, at: now(), by: tree.actor };
}

/** Where a text of at most `max` characters (UTF-16, as the limits count) is best cut: after a sentence, else a word. */
function cutAt(text: string, max: number): number {
  if (text.length <= max) return text.length;
  const head = text.slice(0, max + 1);
  const at = (re: RegExp) => {
    let best = -1;
    for (const m of head.matchAll(re)) if (m.index! + m[0].length <= max && m.index! + m[0].length > max / 2) best = m.index! + m[0].length;
    return best;
  };
  // a sentence's end (any script: . ! ? … and the full-width ones), then a space, then anything
  let cut = at(/[.!?…;。！？](?=\s)/gu);
  if (cut < 0) cut = at(/\s/gu);
  if (cut < 0) cut = max;
  // never between the two halves of one character
  if (/[\uD800-\uDBFF]/u.test(text[cut - 1] ?? "")) cut--;
  return cut;
}

/**
 * A text over a limit split where it reads best: the head (at most `max`) and what is left (K3 — the whole text kept,
 * never an error the agent answers by cutting it short).
 */
export function splitText(text: string, max: number): { head: string; rest: string } {
  const t = text.trim();
  const cut = cutAt(t, max);
  return { head: t.slice(0, cut).trim(), rest: t.slice(cut).trim() };
}

/** The texts of the notes a text is kept in, whole: itself, or over the limit of one note (NOTE_MAX) its parts, "(1/3) …". */
export function noteParts(text: string): string[] {
  const t = text.trim();
  if (t.length <= NOTE_MAX) return [t];
  const parts: string[] = [];
  let rest = t;
  // room for the mark in front of each part: "(12/12) "
  const room = NOTE_MAX - 8;
  while (rest.length > room) {
    const { head, rest: more } = splitText(rest, room);
    parts.push(head);
    rest = more;
  }
  if (rest) parts.push(rest);
  return parts.map((p, i) => `(${i + 1}/${parts.length}) ${p}`);
}

/**
 * A note as long as it is: over the limit of one note (NOTE_MAX), kept whole as several, each marked "(1/3)" — said
 * under the command's output (K3: a note cut short loses what was searched in vain).
 */
export function makeNotes(tree: Tree, text: string): Note[] {
  const t = text.trim();
  const parts = noteParts(t);
  if (parts.length === 1) return [makeNote(tree, t)];
  tree.notices.push(`note: the note was ${t.length} characters (one note holds ${NOTE_MAX}): kept whole as ${parts.length} notes`);
  return parts.map((p) => makeNote(tree, p));
}

export function parseStatus(v: string | undefined, fallback: Status): Status {
  if (v === undefined) return fallback;
  if (!(STATUSES as readonly string[]).includes(v) || v === "retracted")
    throw new UsageError(`invalid status "${v}"`, { hint: "use proven, probable, possible, lead or disproven" });
  return v as Status;
}

export function parseDate(v: string | undefined, what = "date"): string | undefined {
  if (v === undefined) return undefined;
  const d = normalizeDate(v);
  if (!d)
    throw new UsageError(`invalid ${what} "${v}"`, {
      hint: /\d\/\d|@#D/.test(v)
        ? 'double dates (1731/32) and calendar escapes (@#DJULIAN@) are not supported: give the year of the new style ("11 FEB 1732") and quote the record\'s own wording in the citation or a note'
        : 'use GEDCOM form: "24 JUN 1783", "JUN 1783", "1783", "ABT 1783", "BEF 1850", "BET 1811 AND 1812" (or ISO 1783-06-24)',
    });
  const ordered = reversedRange(d);
  if (ordered) throw new UsageError(`${what} "${v}" ends before it begins`, { hint: `the earlier date first: "${ordered}"` });
  return d;
}

export function parseSex(v: string | undefined): Sex {
  if (v === undefined) return "U";
  const s = v.toUpperCase();
  if (s === "M" || s === "MALE") return "M";
  if (s === "F" || s === "FEMALE") return "F";
  if (s === "U" || s === "UNKNOWN") return "U";
  throw new UsageError(`invalid sex "${v}"`, { hint: "use M, F or U" });
}

export interface EventInput {
  kind: string;
  date?: string | undefined;
  place?: string | undefined;
  house?: string | undefined;
  cause?: string | undefined;
  value?: string | undefined;
  label?: string | undefined;
  age?: string | undefined;
  /** Ages of partners at a family event: person ID → age as written. */
  ages?: Record<string, string> | undefined;
  participants?: Participant[];
  status?: string | undefined;
  citations?: Citation[];
  note?: string | undefined;
  /** Where the fact comes from (core/origin.ts): the person's own — origin user. */
  origin?: Event["origin"] | undefined;
  /** The Strom app's mark of one event shared among people (spec 085): a person's fact only. */
  share?: Event["share"] | undefined;
  /** A role at another's event (spec 085). */
  roleAt?: Event["roleAt"] | undefined;
}

/** An age as the record gives it → GEDCOM form, or a clear error. */
export function parseAge(v: string, whose = ""): string {
  const age = normalizeAge(v);
  if (!age)
    throw new UsageError(`cannot read the age "${v}"${whose ? ` of ${whose}` : ""}`, {
      hint: 'give it as years/months/days: "27", "27 let", "27y 3m", "3 months", "½ roku", "1 1/2 years", "<1y", INFANT, STILLBORN — the exact words go in --quote',
    });
  return age;
}

/**
 * "godparent:Marie Dvořáková", "witness:P0012", "godparent:Jan Novák (farmer, No. 12)" → participant: what the closing
 * parentheses hold is its note, the rest its name (core/participants.ts). `check` (--with): a name that holds more than
 * a name, or a priest as a witness, is refused with what to write instead; --without takes what is there as it is.
 */
export function parseParticipant(tree: Tree, spec: string, o: { check?: boolean } = {}): Participant {
  const m = /^([\p{L}-]+)\s*:\s*(.+)$/su.exec(spec.normalize("NFC").trim());
  if (!m) throw new UsageError(`invalid participant "${spec}"`, { hint: `use role:name, role:name (what the record says beside it) or role:P0012 — roles: ${PARTICIPANT_ROLES.join(", ")}` });
  // "kmotr:…", "svědek:…", "Hebamme:…" are understood too
  const role = roleWord(m[1]);
  if (!role) throw new UsageError(`invalid role "${m[1]}"`, { hint: PARTICIPANT_ROLES.join(", ") });
  const { text, note } = trailingNote(m[2]!.replace(/\s+/gu, " "));
  const who = text.trim();
  let p: Participant;
  if (/^P\d+$/i.test(who)) {
    const id = "P" + who.slice(1).padStart(4, "0");
    if (!tree.get(id)) throw new UsageError(`no person ${who}`, { code: "record.none", params: { kind: "person", id: who } });
    p = { role, person: id };
  } else p = { role, name: who };
  if (note) p.note = note;
  if (o.check !== false) checkParticipant(p);
  return p;
}

function checkCitation(tree: Tree, c: Citation): void {
  citableSource(tree, c.source);
}

/** A list of citations with one more; the same place of the same source twice is refused. */
function withCitation(list: Citation[] | undefined, c: Citation, what: string): Citation[] {
  if ((list ?? []).some((x) => x.source === c.source && x.locator === c.locator)) throw new UsageError(`${what} already cites ${c.source} there`);
  return [...(list ?? []), c];
}

/** Build an event with a fresh ID. Enforces: proven/probable need a citation. */
export function makeEvent(tree: Tree, input: EventInput, forFamily = false): Event {
  const kind = eventKind(input.kind);
  if (!kind) throw new UsageError(`unknown event kind "${input.kind}"`, { hint: "use a GEDCOM tag like BIRT, CHR, DEAT, BURI, MARR, OCCU, RESI (strom help event add)" });
  if (forFamily && !FAMILY_EVENT_KINDS.has(kind))
    throw new UsageError(`${kind} is a personal event, not a family event`, { hint: "add it to a person: strom event add <person> " + kind });
  if (!forFamily && FAMILY_ONLY.has(kind))
    throw new UsageError(`${kind} belongs to a family, not to one person`, {
      hint: `strom event add <F…> ${kind} — or strom family add --partner … --married <date>; if the spouse is unknown use EVEN --label "Marriage"`,
    });
  const citations = input.citations ?? [];
  for (const c of citations) citableSource(tree, c.source);
  const status = parseStatus(input.status, defaultStatus(tree, citations));
  checkStatus(tree, status, citations);
  if (forFamily && input.age?.trim())
    throw new UsageError("a family event has the age of each partner", { hint: '--age P0001:25 --age P0002:22 (or husband:25 / wife:22)' });
  if (kind === "EVEN" && !input.label?.trim() && !input.value?.trim())
    throw new UsageError("EVEN needs --label (what happened, e.g. \"Fire\")");
  if (["OCCU", "RELI", "TITL", "NATI"].includes(kind) && !input.value?.trim())
    throw new UsageError(`${kind} needs --value (the fact itself, e.g. "blacksmith")`);
  const ev: Event = { id: tree.allocate("E"), kind, status, citations };
  const date = parseDate(input.date);
  if (date) ev.date = date;
  if (input.place?.trim()) ev.place = input.place.trim();
  if (input.house?.trim()) ev.house = input.house.trim();
  if (input.cause?.trim()) ev.cause = input.cause.trim();
  if (input.value?.trim()) ev.value = input.value.trim();
  if (input.label?.trim()) ev.label = input.label.trim();
  if (input.age?.trim()) ev.age = parseAge(input.age);
  if (input.ages && Object.keys(input.ages).length)
    ev.ages = Object.fromEntries(Object.entries(input.ages).map(([who, a]) => [who, parseAge(a, who)]));
  if (input.participants?.length) ev.participants = input.participants;
  if (input.note?.trim()) ev.note = makeNote(tree, input.note).text;
  if (input.origin) ev.origin = input.origin;
  if (input.share && !forFamily) ev.share = input.share;
  if (input.roleAt) ev.roleAt = input.roleAt;
  return ev;
}

/** "E0002 MARR 1910 [lead]" — how a new fact is reported, so its ID can be cited at once. */
export function eventSummary(e: Event): string {
  return `${e.id} ${e.kind}${e.date ? ` ${e.date}` : ""}${e.place ? ` ${e.place}` : ""} [${e.status}]`;
}

export interface PersonInput {
  name: string;
  sex?: string | undefined;
  born?: string | undefined;
  bornPlace?: string | undefined;
  died?: string | undefined;
  diedPlace?: string | undefined;
  note?: string | undefined;
  /** Record the birth/death facts cite (the record the person comes from). */
  citation?: Citation | undefined;
  /** The status of the birth/death facts given here. */
  status?: string | undefined;
  /** The status of the name (spec 066 P5): the record cited names the person — with the facts too (--name-status). */
  nameStatus?: Status | undefined;
  /** The titles of the name: before it ("Ing.") and after it ("ml."). */
  prefix?: string | undefined;
  suffix?: string | undefined;
}

/**
 * A title of a name as given (an empty one: none) — one line, no slash: the NAME line says it beside the surname's
 * slashes ("Ing. Jan /Novák/ ml."), and a slash there would be taken for one of them.
 */
function titleOf(t: string | undefined, what: string): string | undefined {
  if (t === undefined) return undefined;
  const v = cleanTitle(t);
  if (v?.includes("/")) throw new UsageError(`${what} "${v}": a slash cannot stand in a title`, { hint: 'a title as the record writes it, without slashes: --prefix "Ing." --suffix "ml."' });
  return v;
}

/** The name with these titles (given ones only: undefined keeps the name's, "" takes it off). */
function withTitles(n: Name, prefix: string | undefined, suffix: string | undefined): Name {
  const out: Name = { ...n };
  const set = (key: "prefix" | "suffix", v: string | undefined) => {
    if (v === undefined) return;
    const t = titleOf(v, key === "prefix" ? "--prefix" : "--suffix");
    if (t) out[key] = t;
    else delete out[key];
  };
  set("prefix", prefix);
  set("suffix", suffix);
  return out;
}

/** A name the record gives — never a description of the person in its place, and one GEDCOM can hold. */
function checkGiven(name: Name): void {
  // "N/A" says there is no name before its slash says anything
  const slash = notAName(name.given) ? undefined : slashInName(name);
  if (slash)
    throw new UsageError(slash, {
      hint: 'a letter not read for sure: "Anna /[?]emenská/", and each reading as an alias — strom name add P… "Anna /Kemenská/" --kind alias',
    });
  const why = notAName(name.given);
  if (why)
    throw new UsageError(why, {
      hint: `the record does not name the person: "/${name.surname || "Surname"}/" with an empty given name; what it says goes to the facts — a stillborn child: strom event add P… DEAT --date … --age stillborn; unbaptised or unnamed: a --note`,
    });
}

export function addPerson(tree: Tree, input: PersonInput): Person {
  const name: Name = withTitles(parseName(input.name), input.prefix || undefined, input.suffix || undefined);
  if (!name.given && !name.surname) throw new UsageError("the person needs a name");
  checkGiven(name);
  const sex = parseSex(input.sex);
  // Without a birth or death to carry it, the record is evidence of the person's name.
  const facts = input.born || input.bornPlace || input.died || input.diedPlace;
  // …and with them, where the status of the name is asked for (--name-status): the record names the person too
  if (input.citation && (!facts || input.nameStatus)) {
    checkCitation(tree, input.citation);
    name.citations = [input.citation];
    const status = nameStatusAfter(tree, name, name.citations, input.citation, input.nameStatus);
    if (status) name.status = status;
  } else if (input.nameStatus) throw new UsageError("a status of a name needs the record that names the person", { hint: "--cite S… --name-status " + input.nameStatus });
  // Validate dates before allocating IDs.
  parseDate(input.born, "birth date");
  parseDate(input.died, "death date");
  return tree.withTreeLock(() => {
    const t = now();
    const events: Event[] = [];
    const cited = { citations: input.citation ? [input.citation] : [], status: input.status };
    if (input.born || input.bornPlace) events.push(makeEvent(tree, { kind: "BIRT", date: input.born, place: input.bornPlace, ...cited }));
    if (input.died || input.diedPlace) events.push(makeEvent(tree, { kind: "DEAT", date: input.died, place: input.diedPlace, ...cited }));
    const person: Person = {
      id: tree.allocate("P"),
      type: "person",
      names: [name],
      sex,
      events,
      notes: input.note ? makeNotes(tree, input.note) : [],
      created: t,
      updated: t,
    };
    tree.put(person, {
      op: "person.add",
      targets: [person.id],
      summary: [`+${person.id} ${gedcomTitledName(name)}${name.citations ? ` ← ${name.citations[0]!.source}` : ""}`, ...events.map(eventSummary)].join(" · "),
    });
    return person;
  });
}

function requirePerson(tree: Tree, id: string): Person {
  const p = tree.get<Person>(id);
  if (!p || p.type !== "person") throw new UsageError(`no person ${id}`, { hint: "strom person list", code: "record.none", params: { kind: "person", id: id } });
  if (p.mergedInto) throw new UsageError(`${id} was merged into ${p.mergedInto}`, { hint: `use ${p.mergedInto}` });
  return p;
}

export interface FamilyInput {
  partners: string[];
  children: string[];
  /** Two parents of a child who are no couple (the Strom app's). */
  noCouple?: boolean | undefined;
  /** How the couple is bound where its facts cannot say it (Family.union). */
  union?: Union | undefined;
  relation?: string | undefined;
  married?: string | undefined;
  marriedPlace?: string | undefined;
  note?: string | undefined;
  /** Record the marriage fact cites. */
  citation?: Citation | undefined;
  status?: string | undefined;
  /** Ages of the partners at the marriage: person ID → age as written. */
  ages?: Record<string, string> | undefined;
}

const RELATIONS: ChildRelation[] = ["birth", "adopted", "step", "foster", "unknown"];

export function addFamily(tree: Tree, input: FamilyInput): Family {
  if (input.partners.length > 2) throw new UsageError("a family has at most two partners");
  if (input.partners.length + input.children.length === 0) throw new UsageError("give at least one --partner or --child");
  const relation = (input.relation ?? "birth") as ChildRelation;
  if (!RELATIONS.includes(relation)) throw new UsageError(`invalid relation "${input.relation}"`, { hint: RELATIONS.join(", ") });
  for (const id of [...input.partners, ...input.children]) requirePerson(tree, id);
  if (new Set([...input.partners, ...input.children]).size !== input.partners.length + input.children.length)
    throw new UsageError("the same person is listed twice");
  if (relation === "birth")
    for (const c of input.children) {
      const fam = familiesAsChild(tree, c).find((f) => isBirthFamily(f, c));
      if (fam) throw new UsageError(`${c} already has birth parents in ${fam.id}`, { hint: `strom family show ${fam.id} — or, if these are other parents: --relation adopted|step|foster`, code: "child.parents-exist", params: { person: c, family: fam.id } });
    }
  for (const c of input.children) {
    const circle = closesCircle(tree, input.partners, c);
    if (circle) throw new UsageError(`${circle} is a descendant of ${c}: as a parent of ${c} they would be their own ancestor`, { hint: `strom pedigree ${c}`, code: "family.own-ancestor" });
  }
  parseDate(input.married, "marriage date");
  const married = Boolean(input.married || input.marriedPlace);
  if (input.citation && !married) checkCitation(tree, input.citation);
  return tree.withTreeLock(() => {
    const t = now();
    const events: Event[] = [];
    if (married)
      events.push(
        makeEvent(tree, { kind: "MARR", date: input.married, place: input.marriedPlace, citations: input.citation ? [input.citation] : [], status: input.status, ages: input.ages }, true),
      );
    const family: Family = {
      id: tree.allocate("F"),
      type: "family",
      partners: input.partners,
      children: input.children.map((person) => ({ person, relation })),
      events,
      // Without a marriage the record is evidence of the family itself (a child's parents).
      ...(input.citation && !married ? { citations: [input.citation] } : {}),
      notes: input.note ? makeNotes(tree, input.note) : [],
      ...(input.noCouple && input.partners.length === 2 ? { noCouple: true as const } : {}),
      ...(input.union ? { union: input.union } : {}),
      created: t,
      updated: t,
    };
    const names = input.partners.map((id) => displayName(requirePerson(tree, id))).join(" & ");
    tree.put(family, {
      op: "family.add",
      targets: [family.id, ...input.partners, ...input.children],
      summary: [
        `+${family.id} ${names || "family"}${input.children.length ? ` (${input.children.length} child${input.children.length > 1 ? "ren" : ""})` : ""}${family.citations ? ` ← ${family.citations[0]!.source}` : ""}`,
        ...events.map(eventSummary),
      ].join(" · "),
    });
    return family;
  });
}

/** Add a child to an existing family — with the record that names the child's parents, if given. */
export function addChild(tree: Tree, familyId: string, child: string, relationInput?: string, citation?: Citation): Family {
  const relation = (relationInput ?? "birth") as ChildRelation;
  if (!RELATIONS.includes(relation)) throw new UsageError(`invalid relation "${relationInput}"`, { hint: RELATIONS.join(", ") });
  requirePerson(tree, child);
  if (citation) checkCitation(tree, citation);
  return tree.withTreeLock(() => {
    const fam = tree.get<Family>(familyId);
    if (!fam || fam.type !== "family") throw new UsageError(`no family ${familyId}`, { code: "record.none", params: { kind: "family", id: familyId } });
    if (fam.children.some((c) => c.person === child) || fam.partners.includes(child)) throw new UsageError(`${child} is already in ${familyId}`, { code: "child.in-family", params: { person: child, family: familyId } });
    if (relation === "birth") {
      const other = familiesAsChild(tree, child).find((f) => isBirthFamily(f, child));
      if (other) throw new UsageError(`${child} already has birth parents in ${other.id}`, { code: "child.parents-exist", params: { person: child, family: other.id } });
    }
    const circle = closesCircle(tree, fam.partners, child);
    if (circle) throw new UsageError(`${circle} is a descendant of ${child}: as a parent of ${child} they would be their own ancestor`, { hint: `strom family show ${familyId}`, code: "family.own-ancestor" });
    // One entry names the parents and each child: the family may cite it already.
    const cited = citation && (fam.citations ?? []).some((x) => x.source === citation.source && x.locator === citation.locator);
    const updated: Family = {
      ...fam,
      children: [...fam.children, { person: child, relation }],
      ...(citation && !cited ? { citations: withCitation(fam.citations, citation, fam.id) } : {}),
      updated: now(),
    };
    tree.put(updated, { op: "family.child", targets: [fam.id, child], summary: `${fam.id} +child ${child}${citation ? ` ← ${citation.source}` : ""}` });
    return updated;
  });
}

export interface FamilyEdit {
  /** The other partner, found later. */
  partner?: string | undefined;
  /** A child whose relation changes — to both partners, or to `parent` only. */
  child?: string | undefined;
  relation?: string | undefined;
  parent?: string | undefined;
  /** A person linked by mistake. */
  remove?: string | undefined;
}

/**
 * Change who belongs to a family and how: the partner found later, a child
 * that is a stepchild of one of them, a person linked by mistake. Everything
 * but adding the partner changes what is known: it needs a reason.
 */
export function editFamily(tree: Tree, familyId: string, edit: FamilyEdit, reason?: string): Family {
  if (!edit.partner && !edit.child && !edit.remove) throw new UsageError("nothing to change", { hint: `strom family edit ${familyId} --partner <who> · --child <who> --relation step [--parent <who>] · --remove <who>` });
  if ((edit.child || edit.remove) && !reason?.trim()) throw new UsageError("changing who belongs to a family, or how, needs --reason", { hint: 'e.g. --reason "the baptism names Jan as stepfather"', code: "family.needs-reason" });
  if (edit.child && !edit.relation) throw new UsageError("--child needs --relation", { hint: RELATIONS.join(", ") });
  if (edit.relation && !edit.child) throw new UsageError("--relation belongs to a --child");
  if (edit.parent && !edit.child) throw new UsageError("--parent belongs to a --child");
  const relation = edit.relation as ChildRelation | undefined;
  if (relation && !RELATIONS.includes(relation)) throw new UsageError(`invalid relation "${edit.relation}"`, { hint: RELATIONS.join(", ") });
  return tree.withTreeLock(() => {
    const fam = tree.get<Family>(familyId);
    if (!fam || fam.type !== "family") throw new UsageError(`no family ${familyId}`, { code: "record.none", params: { kind: "family", id: familyId } });
    const next: Family = structuredClone(fam);
    const what: string[] = [];
    if (edit.partner) {
      requirePerson(tree, edit.partner);
      if (next.partners.includes(edit.partner) || next.children.some((c) => c.person === edit.partner)) throw new UsageError(`${edit.partner} is already in ${familyId}`);
      if (next.partners.length >= 2) throw new UsageError(`${familyId} has two partners`, { hint: "another couple is another family: strom family add …" });
      const child = next.children.find((c) => closesCircle(tree, [edit.partner!], c.person));
      if (child) throw new UsageError(`${edit.partner} is a descendant of ${child.person}: as a parent of ${child.person} they would be their own ancestor`, { hint: `strom family show ${familyId}`, code: "family.own-ancestor" });
      next.partners.push(edit.partner);
      what.push(`+partner ${edit.partner}`);
    }
    if (edit.child) {
      const link = next.children.find((c) => c.person === edit.child);
      if (!link) throw new UsageError(`${edit.child} is not a child of ${familyId}`, { hint: `add the child: strom family child ${familyId} ${edit.child}` });
      if (edit.parent) {
        if (!next.partners.includes(edit.parent)) throw new UsageError(`${edit.parent} is not a partner of ${familyId}`, { hint: `partners: ${next.partners.join(", ") || "none"}` });
        const relations = { ...link.relations, [edit.parent]: relation! };
        if (relations[edit.parent] === link.relation) delete relations[edit.parent];
        if (Object.keys(relations).length) link.relations = relations;
        else delete link.relations;
        what.push(`${edit.child} ${relation} of ${edit.parent}`);
      } else {
        link.relation = relation!;
        delete link.relations;
        what.push(`${edit.child} ${relation}`);
      }
      if (isBirthFamily(next, edit.child)) {
        const other = familiesAsChild(tree, edit.child).find((f) => f.id !== familyId && isBirthFamily(f, edit.child!));
        if (other) throw new UsageError(`${edit.child} already has birth parents in ${other.id}`, { code: "child.parents-exist", params: { person: edit.child, family: other.id } });
      }
    }
    if (edit.remove) {
      const was = next.partners.includes(edit.remove) || next.children.some((c) => c.person === edit.remove);
      if (!tree.personWrites && parentsHeld(tree, edit.remove, familyId))
        throw new UsageError(`the user gave ${edit.remove} the parents of ${familyId} in the Strom app: an agent does not take the child out of it`, {
          hint: `a record that names other parents: a hypothesis the user decides — strom hypothesis add "whose child is ${edit.remove}" --about ${edit.remove} --variant "A: …" --variant "B: …", then strom hypothesis propose H… --variant <label> --decision "…"; and tell the user in a sentence`,
          code: "family.held",
          params: { person: edit.remove, family: familyId },
        });
      if (!was) throw new UsageError(`${edit.remove} is not in ${familyId}`);
      next.partners = next.partners.filter((p) => p !== edit.remove);
      delete next.husb;
      next.children = next.children.filter((c) => c.person !== edit.remove);
      for (const c of next.children)
        if (c.relations?.[edit.remove]) {
          delete c.relations[edit.remove];
          if (!Object.keys(c.relations).length) delete c.relations;
        }
      for (const e of next.events) if (e.ages?.[edit.remove]) delete e.ages[edit.remove];
      if (next.partners.length + next.children.length === 0) throw new UsageError(`${familyId} would be empty`, { hint: "a family recorded by mistake stays: say so in a note (strom note add …)" });
      what.push(`-${edit.remove}`);
    }
    next.updated = now();
    tree.put(next, {
      op: "family.edit",
      targets: [familyId, ...[edit.partner, edit.child, edit.parent, edit.remove].filter((x): x is string => !!x)],
      summary: `${familyId} ${what.join(", ")}`,
      ...(reason ? { reason } : {}),
    });
    return next;
  });
}

/** Facts a person or couple has once: a second one is a duplicate or a conflict. */
export const SINGLE_KINDS = new Set(["BIRT", "CHR", "BAPM", "DEAT", "BURI", "CREM", "MARR", "DIV"]);

export function addEvent(tree: Tree, ownerId: string, input: EventInput): { owner: Person | Family; event: Event; same?: Event } {
  const type = typeOfId(ownerId);
  if (type !== "person" && type !== "family") throw new UsageError(`${ownerId} is not a person or a family`);
  parseDate(input.date);
  return tree.withTreeLock(() => {
    const owner = tree.get<Person | Family>(ownerId);
    if (!owner) throw new UsageError(`no ${type} ${ownerId}`);
    const event = makeEvent(tree, input, type === "family");
    const updated = { ...owner, events: [...owner.events, event], updated: now() } as Person | Family;
    tree.put(updated, {
      op: "event.add",
      targets: [owner.id, event.id],
      summary: `+${event.id} ${event.kind} ${owner.id}${event.date ? ` ${event.date}` : ""} [${event.status}]`,
    });
    // One birth, one death: a second one is usually the same fact from another record.
    const same = SINGLE_KINDS.has(event.kind) ? owner.events.find((e) => e.kind === event.kind && !e.retracted && e.status !== "disproven") : undefined;
    return { owner: updated, event, ...(same ? { same } : {}) };
  });
}

export function addNote(tree: Tree, id: string, text: string, opts: { whole?: boolean; tree?: boolean } = {}): Note {
  const type = typeOfId(id);
  if (!type) throw new UsageError(`unknown ID ${id}`);
  // whole: a long note kept as several (strom note add); the app's notes stay one each (they go back to it so) — tree:
  // the user's own note of the app, however long (its beginning and the whole, treeNote)
  const notes = opts.tree ? [treeNote(tree, text)] : opts.whole ? makeNotes(tree, text) : [makeNote(tree, text)];
  const note = notes[0]!;
  tree.withTreeLock(() => {
    const rec = tree.get<Person | Family | Research>(id);
    if (!rec) throw new UsageError(`no record ${id}`);
    const updated = { ...rec, notes: [...rec.notes, ...notes], updated: now() } as Person | Family | Research;
    tree.put(updated, { op: "note.add", targets: [id], summary: `${id} +note` });
  });
  return note;
}

export interface ResearchInput {
  name: string;
  focus: string;
  direction?: string | undefined;
  generations?: number | undefined;
  before?: number | undefined;
  question?: string | undefined;
  priority?: number | undefined;
  note?: string | undefined;
  /** The person's own note of the line, never an agent's to read (core/ownnote.ts). */
  ownNote?: string | undefined;
  /** The suggestion of a line it was started from (S-A-P…, S-B-P…; spec 183): said in the record of the operation only. */
  suggestion?: string | undefined;
}

export function addResearch(tree: Tree, input: ResearchInput): Research {
  const direction = (input.direction ?? "ancestors") as Direction;
  if (!["ancestors", "descendants", "person", "question"].includes(direction))
    throw new UsageError(`invalid direction "${input.direction}"`, { hint: "ancestors, descendants, person or question" });
  requirePerson(tree, input.focus);
  if (direction === "question" && !input.question?.trim()) throw new UsageError("--question is required for direction question");
  return tree.withTreeLock(() => {
    const existing = tree.list<Research>("research");
    const same = sameDirection(existing, input.focus, direction, input.question);
    if (same) throw new DirectionExists({ id: same.id, name: same.name, state: same.state });
    const t = now();
    const r: Research = {
      id: tree.allocate("G"),
      type: "research",
      name: input.name.trim(),
      focus: input.focus,
      direction,
      state: "active",
      priority: input.priority ?? 3,
      notes: input.note ? makeNotes(tree, input.note) : [],
      created: t,
      updated: t,
    };
    const limits: { generations?: number; before?: number } = {};
    if (input.generations) limits.generations = input.generations;
    if (input.before) limits.before = input.before;
    if (Object.keys(limits).length) r.limits = limits;
    if (input.question?.trim()) r.question = input.question.trim();
    if (input.ownNote) r.ownNote = input.ownNote;
    const op = { op: "research.add", targets: [r.id, input.focus], summary: `+${r.id} research "${r.name}"${input.suggestion ? ` (suggestion ${input.suggestion})` : ""}` };
    // the new line goes last in the order of work; lines of an older strom without a place get theirs as they stand
    const unplaced = existing.some((x) => x.order === undefined);
    if (!unplaced) {
      r.order = Math.max(0, ...existing.map((x) => x.order ?? 0)) + 1;
      tree.put(r, op);
      return r;
    }
    const placed = workOrder(existing).flatMap((x, i) => (x.order === i + 1 ? [] : [{ ...x, order: i + 1, updated: t }]));
    r.order = existing.length + 1;
    tree.putMany([...placed, r], [], { ...op, targets: [...op.targets, ...placed.map((x) => x.id)] });
    return r;
  });
}

/**
 * The line a new one would repeat: the same person and kind, for a question also the same question (any state). A
 * review (strom review) is not one: it has its own.
 */
export function sameDirection(lines: Research[], focus: string, direction: string, question?: string): Research | undefined {
  if (direction === "person") return undefined;
  const q = question !== undefined ? foldText(question.trim().normalize("NFC")) : "";
  return lines.find((x) => x.focus === focus && x.direction === direction && (direction !== "question" || foldText((x.question ?? "").trim().normalize("NFC")) === q));
}

/** Find the person or family that holds an event; refused where two facts have its number (sharedNumber). */
export function findEventOwner(tree: Tree, eventId: string): { owner: Person | Family; event: Event } {
  const id = eventId.toUpperCase();
  const owners = tree.factOwners(id);
  if (owners.length > 1) throw sharedNumber(tree, id, owners);
  const owner = owners[0] ? tree.get<Person | Family>(owners[0]) : undefined;
  const event = owner?.events.find((e) => e.id === id);
  if (owner && event) return { owner, event };
  throw new UsageError(`no event ${eventId}`, { hint: "event IDs are listed in strom person show <who>" });
}

function replaceEvent(tree: Tree, eventId: string, change: (e: Event) => Event, op: { op: string; summary: (e: Event) => string; reason?: string | undefined }): Event {
  return tree.withTreeLock(() => {
    const { owner, event } = findEventOwner(tree, eventId);
    const next = change(structuredClone(event));
    const updated = { ...owner, events: owner.events.map((e) => (e.id === event.id ? next : e)), updated: now() } as Person | Family;
    tree.put(updated, { op: op.op, targets: [owner.id, event.id], summary: op.summary(next), ...(op.reason ? { reason: op.reason } : {}) });
    // an agent's proposal of the value the fact has now (or of its retraction) holds by itself
    settleProposals(tree, [owner.id]);
    return next;
  });
}

/**
 * A fact taken back (or one of a person or family taken back) is shown nowhere: citing or editing it would write what
 * nobody sees, with a status that says otherwise. The agent adds the fact again instead.
 */
export function notRetracted(tree: Tree, eventId: string, what: "cite" | "edit"): void {
  const { owner, event } = findEventOwner(tree, eventId);
  const gone = event.retracted ? `${event.id} is retracted: ${event.retracted.reason}` : owner.retracted ? `${event.id} belongs to ${owner.id}, which is ${owner.mergedInto ? `merged into ${owner.mergedInto}` : "retracted"}` : undefined;
  if (gone) throw new UsageError(gone, { hint: `nothing to ${what} there: add the fact anew where it belongs (strom event add <who> <KIND> …) and cite that`, code: "event.retracted" });
}

/** Attach a citation to a fact; optionally raise its status. */
/**
 * Cite a fact. A citation the user removed from it (spec 095 K3.2) an agent adds again only with `reason` — why the
 * record belongs to the fact after all — which closes the removal; the person in the terminal always (theirs).
 * Never the main citation (K2.3): a new one stands in the order behind it (core/citeorder.ts).
 */
export function citeEvent(tree: Tree, eventId: string, citation: Citation, status?: string, reason?: string): Event {
  notRetracted(tree, eventId, "cite");
  citableSource(tree, citation.source);
  const newStatus = status === undefined ? undefined : parseStatus(status, "lead");
  const why = reason?.trim();
  const { main: _main, ...plain } = citation;
  return replaceEvent(tree, eventId, (e) => {
    if (e.citations.some((c) => c.source === citation.source && c.locator === citation.locator)) throw new UsageError(`${e.id} already cites ${citation.source} there`);
    if (!why && !tree.personWrites) refuseRemoved(e, citation.source, citation.locator);
    const base = clearRemoved(e, citation.source, why || "cited again by the user", now(), citation.locator ?? "");
    const next = { ...base, citations: [...e.citations, plain] };
    // A record raises a lead to probable; a family tree or a memory does not. A fact the person confirmed against the
    // scan keeps the status they confirmed: only the person changes it (spec 065 K2.3; commands/people.ts refuses a
    // --status of an agent's).
    if (newStatus) next.status = newStatus;
    else if (next.status === "lead" && !(e.confirmed && !tree.personWrites)) next.status = defaultStatus(tree, next.citations);
    checkStatus(tree, next.status, next.citations);
    return next;
  }, { op: "event.cite", summary: (e) => `${e.id} ${e.kind} ← ${citation.source} [${e.status}]` });
}

/** The main citation a fact had before a choice: what `strom event main` answers as `was` (none: none). */
export interface MainWas {
  source: string;
  locator?: string;
}

/**
 * The user's main citation of a fact chosen in the terminal, or cancelled (`source` none) — spec 095 K2, P2. The
 * person's alone (the command refuses an agent): marked as the user's with the time, every other citation of the fact
 * unmarked; the order of the rest is the research's (core/citeorder.ts). `locator` picks one of several citations of
 * the source at the fact. Nothing to change: nothing written (`changed` false).
 */
export function chooseMainCitation(tree: Tree, eventId: string, source: string | undefined, locator?: string, reason?: string): { event: Event; was?: MainWas; changed: boolean } {
  notRetracted(tree, eventId, "edit");
  const { event: before } = findEventOwner(tree, eventId);
  const old = before.citations.find((c) => c.main);
  const was: MainWas | undefined = old ? { source: old.source, ...(old.locator ? { locator: old.locator } : {}) } : undefined;
  const at = (l: string | undefined) => (l ?? "").normalize("NFC").trim();
  let index = -1;
  if (source !== undefined) {
    const of = before.citations.map((c, i) => [c, i] as const).filter(([c]) => c.source === source);
    if (!of.length)
      throw new UsageError(`${before.id} does not cite ${source}`, {
        hint: before.citations.length ? `its citations: ${before.citations.map((c) => `${c.source}${c.locator ? ` (${c.locator})` : ""}`).join(", ")} · strom cite ${before.id} ${source} first` : `strom cite ${before.id} ${source} first`,
        code: "main.notCited",
        params: { fact: before.id, source },
      });
    const picked = locator === undefined ? of : of.filter(([c]) => at(c.locator) === at(locator));
    if (!picked.length)
      throw new UsageError(`${before.id} does not cite ${source} at "${locator}"`, { hint: `its places in ${source}: ${of.map(([c]) => `"${c.locator ?? ""}"`).join(", ")}`, code: "main.notCited", params: { fact: before.id, source } });
    if (picked.length > 1)
      throw new UsageError(`${before.id} cites ${source} at ${picked.length} places: which one?`, { hint: `strom event main ${before.id} ${source} --locator "<where>" — ${picked.map(([c]) => `"${c.locator ?? ""}"`).join(", ")}` });
    index = picked[0]![1];
  }
  const marked = before.citations.filter((c) => c.main);
  if (index < 0 ? !marked.length : marked.length === 1 && before.citations[index]!.main) return { event: before, ...(was ? { was } : {}), changed: false };
  const why = reason?.trim();
  const event = replaceEvent(
    tree,
    eventId,
    (e) => ({ ...e, citations: e.citations.map(({ main: _m, ...c }, i) => (i === index ? { ...c, main: { by: "user" as const, at: now() } } : c)) }),
    {
      op: "event.main",
      summary: (e) => (index < 0 ? `${e.id} has no main citation (chosen in the terminal)` : `${e.id} main citation ${source} (chosen in the terminal)`),
      ...(why ? { reason: why } : {}),
    },
  );
  return { event, ...(was ? { was } : {}), changed: true };
}

/**
 * Cite a person (the name of their identity) or a family itself. A person's name takes the status asked for (`status`,
 * checked as a fact's), else probable where it had none and the record names them (core/namestatus.ts).
 */
export function citeRecord(tree: Tree, id: string, citation: Citation, status?: Status): Person | Family {
  checkCitation(tree, citation);
  return tree.withTreeLock(() => {
    const rec = tree.get<Person | Family>(id);
    // a merged or retracted record is history: a citation on it would be seen nowhere
    if (rec?.mergedInto) throw new UsageError(`${id} was merged into ${rec.mergedInto}`, { hint: `strom cite ${rec.mergedInto} ${citation.source}`, code: "record.merged", params: { id, into: rec.mergedInto } });
    if (rec?.retracted && (rec.type === "person" || rec.type === "family")) throw new UsageError(`${id} is retracted: ${rec.retracted.reason}`, { code: "record.retracted" });
    if (rec?.type === "person") {
      const primary = primaryName(rec);
      refuseConfirmedName(tree, rec, primary, status, citation.source);
      const cited = (n: Name): Name => {
        const citations = withCitation(n.citations, citation, `${id} ${gedcomName(n)}`);
        return withNameStatus({ ...n, citations }, nameStatusAfter(tree, n, citations, citation, status));
      };
      const names = rec.names.map((n) => (n === primary ? cited(n) : n));
      const after = primaryName({ ...rec, names });
      const updated: Person = { ...rec, names, updated: now() };
      tree.put(updated, { op: "person.cite", targets: [id], summary: `${id} ${gedcomName(primary)} ← ${citation.source}${after.status !== primary.status ? ` [${after.status ?? "no status"}]` : ""}` });
      return updated;
    }
    if (rec?.type === "family") {
      const updated: Family = { ...rec, citations: withCitation(rec.citations, citation, id), updated: now() };
      tree.put(updated, { op: "family.cite", targets: [id], summary: `${id} ← ${citation.source}` });
      return updated;
    }
    throw new UsageError(`no person or family ${id}`, { code: "record.none", params: { kind: "person or family", id: id } });
  });
}

export interface NameInput {
  name: string;
  kind?: string | undefined;
  citation?: Citation | undefined;
  /** Show the person by this name now (the mark Name.primary): their identity stays the name it was. */
  primary?: boolean | undefined;
  /** Their name from now on, in front: the name of their identity (primaryName) — a correction the user made in the Strom app. */
  first?: boolean | undefined;
  /** Another form beside the name the person is shown by, never in its place (a name a sync adds). */
  other?: boolean | undefined;
  /** The titles of the name: before it ("Ing.") and after it ("ml."); "" takes one off. */
  prefix?: string | undefined;
  suffix?: string | undefined;
  /** Where a new name comes from (core/origin.ts): the person's own — origin user. */
  origin?: Name["origin"] | undefined;
  /** Never a name of the user's completed in its place (an agent's: core/origin.ts) — the full one goes beside it. */
  keepUsers?: boolean | undefined;
  /** How sure the name is (spec 066 P5): with the citation, checked as a fact's (core/namestatus.ts). */
  status?: Status | undefined;
}

/**
 * Another name of a person: the birth surname a record reveals, a married
 * name, a spelling of another record. The same name again only adds its
 * citation. A name whose surname was unknown gives way to the full one.
 */
export function addName(tree: Tree, id: string, input: NameInput): { person: Person; name: Name } {
  const name: Name = parseName(input.name);
  if (!name.given && !name.surname) throw new UsageError("the name is empty");
  checkGiven(name);
  if (input.kind !== undefined) {
    if (!NAME_KINDS.includes(input.kind as Name["kind"] & string)) throw new UsageError(`invalid --kind "${input.kind}"`, { hint: NAME_KINDS.join(", ") });
    name.kind = input.kind as Name["kind"];
  }
  if (input.first && name.kind && name.kind !== "birth") throw new UsageError(`a person's identity is a birth name, not a ${name.kind} one`);
  if (input.citation) checkCitation(tree, input.citation);
  if (input.status && !input.citation) throw new UsageError("a status of a name needs the record that names the person", { hint: `strom name add ${id} "${gedcomName(name)}" --cite S… --status ${input.status}` });
  return tree.withTreeLock(() => {
    const p = requirePerson(tree, id);
    const i = p.names.findIndex((n) => sameName(n, name));
    if (i >= 0) refuseConfirmedName(tree, p, p.names[i]!, input.status, input.citation?.source ?? "S…");
    let names: Name[];
    let added: Name;
    let completes = false;
    if (i >= 0) {
      // The same words: one name — the record adds its citation, --kind says what kind of name it is.
      const cur = p.names[i]!;
      const rekind = name.kind !== undefined && name.kind !== cur.kind;
      const retitled = withTitles(cur, input.prefix, input.suffix);
      const titles = retitled.prefix !== cur.prefix || retitled.suffix !== cur.suffix;
      const marks = !!input.primary && !cur.primary;
      if (!input.citation && !marks && !input.first && !rekind && !titles)
        throw new UsageError(input.primary ? `${id} is shown by ${gedcomName(cur)} already` : `${id} already has the name ${gedcomName(name)}`, { hint: `cite it: strom name add ${id} "${gedcomName(name)}" --cite S…` });
      added = { ...retitled, ...(rekind ? { kind: name.kind } : {}), ...(input.primary ? { primary: true as const } : {}), ...(input.citation ? { citations: withCitation(cur.citations, input.citation, `${id} ${gedcomName(name)}`) } : {}) };
      if (input.citation) added = withNameStatus(added, nameStatusAfter(tree, cur, added.citations!, input.citation, input.status));
      names = p.names.map((n, j) => (j === i ? added : n));
      if (input.first) names = [added, ...names.filter((n) => n !== added)];
    } else {
      const titled = withTitles(name, input.prefix || undefined, input.suffix || undefined);
      added = input.citation ? { ...titled, citations: [input.citation] } : titled;
      if (input.origin) added = { ...added, origin: input.origin };
      if (input.citation) added = withNameStatus(added, nameStatusAfter(tree, added, added.citations!, input.citation, input.status));
      const primary = primaryName(p);
      const plain = !name.kind || name.kind === "birth";
      // "Markéta" of the family memory is "Markéta /Růžičková/" of the register: one name, now complete.
      completes = Boolean(!input.other && plain && !primary.surname && name.surname && foldText(primary.given) === foldText(name.given) && !primary.citations?.length && !(input.keepUsers && primary.origin?.by === "user"));
      // the name completed was the one the person is shown by: the full one is
      if (input.primary || (completes && primary.primary)) added = { ...added, primary: true };
      const rest = completes ? p.names.filter((n) => n !== primary) : p.names;
      names = !input.other && (input.first || (plain && !primary.surname && name.surname)) ? [added, ...rest] : [...rest, added];
    }
    // one name the person is shown by: the one marked now
    if (added.primary) names = names.map((n) => (n === added || !n.primary ? n : withoutMark(n)));
    const updated: Person = { ...p, names, updated: now() };
    tree.put(updated, {
      op: "person.name",
      targets: [id],
      summary: `${id} name ${gedcomTitledName(added)}${added.kind ? ` (${added.kind})` : ""}${input.citation ? ` ← ${input.citation.source}` : ""}${input.primary ? "; shown by it" : ""}`,
      ...(completes ? { reason: `the name without a surname is completed: ${gedcomName(added)}` } : {}),
    });
    return { person: updated, name: added };
  });
}

/**
 * Show a person by one of their names (the mark Name.primary: a divorced woman back at her birth surname, spec 024),
 * without adding it again — or, with no name, by the name of their identity again (the mark taken off). The user's
 * choice: never told from a record, never needs one.
 */
export function markPrimaryName(tree: Tree, id: string, text: string | undefined, reason?: string, mark?: (name: Name) => Name, both?: boolean): { person: Person; name: Name; was?: Name } {
  const wanted = text === undefined ? undefined : parseName(text);
  if (wanted && !wanted.given && !wanted.surname) throw new UsageError("the name is empty");
  if (both && !wanted) throw new UsageError("both surnames need the name after the marriage", { hint: `strom name primary ${id} "<Given /Married surname/>" --both` });
  return tree.withTreeLock(() => {
    const p = requirePerson(tree, id);
    const was = p.names.find((n) => n.primary);
    let name: Name;
    if (wanted) {
      const found = p.names.find((n) => sameName(n, wanted));
      if (!found) {
        const gone = p.retractedNames?.find((n) => sameName(n, wanted));
        if (gone) throw new UsageError(`the name ${gedcomName(gone)} of ${id} was retracted: ${gone.retracted.reason}`, { hint: `right after all: strom name restore ${id} "${gedcomName(gone)}" --reason "…"`, code: "name.retracted", params: { name: gedcomName(gone), id, reason: gone.retracted.reason } });
        throw new UsageError(`${id} has no name ${gedcomName(wanted)}`, { hint: `its names: ${p.names.map((n) => `"${gedcomName(n)}"`).join(", ")} · a new one: strom name add ${id} "${gedcomName(wanted)}" --primary`, code: "name.none" });
      }
      // both surnames (spec 192): the name after a marriage, then the birth surname — of a name after a marriage alone
      if (both && (found.kind !== "married" || found === primaryName(p) || !primaryName(p).surname.trim()))
        throw new UsageError(`both surnames are a name after a marriage (--kind married) with the birth surname after it: ${gedcomName(found)} is not one`, { hint: `its names: ${p.names.map((n) => `"${gedcomName(n)}"${n.kind ? ` (${n.kind})` : ""}`).join(", ")}` });
      if (found.primary && !!found.both === !!both) throw new UsageError(`${id} is shown by ${gedcomName(found)}${both ? " with both surnames" : ""} already`, { hint: `back to the name of their identity: strom name primary ${id} --clear` });
      const marked: Name = both ? { ...found, primary: true, both: true } : { ...withoutMark(found), primary: true };
      name = mark ? mark(marked) : marked;
      const names = p.names.map((n) => (n === found ? name : n.primary ? withoutMark(n) : n));
      const updated: Person = { ...p, names, updated: now() };
      const shown = both ? ` (both surnames: ${gedcomName(shownName(updated))})` : "";
      tree.put(updated, { op: "name.primary", targets: [id], summary: `${id} shown by ${gedcomName(name)}${shown}${was ? ` (was ${gedcomName(was)}${was.both ? " with both surnames" : ""})` : ""}`, ...(reason?.trim() ? { reason: reason.trim() } : {}) });
      settleProposals(tree, [id]);
      return { person: updated, name, ...(was ? { was } : {}) };
    }
    if (!was) throw new UsageError(`no name of ${id} is marked: shown by ${gedcomName(primaryName(p))}`, { hint: `strom name primary ${id} "<Given /Surname/>"` });
    const updated: Person = { ...p, names: p.names.map((n) => (n === was ? withoutMark(n) : n)), updated: now() };
    name = primaryName(updated);
    tree.put(updated, { op: "name.primary", targets: [id], summary: `${id} shown by ${gedcomName(name)} again (the mark of ${gedcomName(was)} taken off)`, ...(reason?.trim() ? { reason: reason.trim() } : {}) });
    settleProposals(tree, [id]);
    return { person: updated, name, was };
  });
}

export interface PersonEdit {
  sex?: string | undefined;
  /** Corrected spelling of the name the person is shown by. */
  name?: string | undefined;
  /** The titles of the name the person is shown by: before it ("Ing."), after it ("ml."); "" takes one off. */
  prefix?: string | undefined;
  suffix?: string | undefined;
  /** What the change makes of where the values came from (core/origin.ts): the person before and after, the one written. */
  mark?: ((before: Person, next: Person) => Person) | undefined;
}

/** Change a person's sex or correct the spelling of their name — with a reason, unless an unknown sex is filled in. */
export function editPerson(tree: Tree, id: string, edit: PersonEdit, reason?: string): Person {
  const sex = edit.sex === undefined ? undefined : parseSex(edit.sex);
  const name = edit.name === undefined ? undefined : parseName(edit.name);
  if (name && !name.given && !name.surname) throw new UsageError("the name is empty");
  if (name) checkGiven(name);
  const titles = edit.prefix !== undefined || edit.suffix !== undefined;
  if (titles) withTitles({ given: "", surname: "" }, edit.prefix, edit.suffix);
  if (sex === undefined && !name && !titles) throw new UsageError("nothing to change", { hint: `strom person edit ${id} --sex M|F · --name "<Given /Surname/>" · --prefix "<title>" · --suffix "<title>"` });
  return tree.withTreeLock(() => {
    const p = requirePerson(tree, id);
    const primary = primaryName(p);
    const retitled = withTitles(primary, edit.prefix, edit.suffix);
    // a title the name had, changed or taken off (one it lacked, added, is no change)
    const titleChanged = (["prefix", "suffix"] as const).some((k) => primary[k] !== undefined && primary[k] !== retitled[k]);
    // Filling in an unknown sex is no change; another sex or another name is.
    const overwrites = (sex !== undefined && p.sex !== "U" && p.sex !== sex) || name || titleChanged;
    if (overwrites && !reason?.trim()) throw new UsageError("changing a name, its title or a known sex needs --reason", { hint: 'e.g. --reason "misread: the register has Novák, not Nowak"', code: "person.needs-reason" });
    const names = p.names.map((n) => (n !== primary ? n : name ? { ...retitled, given: name.given, surname: name.surname } : retitled));
    const changed: Person = { ...p, ...(sex !== undefined ? { sex } : {}), names, updated: now() };
    const updated = edit.mark ? edit.mark(p, changed) : changed;
    const what = [
      sex !== undefined ? `sex ${sex}` : "",
      name ? `name ${gedcomName(name)}` : "",
      edit.prefix !== undefined ? `title before the name ${retitled.prefix ? `"${retitled.prefix}"` : "taken off"}` : "",
      edit.suffix !== undefined ? `title after the name ${retitled.suffix ? `"${retitled.suffix}"` : "taken off"}` : "",
    ].filter(Boolean).join(", ");
    // its couples keep the sides their files wrote (U01-e): written before the person, read with the sex as it was
    const sides = sex !== undefined && sex !== p.sex ? keepSides(tree, p, updated) : [];
    tree.put(updated, { op: "person.edit", targets: [id], summary: `${id} ${what}`, ...(reason ? { reason } : {}) });
    for (const { next } of sides)
      tree.put({ ...next, updated: now() }, { op: "family.edit", targets: [next.id], summary: next.husb ? `${next.id} ${next.husb} kept as HUSB (the sex of ${id} changed)` : `${next.id} sides by sex again`, ...(reason ? { reason } : {}) });
    // an agent's proposal of the name or the sex the person has now holds by itself
    settleProposals(tree, [id]);
    return updated;
  });
}

export interface EventEdit {
  date?: string | undefined;
  place?: string | undefined;
  house?: string | undefined;
  cause?: string | undefined;
  value?: string | undefined;
  label?: string | undefined;
  status?: string | undefined;
  note?: string | undefined;
  /** A person's age as the record gives it. */
  age?: string | undefined;
  /** Partners' ages at a family event: person ID → age. */
  ages?: Record<string, string> | undefined;
  /** People the record names in a role (added to those known). */
  participants?: Participant[] | undefined;
  /** Participants recorded wrongly (a godparent entered as a witness, a misread name): taken off. */
  drop?: Participant[] | undefined;
  /** What the change makes of where the values came from (core/origin.ts): the fact before and after, the fact written. */
  mark?: ((before: Event, next: Event) => Event) | undefined;
}

/**
 * Change a fact, or add what another record says about it (ages, the house,
 * godparents, witnesses). Filling in what was unknown is free; changing what
 * was known — or the status — needs a reason.
 */
export function editEvent(tree: Tree, eventId: string, edit: EventEdit, reason?: string): Event {
  // an empty date takes it away (a fact corrected to one without a day: an occupation)
  const date = edit.date === undefined ? undefined : edit.date.trim() ? parseDate(edit.date) : "";
  // an empty age takes it away
  const age = edit.age === undefined ? undefined : edit.age.trim() ? parseAge(edit.age) : "";
  // an empty age of a partner takes it away
  const ages = edit.ages ? Object.fromEntries(Object.entries(edit.ages).map(([who, a]) => [who, a.trim() ? parseAge(a, who) : ""])) : undefined;
  return replaceEvent(tree, eventId, (e) => {
    const changed: string[] = [];
    const set = <K extends "date" | "place" | "house" | "cause" | "value" | "label" | "age">(k: K, v: string | undefined) => {
      if (v === undefined) return;
      const nv = v.trim();
      if (e[k] !== undefined && e[k] !== nv) changed.push(k);
      if (nv) next[k] = nv;
      else delete next[k];
    };
    const next: Event = { ...e };
    set("date", date);
    set("place", edit.place);
    set("house", edit.house);
    set("cause", edit.cause);
    set("value", edit.value);
    set("label", edit.label);
    if (age !== undefined) {
      if (typeOfId(findEventOwner(tree, e.id).owner.id) === "family") throw new UsageError("a family event has the age of each partner", { hint: "--age husband:25 --age wife:22" });
      set("age", age);
    }
    if (ages) {
      for (const [who, a] of Object.entries(ages)) if (e.ages?.[who] !== undefined && e.ages[who] !== a) changed.push(`age of ${who}`);
      const merged = Object.fromEntries(Object.entries({ ...e.ages, ...ages }).filter(([, a]) => a));
      if (Object.keys(merged).length) next.ages = merged;
      else delete next.ages;
    }
    const key = (p: Participant) => `${p.role}|${p.person ?? foldText(p.name ?? "")}`;
    if (edit.drop?.length) {
      // taken off by its role and its name — the note it has need not be said; a name written whole with its parentheses
      // ("Jan Novák (farmer)", as older strom kept it) is found as it is too
      const whole = (p: Participant) => foldText(`${p.name ?? ""}${p.note ? ` (${p.note})` : ""}`);
      const hits = (d: Participant) => (p: Participant) => p.role === d.role && (d.person ? p.person === d.person : !!p.name && (foldText(p.name) === foldText(d.name ?? "") || foldText(p.name) === whole(d)));
      for (const d of edit.drop)
        if (!(e.participants ?? []).some(hits(d)))
          throw new UsageError(`${e.id} has no ${d.role} ${d.person ?? d.name}`, { hint: `its participants: ${(e.participants ?? []).map((p) => `${p.role}:${p.person ?? p.name}`).join(", ") || "none"}` });
      next.participants = (e.participants ?? []).filter((p) => !edit.drop!.some((d) => hits(d)(p)));
      if (!next.participants.length) delete next.participants;
      changed.push("participants");
    }
    if (edit.participants?.length) {
      const known = new Set((next.participants ?? []).map(key));
      next.participants = [...(next.participants ?? []), ...edit.participants.filter((p) => !known.has(key(p)))];
    }
    if (edit.note !== undefined) next.note = makeNote(tree, edit.note).text;
    if (edit.status !== undefined) {
      next.status = parseStatus(edit.status, e.status);
      if (next.status !== e.status) changed.push("status");
      checkStatus(tree, next.status, next.citations);
    }
    if (changed.length && !reason?.trim())
      throw new UsageError(`changing the ${changed.join(", ")} of ${e.id} needs --reason`, {
        hint: 'e.g. --reason "record S0012 gives 1811, not 1813"',
        // the options that change it, the same words in every language
        code: "event.needs-reason",
        params: { id: e.id, fields: [...new Set(changed.map((c) => (c.startsWith("age") ? "--age" : c === "participants" ? "--without" : `--${c}`)))].join(", ") },
      });
    return edit.mark ? edit.mark(e, next) : next;
  }, { op: "event.edit", summary: (e) => `${e.id} ${e.kind} edited`, reason });
}

/** Withdraw a fact without deleting it. */
export function retractEvent(tree: Tree, eventId: string, reason: string): Event {
  if (!reason?.trim()) throw new UsageError("retracting needs --reason", { code: "retract.needs-reason" });
  return replaceEvent(tree, eventId, (e) => ({ ...e, status: "retracted", retracted: { at: now(), reason: reason.trim() } }), {
    op: "event.retract",
    summary: (e) => `${e.id} ${e.kind} retracted`,
    reason,
  });
}

/**
 * A person who turned out not to exist (a misreading, a wrong link): kept,
 * retracted with the reason; no longer anyone's parent, child or partner in
 * the listings and the GEDCOM. A duplicate is merged instead.
 */
export function retractPerson(tree: Tree, id: string, reason: string): Person {
  if (!reason?.trim()) throw new UsageError("retracting needs --reason", { hint: 'e.g. --reason "misread: the entry names Anna, not Anton"', code: "retract.needs-reason" });
  return tree.withTreeLock(() => {
    const p = requirePerson(tree, id);
    if (p.retracted) throw new UsageError(`${id} is already retracted`);
    const focus = tree.list<{ id: string; focus?: string } & AnyRecord>("research").find((r) => r.focus === id);
    if (focus) throw new UsageError(`${id} is the focus of ${focus.id}`, { hint: "a research needs its person" });
    const updated: Person = { ...p, retracted: { at: now(), reason: reason.trim() }, updated: now() };
    tree.put(updated, { op: "person.retract", targets: [id], summary: `${id} ${gedcomName(primaryName(p))} retracted`, reason: reason.trim() });
    return updated;
  });
}

// ── merging duplicates ─────────────────────────────────────────────────────

/** `value` with every reference `from` replaced by `to` (a list keeps it once). */
function replaceId(value: unknown, from: string, to: string): unknown {
  if (value === from) return to;
  if (Array.isArray(value)) {
    const out = value.map((v) => replaceId(v, from, to));
    return value.includes(from) ? [...new Set(out)] : out;
  }
  if (value && typeof value === "object") {
    // a map keyed by the ID (an event's ages, a child's relations to each partner): the key follows; one the record
    // already has under the other ID stays
    const entries = Object.entries(value);
    const keyed = entries.some(([k]) => k === to);
    // the IDs a record had in a family tree (spec 066 K3.2) and its references to other files (refs: a REFN, a file's
    // xref) are that file's words, never the research's references (an xref P0003 of another file is no person of
    // ours): kept as they are — only a person or a family is merged; so is the Strom app's ID of a shared event (its
    // own letters and digits, which may look like one of ours)
    return Object.fromEntries(entries.filter(([k]) => !(k === from && keyed)).map(([k, v]) => [k === from ? to : k, k === "originalIds" || k === "refs" || k === "share" ? v : replaceId(v, from, to)]));
  }
  return value;
}

/** Point every other record that names `from` at `to`: tasks, hypotheses, researches, participants, families. */
function repoint(tree: Tree, from: string, to: string, skip: Set<string>, op: { op: string; reason: string }): number {
  let n = 0;
  for (const type of Object.keys(RECORD_TYPES) as RecordType[]) {
    for (const rec of tree.list<AnyRecord>(type)) {
      // a merged or retracted record is history: it keeps what it said
      if (skip.has(rec.id) || rec.retracted) continue;
      const text = JSON.stringify(rec);
      if (!text.includes(`"${from}"`)) continue;
      const next = replaceId(rec, from, to) as AnyRecord;
      if (JSON.stringify(next) === text) continue;
      if (next.type === "family") {
        // the same child twice: the first link (with its relation) stays
        const seen = new Set<string>();
        next.children = next.children.filter((c) => !seen.has(c.person) && seen.add(c.person));
      }
      tree.put({ ...next, updated: now() } as AnyRecord, { op: op.op, targets: [rec.id, from, to], summary: `${rec.id}: ${from} → ${to}`, reason: op.reason });
      n++;
    }
  }
  return n;
}

/**
 * Two records of one person: everything of `other` goes to `keep` (names,
 * facts, notes, families, every reference); `other` stays, retracted, as
 * "merged into". Different birth parents or sexes are refused.
 */
export function mergePersons(tree: Tree, keepId: string, otherId: string, reason: string): { person: Person; repointed: number } {
  if (!reason?.trim()) throw new UsageError("merging needs --reason", { hint: 'e.g. --reason "same baptism entry: B0003:114"', code: "merge.needs-reason" });
  if (keepId === otherId) throw new UsageError("that is the same person");
  return tree.withTreeLock(() => {
    const keep = requirePerson(tree, keepId);
    const other = requirePerson(tree, otherId);
    if (keep.retracted || other.retracted) throw new UsageError(`${keep.retracted ? keepId : otherId} is retracted`);
    if (keep.sex !== "U" && other.sex !== "U" && keep.sex !== other.sex) throw new UsageError(`${keepId} is ${keep.sex}, ${otherId} is ${other.sex}`, { hint: "correct the wrong one first: strom person edit … --sex … --reason …" });
    const together = familiesAsPartner(tree, keepId).find((f) => f.partners.includes(otherId));
    if (together) throw new UsageError(`${keepId} and ${otherId} are the partners of ${together.id}`);
    // one person would be their own parent or ancestor
    for (const [anc, of] of [[keepId, otherId], [otherId, keepId]] as const)
      if (isAncestorOf(tree, anc, of))
        throw new UsageError(`${anc} is a parent or ancestor of ${of}: as one person they would be their own ancestor`, {
          hint: `they are not one person; a family link made by mistake goes first: strom family edit <F…> --remove <who> --reason "…"`,
          code: "merge.own-ancestor",
        });
    const birth = (id: string) => familiesAsChild(tree, id).find((f) => isBirthFamily(f, id));
    const kb = birth(keepId);
    const ob = birth(otherId);
    if (kb && ob && kb.id !== ob.id)
      throw new UsageError(`${keepId} and ${otherId} have different birth parents (${kb.id}, ${ob.id})`, {
        hint: `if they are the same parents, merge the families first: strom family merge ${kb.id} ${ob.id} --reason "…"`,
      });
    // names: the other's variants join; the same name brings its citations, and how sure they make it where the kept one
    // says nothing — never the person's own name (namestatus.ts usersName; K081)
    const names = keep.names.map((n) => {
      const same = other.names.find((o) => sameName(o, n));
      const cites = [...(n.citations ?? []), ...(same?.citations ?? []).filter((c) => !(n.citations ?? []).some((x) => x.source === c.source && x.locator === c.locator))];
      // the other shown by this same name, the kept one by none marked: shown by it
      // (with its both surnames, spec 192)
      const mark = same?.primary && !keep.names.some((k) => k.primary) ? { primary: true as const, ...(same.both ? { both: true as const } : {}) } : {};
      const own = withNameStatus(n, n.status ?? (usersName(n) || !same?.citations?.length ? undefined : same.status));
      return cites.length ? { ...own, ...mark, citations: cites } : { ...own, ...mark };
    });
    // a name the person's research took back stays taken back (the other's retracted come along, for the history)
    const retractedNames = [...(keep.retractedNames ?? []), ...(other.retractedNames ?? [])];
    for (const o of other.names) if (!names.some((n) => sameName(n, o)) && !retractedNames.some((n) => sameName(n, o))) names.push(o);
    // the name they are shown by: the kept person's, else the other's — one
    const marked = names.find((n) => n.primary);
    for (let i = 0; i < names.length; i++) if (names[i]!.primary && names[i] !== marked) names[i] = withoutMark(names[i]!);
    const retractedNotes = [...(keep.retractedNotes ?? []), ...(other.retractedNotes ?? [])];
    const refs = [...(keep.refs ?? []), ...(other.refs ?? []).filter((r) => !(keep.refs ?? []).some((k) => k.system === r.system && k.id === r.id))];
    // the IDs of family trees: both records', the other's as not come of its import (its values are the kept one's now)
    const originalIds = joinIds(keep.originalIds, mergedAway(other.originalIds)).list;
    // the contact (spec 134 U11): both persons' e-mails, each once
    const emails = joinEmails(keep.contact?.emails, other.contact?.emails);
    const why = reason.trim();
    const merged: Person = {
      ...keep,
      ...(emails.length ? { contact: { ...keep.contact, emails } } : {}),
      names,
      sex: keep.sex === "U" ? other.sex : keep.sex,
      events: [...keep.events, ...other.events],
      notes: [...keep.notes, ...other.notes],
      ...(retractedNames.length ? { retractedNames } : {}),
      ...(retractedNotes.length ? { retractedNotes } : {}),
      ...(refs.length ? { refs } : {}),
      ...(originalIds.length ? { originalIds } : {}),
      updated: now(),
    };
    tree.put(merged, {
      op: "person.merge",
      targets: [keepId, otherId, ...other.events.map((e) => e.id)],
      summary: `${otherId} merged into ${keepId}: ${other.events.length} fact(s), ${other.names.length} name(s)`,
      reason: why,
    }, otherId);
    const stub: Person = { ...other, events: [], retracted: { at: now(), reason: `merged into ${keepId}: ${why}` }, mergedInto: keepId, updated: now() };
    tree.put(stub, { op: "person.merge", targets: [otherId, keepId], summary: `${otherId} → ${keepId}`, reason: why });
    const repointed = repoint(tree, otherId, keepId, new Set([keepId, otherId]), { op: "person.merge", reason: why });
    return { person: merged, repointed };
  });
}

/** Two records of one family (the same couple): partners, children, facts and citations go to `keep`. */
export function mergeFamilies(tree: Tree, keepId: string, otherId: string, reason: string): { family: Family; repointed: number } {
  if (!reason?.trim()) throw new UsageError("merging needs --reason", { hint: 'e.g. --reason "the same couple: Jan Novák and Marie Svobodová"', code: "merge.needs-reason" });
  if (keepId === otherId) throw new UsageError("that is the same family");
  return tree.withTreeLock(() => {
    const get = (id: string) => {
      const f = tree.get<Family>(id);
      if (!f || f.type !== "family") throw new UsageError(`no family ${id}`, { code: "record.none", params: { kind: "family", id: id } });
      if (f.retracted) throw new UsageError(`${id} is retracted`);
      return f;
    };
    const keep = get(keepId);
    const other = get(otherId);
    const partners = [...new Set([...keep.partners, ...other.partners])];
    if (partners.length > 2)
      throw new UsageError(`${keepId} and ${otherId} are different couples (${partners.join(", ")})`, { hint: "if a partner is recorded twice, merge those persons first: strom person merge …" });
    const children = [...keep.children, ...other.children.filter((c) => !keep.children.some((k) => k.person === c.person))];
    // a partner of one the child of the other, or a parent link that closes a circle: no longer one person's family
    for (const c of children) {
      const own = (keep.children.some((k) => k.person === c.person) ? keep : other).partners;
      const circle = closesCircle(tree, partners.filter((p) => !own.includes(p)), c.person);
      if (circle)
        throw new UsageError(`merged, ${circle} would be a parent of ${c.person} and their own ancestor`, { hint: `these are not one family: strom family show ${keepId} · strom family show ${otherId}`, code: "merge.own-ancestor" });
    }
    const citations = [...(keep.citations ?? []), ...(other.citations ?? []).filter((c) => !(keep.citations ?? []).some((x) => x.source === c.source && x.locator === c.locator))];
    const refs = [...(keep.refs ?? []), ...(other.refs ?? []).filter((r) => !(keep.refs ?? []).some((k) => k.system === r.system && k.id === r.id))];
    const originalIds = joinIds(keep.originalIds, mergedAway(other.originalIds)).list;
    const why = reason.trim();
    const merged: Family = {
      ...keep,
      partners,
      children,
      events: [...keep.events, ...other.events],
      ...(citations.length ? { citations } : {}),
      notes: [...keep.notes, ...other.notes],
      ...(refs.length ? { refs } : {}),
      ...(originalIds.length ? { originalIds } : {}),
      updated: now(),
    };
    tree.put(merged, {
      op: "family.merge",
      targets: [keepId, otherId, ...partners, ...children.map((c) => c.person)],
      summary: `${otherId} merged into ${keepId}: ${other.children.length} child link(s), ${other.events.length} fact(s)`,
      reason: why,
    }, otherId);
    const stub: Family = { ...other, events: [], retracted: { at: now(), reason: `merged into ${keepId}: ${why}` }, mergedInto: keepId, updated: now() };
    tree.put(stub, { op: "family.merge", targets: [otherId, keepId], summary: `${otherId} → ${keepId}`, reason: why });
    const repointed = repoint(tree, otherId, keepId, new Set([keepId, otherId]), { op: "family.merge", reason: why });
    return { family: merged, repointed };
  });
}

// ── stories ────────────────────────────────────────────────────────────────

export interface StoryInput {
  text: string;
  title?: string | undefined;
  facts?: string[] | undefined;
  /** The sources of the background of place and time (S…). */
  sources?: string[] | undefined;
  /** The events of the history of the places it tells (checked by the caller: core/pastevents.ts checkStoryHistory). */
  history?: string[] | undefined;
  note?: string | undefined;
  final?: boolean | undefined;
  /** What it leaves out on purpose of the version before it, each with the reason (E…, S… or a link). */
  drop?: { ref: string; why: string }[] | undefined;
}

/**
 * Write (or rewrite) the story of a person or a couple. The facts it leans on must exist. A story the user approved is
 * locked: written again, the new version waits beside it for their approval (story.draft) — unless they approve it now
 * (final).
 */
export function setStory(tree: Tree, id: string, input: StoryInput): Person | Family {
  const text = input.text.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  if (!text) throw new UsageError("the story is empty");
  const facts = [...new Set((input.facts ?? []).map((f) => f.trim().toUpperCase()))];
  for (const f of facts) findEventOwner(tree, f);
  const sources = [...new Set((input.sources ?? []).map((s) => s.trim().toUpperCase()))];
  for (const s of sources) {
    if (tree.get<Source>(s)?.type !== "source") throw new UsageError(`no source ${s}`, { hint: "the background of place and time is recorded first: strom source add … --kind book|newspaper|web", code: "story.no-source", params: { kind: "source", id: s } });
    citableSource(tree, s);
  }
  // a source the person deleted is named by no new story (spec 117 R3): its ID in the text is refused as a citation is
  for (const s of sourcesNamed(tree, [input.title, text, input.note].filter(Boolean).join("\n")))
    if (tree.get<Source>(s)?.retracted?.reason === "deleted") citableSource(tree, s);
  return tree.withTreeLock(() => {
    const rec = tree.get<Person | Family>(id);
    if (!rec || (rec.type !== "person" && rec.type !== "family")) throw new UsageError(`no person or family ${id}`, { code: "record.none", params: { kind: "person or family", id: id } });
    if (rec.mergedInto) throw new UsageError(`${id} was merged into ${rec.mergedInto}`);
    const version: StoryDraft = {
      ...(input.title?.trim() ? { title: input.title.trim() } : {}),
      text,
      facts,
      ...(sources.length ? { sources } : {}),
      ...(input.history?.length ? { history: [...new Set(input.history)] } : {}),
      ...(input.note?.trim() ? { note: input.note.trim() } : {}),
      at: now(),
      by: tree.actor,
    };
    // Written again: what the version before had stays, or goes on purpose with its reason — never without a word.
    const drop = dropsOf(input.drop, facts, sources);
    const before = latestVersion(rec.story);
    if (before) {
      const lost = storyLosses(tree, before, version, drop.map((d) => d.ref));
      if (lost.length) throw storyLossError(id, lost);
      const had = new Set([...before.facts, ...storySources(tree, before).map((x) => x.id), ...sourcesNamed(tree, [before.title, before.text, before.note].filter(Boolean).join("\n")), ...linksIn([before.title, before.text, before.note].filter(Boolean).join("\n")).map(linkKey)]);
      const meant = drop.filter((d) => had.has(/^https?:/iu.test(d.ref) ? linkKey(d.ref) : d.ref));
      if (meant.length) version.dropped = meant;
    }
    const words = text.split(/\s+/).length;
    const left = version.dropped?.length ? `; left out on purpose: ${version.dropped.map((d) => d.ref).join(", ")}` : "";
    const reason = version.dropped?.map((d) => `${d.ref}: ${d.why}`).join("; ");
    if (rec.story?.status === "final" && !input.final) {
      const updated = { ...rec, story: { ...rec.story, draft: version }, updated: now() } as Person | Family;
      tree.put(updated, { op: "story.set", targets: [id], summary: `${id} story: a new version (${words} words) waits for the user's approval; the approved one stays${left}`, ...(reason ? { reason } : {}) });
      return updated;
    }
    const story: Story = { ...version, status: input.final ? "final" : "draft" };
    const updated = { ...rec, story, updated: now() } as Person | Family;
    tree.put(updated, { op: "story.set", targets: [id], summary: `${id} story${rec.story ? " rewritten" : ""}: ${words} words, ${story.status}${left}`, ...(reason ? { reason } : {}) });
    return updated;
  });
}

/** The --drop of a story: each a fact, a source or a link with a reason — never one the new version keeps. */
function dropsOf(given: StoryInput["drop"], facts: string[], sources: string[]): { ref: string; why: string }[] {
  const out = new Map<string, { ref: string; why: string }>();
  for (const d of given ?? []) {
    const link = /^https?:/iu.test(d.ref);
    const ref = link ? d.ref.trim() : d.ref.trim().toUpperCase();
    if (!ref || !d.why.trim())
      throw new UsageError(`--drop needs what and why: "${d.ref}"`, { hint: '--drop "E0012 told in the couple\'s story" (a fact E…, a source S… or a link, then the reason)', code: "story.drop" });
    if (!link && !/^[ES]\d+$/u.test(ref)) throw new UsageError(`--drop takes a fact (E…), a source (S…) or a link: "${d.ref}"`, { hint: '--drop "S0003 the page says nothing of him"', code: "story.drop" });
    if (facts.includes(ref) || sources.includes(ref)) throw new UsageError(`${ref} is both kept (--fact/--source) and left out (--drop)`, { hint: "say one of them", code: "story.drop" });
    out.set(link ? linkKey(ref) : ref, { ref, why: d.why.trim() });
  }
  return [...out.values()];
}

/** The story written again would lose what the version before had: what, and how to keep it or leave it out. */
function storyLossError(id: string, lost: StoryLoss[]): UsageError {
  const kinds = { fact: "a fact", source: "a source", link: "a link" } as const;
  return new UsageError(
    `the story of ${id} had what this version leaves out — keep it, or leave it out on purpose with the reason:\n` +
      lost.map((l) => `  ${l.what} (${kinds[l.kind]}) → ${l.keep}`).join("\n"),
    {
      hint: `strom story show ${id} shows the version before; leave one out: --drop "<E…|S…|link> <why>" (repeatable; the reason is kept with the story)`,
      code: "story.loses",
      details: { lost: lost.map((l) => ({ ref: l.ref, kind: l.kind, what: l.what })) },
    },
  );
}

/** The new version of an approved story is not wanted: it goes, the approved story stays (the history keeps it). */
export function discardStoryDraft(tree: Tree, id: string): Person | Family | House {
  return tree.withTreeLock(() => {
    const rec = tree.get<Person | Family | House>(id);
    if (!rec || (rec.type !== "person" && rec.type !== "family" && rec.type !== "house")) throw new UsageError(`no person, family or house ${id}`, { code: "record.none", params: { kind: "person, family or house", id: id } });
    if (!rec.story?.draft) throw new UsageError(`${id} has no new version of its story waiting`, { hint: `strom story show ${id}` });
    const { draft: _gone, ...story } = rec.story;
    const updated = { ...rec, story, updated: now() } as Person | Family | House;
    tree.put(updated, { op: "story.discard", targets: [id], summary: `${id} story: the new version discarded, the approved one stays` });
    return updated;
  });
}

/**
 * The user took the story off (spec 195: in the Strom app, or strom story retract): kept apart with when, by whom and
 * why (retractedStories) — shown nowhere, given to no agent, in no GEDCOM; strom story restore puts it back.
 */
export function retractStory(tree: Tree, id: string, reason: string | undefined): Person | Family {
  const why = reason?.trim();
  if (!why) throw new UsageError("taking a story off needs --reason", { hint: 'e.g. --reason "removed in the Strom app"', code: "retract.needs-reason" });
  return tree.withTreeLock(() => {
    const rec = tree.get<Person | Family>(id);
    if (!rec || (rec.type !== "person" && rec.type !== "family")) throw new UsageError(`no person or family ${id}`, { code: "record.none", params: { kind: "person or family", id } });
    if (!rec.story) throw new UsageError(`${id} has no story`, { hint: `strom story show ${id}` });
    const { story, ...rest } = rec;
    const updated = { ...rest, retractedStories: [...(rec.retractedStories ?? []), { ...story, retracted: { at: now(), by: tree.actor, reason: why } }], updated: now() } as Person | Family;
    tree.put(updated, { op: "story.retract", targets: [id], summary: `${id} story taken off`, reason: why });
    return updated;
  });
}

/**
 * A story taken off or written over put back (spec 195): the n-th kept apart (strom story show <who> --history; the
 * last one when none is given) — the story there now kept apart in its place, nothing lost.
 */
export function restoreStory(tree: Tree, id: string, n: number | undefined, reason: string | undefined): Person | Family {
  return tree.withTreeLock(() => {
    const rec = tree.get<Person | Family>(id);
    if (!rec || (rec.type !== "person" && rec.type !== "family")) throw new UsageError(`no person or family ${id}`, { code: "record.none", params: { kind: "person or family", id } });
    const list = rec.retractedStories ?? [];
    if (!list.length) throw new UsageError(`${id} has no story taken off`, { hint: `strom story show ${id}` });
    const i = n === undefined ? list.length - 1 : n - 1;
    const back = list[i];
    if (!Number.isInteger(i) || !back) throw new UsageError(`${id} has no story taken off numbered ${n} (1–${list.length})`, { hint: `strom story show ${id} --history` });
    const why = reason?.trim() || "put back";
    const { retracted: _r, ...story } = back;
    const rest = list.filter((_, k) => k !== i);
    const off = rec.story ? [...rest, { ...rec.story, retracted: { at: now(), by: tree.actor, reason: `another version put back: ${why}` } }] : rest;
    const { retractedStories: _all, ...base } = rec;
    const updated = { ...base, story, ...(off.length ? { retractedStories: off } : {}), updated: now() } as Person | Family;
    tree.put(updated, { op: "story.restore", targets: [id], summary: `${id} story put back${rec.story ? " (the one there kept apart)" : ""}`, reason: why });
    return updated;
  });
}

/**
 * The user approved the story as it is: no longer a draft (the text stays), locked — or, when a new version waits
 * beside an approved one, that new version takes its place, approved.
 */
export function approveStory(tree: Tree, id: string): Person | Family | House {
  return tree.withTreeLock(() => {
    const rec = tree.get<Person | Family | House>(id);
    if (!rec || (rec.type !== "person" && rec.type !== "family" && rec.type !== "house")) throw new UsageError(`no person, family or house ${id}`, { code: "record.none", params: { kind: "person, family or house", id: id } });
    if (!rec.story) throw new UsageError(`${id} has no story yet`, { hint: `strom story set ${id} --text @file --fact E…` });
    if (rec.story.draft) {
      const updated = { ...rec, story: { ...rec.story.draft, status: "final" as const }, updated: now() } as Person | Family | House;
      tree.put(updated, { op: "story.approve", targets: [id], summary: `${id} story: the new version approved, in place of the old one` });
      return updated;
    }
    if (rec.story.status === "final") return rec;
    const updated = { ...rec, story: { ...rec.story, status: "final" as const }, updated: now() } as Person | Family | House;
    tree.put(updated, { op: "story.approve", targets: [id], summary: `${id} story approved` });
    return updated;
  });
}
