// Record validation. Returns a list of problems instead of throwing, so the
// same code serves write-time validation and `strom check`.

import {
  DIRECTIONS,
  REVIEW_SCOPES,
  EVENT_KINDS,
  NOTE_MAX,
  RECORD_TYPES,
  RESEARCH_STATES,
  STATUSES,
  type AnyRecord,
  type Event,
  type Family,
  type Hypothesis,
  type Name,
  type Note,
  type Person,
  type Story,
  type Research,
  type House,
} from "./model.ts";
import { normalizeDate } from "./gdate.ts";
import { isGedcomAge } from "./age.ts";
import { SCHEMAS, checkFields, type RefUse } from "./schema.ts";
import { ALL_PREFIXES, CHILD_RELATIONS, NAME_KINDS, NAME_STATUSES, ORIGINAL_IDS_LIMITS, PARTICIPANT_ROLES, SHARE_ID } from "./model.ts";

export interface Problem {
  path: string;
  message: string;
}

const ID_RE: Record<string, RegExp> = Object.fromEntries(
  Object.entries(RECORD_TYPES).map(([t, v]) => [t, new RegExp(`^${v.prefix}\\d{4,}$`)]),
);
const EVENT_ID = /^E\d{4,}$/;
/** A fact of a house's story: a fact of the tree or an item of the house (n1, e2, h3, r4). */
const HOUSE_STORY_FACT = /^(E\d{4,}|[nehr]\d+)$/;
const ISO = /^\d{4}-\d{2}-\d{2}T/;

function isObj(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function str(v: unknown): v is string {
  return typeof v === "string" && v.length > 0;
}

function checkNotes(notes: unknown, path: string, out: Problem[]): void {
  if (!Array.isArray(notes)) {
    out.push({ path, message: "must be an array" });
    return;
  }
  notes.forEach((n: unknown, i) => {
    const p = `${path}[${i}]`;
    if (!isObj(n)) return void out.push({ path: p, message: "must be an object" });
    const note = n as Partial<Note>;
    if (!str(note.text)) out.push({ path: `${p}.text`, message: "is required" });
    else if (note.text.length > NOTE_MAX)
      out.push({ path: `${p}.text`, message: `is longer than ${NOTE_MAX} characters — use a conflict, hypothesis or story` });
    // the whole of a long note of the user's own tree (no limit of its own): longer than its beginning `text`
    if (note.whole !== undefined && (!str(note.whole) || !str(note.text) || note.whole.length <= note.text.length))
      out.push({ path: `${p}.whole`, message: "must be the whole text, longer than text (its beginning)" });
    if (!str(note.at) || !ISO.test(note.at)) out.push({ path: `${p}.at`, message: "must be an ISO timestamp" });
    if (!str(note.by)) out.push({ path: `${p}.by`, message: "is required" });
    if (note.edits !== undefined) checkEdits(note.edits, `${p}.edits`, out);
  });
}

/** The texts a note had before it was corrected: each with when, by whom and why. */
function checkEdits(edits: unknown, path: string, out: Problem[]): void {
  if (!Array.isArray(edits)) return void out.push({ path, message: "must be an array" });
  edits.forEach((e: unknown, i) => {
    const p = `${path}[${i}]`;
    if (!isObj(e)) return void out.push({ path: p, message: "must be an object" });
    if (!str(e.text)) out.push({ path: `${p}.text`, message: "is required" });
    if (!str(e.at) || !ISO.test(e.at)) out.push({ path: `${p}.at`, message: "must be an ISO timestamp" });
    if (!str(e.by)) out.push({ path: `${p}.by`, message: "is required" });
    if (!str(e.reason)) out.push({ path: `${p}.reason`, message: "is required" });
  });
}

/** A name or a note taken back: when, by whom and why. */
function checkRetraction(r: unknown, path: string, out: Problem[]): void {
  if (!isObj(r)) return void out.push({ path, message: "must be an object" });
  if (!str(r.at) || !ISO.test(r.at)) out.push({ path: `${path}.at`, message: "must be an ISO timestamp" });
  if (!str(r.reason)) out.push({ path: `${path}.reason`, message: "is required" });
  if (!str(r.by)) out.push({ path: `${path}.by`, message: "is required" });
}

/** Notes taken back (a record's, or a fact's): notes, each with its retraction. */
function checkRetractedNotes(list: unknown, path: string, out: Problem[]): void {
  if (list === undefined) return;
  checkNotes(list, path, out);
  if (Array.isArray(list)) list.forEach((n: unknown, i) => isObj(n) && checkRetraction(n.retracted, `${path}[${i}].retracted`, out));
}

function checkCitations(list: unknown, path: string, out: Problem[]): void {
  if (list === undefined) return;
  if (!Array.isArray(list)) return void out.push({ path, message: "must be an array" });
  list.forEach((c, i) => {
    if (!isObj(c) || !str((c as { source?: unknown }).source)) out.push({ path: `${path}[${i}].source`, message: "is required" });
    const info = isObj(c) ? (c as { information?: unknown }).information : undefined;
    if (info !== undefined && !["primary", "secondary", "unknown"].includes(String(info)))
      out.push({ path: `${path}[${i}].information`, message: "must be primary, secondary or unknown" });
  });
}

export function checkEvent(e: unknown, path: string, out: Problem[], family = false): void {
  if (!isObj(e)) return void out.push({ path, message: "must be an object" });
  const ev = e as Partial<Event>;
  if (!str(ev.id) || !EVENT_ID.test(ev.id)) out.push({ path: `${path}.id`, message: "must be an event ID like E0001" });
  if (!str(ev.kind) || !(ev.kind in EVENT_KINDS)) out.push({ path: `${path}.kind`, message: `unknown event kind "${String(ev.kind)}"` });
  if (ev.date !== undefined && (!str(ev.date) || normalizeDate(ev.date) !== ev.date))
    out.push({ path: `${path}.date`, message: `"${String(ev.date)}" is not a normalized GEDCOM date` });
  if (!STATUSES.includes(ev.status as (typeof STATUSES)[number]))
    out.push({ path: `${path}.status`, message: `must be one of ${STATUSES.join(", ")}` });
  if (!Array.isArray(ev.citations)) out.push({ path: `${path}.citations`, message: "must be an array" });
  else checkCitations(ev.citations, `${path}.citations`, out);
  if ((ev.status === "proven" || ev.status === "probable") && Array.isArray(ev.citations) && ev.citations.length === 0)
    out.push({ path: `${path}.status`, message: `${ev.status} needs at least one citation` });
  if (ev.house !== undefined && !str(ev.house)) out.push({ path: `${path}.house`, message: "must be a non-empty string" });
  if (ev.cause !== undefined && !str(ev.cause)) out.push({ path: `${path}.cause`, message: "must be a non-empty string" });
  if (ev.noteEdits !== undefined) checkEdits(ev.noteEdits, `${path}.noteEdits`, out);
  checkRetractedNotes(ev.retractedNotes, `${path}.retractedNotes`, out);
  if (ev.kind === "EVEN" && !ev.label && !ev.value) out.push({ path: `${path}.label`, message: "EVEN needs a label (what happened)" });
  if (["OCCU", "RELI", "TITL", "NATI"].includes(String(ev.kind)) && !ev.value)
    out.push({ path: `${path}.value`, message: `${ev.kind} needs a value (the fact itself, e.g. "blacksmith")` });
  if (ev.participants !== undefined) {
    if (!Array.isArray(ev.participants)) out.push({ path: `${path}.participants`, message: "must be a list" });
    else
      ev.participants.forEach((pt, i) => {
        const pp = `${path}.participants[${i}]`;
        if (!isObj(pt)) return void out.push({ path: pp, message: "must be an object" });
        if (!pt.person && !pt.name) out.push({ path: pp, message: "needs a person ID or a name" });
        if (!PARTICIPANT_ROLES.includes(pt.role as (typeof PARTICIPANT_ROLES)[number]))
          out.push({ path: `${pp}.role`, message: `must be one of ${PARTICIPANT_ROLES.join(", ")}` });
      });
  }
  if (ev.age !== undefined) {
    if (family) out.push({ path: `${path}.age`, message: "a family event gives the age of each partner: ages" });
    else if (!str(ev.age) || !isGedcomAge(ev.age)) out.push({ path: `${path}.age`, message: `"${String(ev.age)}" is not a GEDCOM age like 27y, 27y 3m, INFANT` });
  }
  if (ev.share !== undefined) {
    const s = ev.share as unknown;
    if (family) out.push({ path: `${path}.share`, message: "a shared event is a person's fact; a family's is the couple's already" });
    else if (!isObj(s) || !str(s.id) || !SHARE_ID.test(s.id)) out.push({ path: `${path}.share`, message: "must be { id: 1–64 letters and digits, role?: text }" });
    else if (s.role !== undefined && (!str(s.role) || !s.role.trim())) out.push({ path: `${path}.share.role`, message: "must be a non-empty string" });
  }
  if (ev.roleAt !== undefined) {
    const r = ev.roleAt as unknown;
    if (!isObj(r) || !PARTICIPANT_ROLES.includes(r.role as (typeof PARTICIPANT_ROLES)[number]))
      out.push({ path: `${path}.roleAt`, message: `must be { role: ${PARTICIPANT_ROLES.join(" | ")}, at?: P… or F…, kind?: an event kind }` });
    else {
      if (r.at !== undefined && (!str(r.at) || !/^[PF]\d{4,}$/.test(r.at))) out.push({ path: `${path}.roleAt.at`, message: "must be a person (P…) or a family (F…)" });
      if (r.kind !== undefined && (!str(r.kind) || !(r.kind in EVENT_KINDS))) out.push({ path: `${path}.roleAt.kind`, message: `unknown event kind "${String(r.kind)}"` });
    }
  }
  checkMarks(ev, path, out);
  if (ev.chosen !== undefined && (!str(ev.chosen) || !ISO.test(ev.chosen))) out.push({ path: `${path}.chosen`, message: "must be an ISO timestamp" });
  if (ev.ages !== undefined) {
    if (!family) out.push({ path: `${path}.ages`, message: "ages are for family events; a person's event has age" });
    else if (!isObj(ev.ages)) out.push({ path: `${path}.ages`, message: "must be an object: person ID → age" });
    else
      for (const [who, age] of Object.entries(ev.ages)) {
        if (!/^P\d{4,}$/.test(who)) out.push({ path: `${path}.ages`, message: `"${who}" is not a person ID` });
        if (typeof age !== "string" || !isGedcomAge(age)) out.push({ path: `${path}.ages.${who}`, message: `"${String(age)}" is not a GEDCOM age` });
      }
  }
}

function checkBase(r: Record<string, unknown>, type: string, out: Problem[]): void {
  const re = ID_RE[type];
  if (!str(r.id) || !re?.test(r.id)) out.push({ path: "id", message: `must be a ${type} ID` });
  if (!str(r.created) || !ISO.test(r.created)) out.push({ path: "created", message: "must be an ISO timestamp" });
  if (!str(r.updated) || !ISO.test(r.updated)) out.push({ path: "updated", message: "must be an ISO timestamp" });
  checkRetractedNotes(r.retractedNotes, "retractedNotes", out);
}

function checkStory(st: unknown, out: Problem[], fact: RegExp = EVENT_ID): void {
  if (st === undefined) return;
  if (!isObj(st)) return void out.push({ path: "story", message: "must be an object" });
  const s = st as Partial<Story>;
  if (!str(s.text)) out.push({ path: "story.text", message: "is required" });
  if (s.status !== "draft" && s.status !== "final") out.push({ path: "story.status", message: "must be draft or final" });
  if (!Array.isArray(s.facts) || s.facts.some((f) => !fact.test(String(f)))) out.push({ path: "story.facts", message: fact === EVENT_ID ? "must be a list of event IDs" : "must be a list of event IDs and items of the house" });
  if (s.draft === undefined) return;
  if (!isObj(s.draft)) return void out.push({ path: "story.draft", message: "must be an object" });
  if (s.status !== "final") out.push({ path: "story.draft", message: "only beside an approved story" });
  if (!str(s.draft.text)) out.push({ path: "story.draft.text", message: "is required" });
  if (!Array.isArray(s.draft.facts) || s.draft.facts.some((f) => !fact.test(String(f)))) out.push({ path: "story.draft.facts", message: fact === EVENT_ID ? "must be a list of event IDs" : "must be a list of event IDs and items of the house" });
}

/** The stories taken off or written over (spec 195): each its text, and why and when (strom story restore). */
function checkRetractedStories(list: unknown, out: Problem[]): void {
  if (list === undefined) return;
  if (!Array.isArray(list)) return void out.push({ path: "retractedStories", message: "must be an array" });
  list.forEach((st, i) => {
    if (!isObj(st)) return void out.push({ path: `retractedStories[${i}]`, message: "must be an object" });
    if (!str(st.text)) out.push({ path: `retractedStories[${i}].text`, message: "is required" });
    checkRetraction(st.retracted, `retractedStories[${i}].retracted`, out);
  });
}

/** A string kept as read: NFC, no control character, at most `max` characters. */
function idText(v: unknown, max: number): boolean {
  return str(v) && v === v.normalize("NFC") && !/[\p{Cc}]/u.test(v) && [...v].length <= max;
}

/** The IDs a record had in a family tree it came from (spec 066 K3.2). */
function checkOriginalIds(list: unknown, out: Problem[]): void {
  if (list === undefined) return;
  const L = ORIGINAL_IDS_LIMITS;
  if (!Array.isArray(list)) return void out.push({ path: "originalIds", message: "must be an array" });
  if (list.length > L.entries) out.push({ path: "originalIds", message: `at most ${L.entries} entries` });
  const seen = new Set<string>();
  list.forEach((e: unknown, i) => {
    const p = `originalIds[${i}]`;
    if (!isObj(e)) return void out.push({ path: p, message: "must be an object" });
    if (!str(e.source)) out.push({ path: `${p}.source`, message: "is required (the import's source)" });
    if (e.xref !== undefined && (!idText(e.xref, L.xref) || (e.xref as string).includes("@")))
      out.push({ path: `${p}.xref`, message: `must be an xref without @, at most ${L.xref} characters` });
    if (e.xid !== undefined && e.xid !== true) out.push({ path: `${p}.xid`, message: "must be true, or left out" });
    const key = `${String(e.source)}\u0000${String(e.xref ?? "")}`;
    if (seen.has(key)) out.push({ path: p, message: "the same import and xref once" });
    seen.add(key);
    if (e.ids === undefined) return void (e.xref === undefined && out.push({ path: p, message: "needs an xref or IDs" }));
    if (!Array.isArray(e.ids)) return void out.push({ path: `${p}.ids`, message: "must be an array" });
    if (e.ids.length > L.ids) out.push({ path: `${p}.ids`, message: `at most ${L.ids} lines` });
    e.ids.forEach((l: unknown, j) => {
      const q = `${p}.ids[${j}]`;
      if (!isObj(l)) return void out.push({ path: q, message: "must be an object" });
      if (!["_UID", "UID", "RIN", "EXID", "_FSFTID", "AFN"].includes(l.tag as string)) out.push({ path: `${q}.tag`, message: "must be _UID, UID, RIN, EXID, _FSFTID or AFN" });
      if (!idText(l.value, L.value)) out.push({ path: `${q}.value`, message: `must be a value as read, at most ${L.value} characters` });
      if (l.type !== undefined && (l.tag !== "EXID" || !idText(l.type, L.type))) out.push({ path: `${q}.type`, message: `only an EXID's TYPE, at most ${L.type} characters` });
    });
  });
}

/** The person's confirmation against the scan and an agent's verification of a fact or a name (spec 065, 066 P5). */
function checkMarks(ev: { confirmed?: unknown; verified?: unknown }, path: string, out: Problem[]): void {
  if (ev.confirmed !== undefined) {
    const c = ev.confirmed as unknown;
    if (!isObj(c) || !str(c.at) || !ISO.test(c.at) || c.by !== "user") out.push({ path: `${path}.confirmed`, message: 'must be { at: ISO timestamp, by: "user" }' });
  }
  if (ev.verified !== undefined) {
    const v = ev.verified as unknown;
    if (!isObj(v)) out.push({ path: `${path}.verified`, message: "must be an object" });
    else {
      if (!str(v.at) || !ISO.test(v.at)) out.push({ path: `${path}.verified.at`, message: "must be an ISO timestamp" });
      if (!str(v.by)) out.push({ path: `${path}.verified.by`, message: "must name the session or agent" });
      if (v.result !== "proven" && v.result !== "kept") out.push({ path: `${path}.verified.result`, message: "must be proven or kept" });
      if (!Array.isArray(v.cites) || v.cites.some((s) => !str(s))) out.push({ path: `${path}.verified.cites`, message: "must be a list of source IDs" });
      if (v.readers !== undefined && v.readers !== 2) out.push({ path: `${path}.verified.readers`, message: "must be 2 when given" });
      for (const k of ["model", "reason", "task"] as const)
        if (v[k] !== undefined && !str(v[k])) out.push({ path: `${path}.verified.${k}`, message: "must be a non-empty string" });
    }
  }
}

function checkPerson(p: Partial<Person>, out: Problem[]): void {
  if (!Array.isArray(p.names) || p.names.length === 0) out.push({ path: "names", message: "needs at least one name" });
  else
    p.names.forEach((n, i) => {
      if (!isObj(n)) return void out.push({ path: `names[${i}]`, message: "must be an object" });
      if (typeof n.given !== "string") out.push({ path: `names[${i}].given`, message: "must be a string" });
      if (typeof n.surname !== "string") out.push({ path: `names[${i}].surname`, message: "must be a string" });
      if (!n.given && !n.surname) out.push({ path: `names[${i}]`, message: "needs a given name or a surname" });
      for (const t of ["prefix", "suffix"] as const) if (n[t] !== undefined && (typeof n[t] !== "string" || !n[t].trim())) out.push({ path: `names[${i}].${t}`, message: "must be a title (a string, not empty)" });
      if (n.kind !== undefined && !NAME_KINDS.includes(n.kind)) out.push({ path: `names[${i}].kind`, message: `must be one of ${NAME_KINDS.join(", ")}` });
      if (n.primary !== undefined && n.primary !== true) out.push({ path: `names[${i}].primary`, message: "must be true, or left out" });
      if (n.both !== undefined && n.both !== true) out.push({ path: `names[${i}].both`, message: "must be true, or left out" });
      if (n.marriedNow !== undefined && n.marriedNow !== true) out.push({ path: `names[${i}].marriedNow`, message: "must be true, or left out" });
      checkCitations(n.citations, `names[${i}].citations`, out);
      if (n.status !== undefined && !NAME_STATUSES.includes(n.status as (typeof NAME_STATUSES)[number])) out.push({ path: `names[${i}].status`, message: `must be one of ${NAME_STATUSES.join(", ")}` });
      checkMarks(n, `names[${i}]`, out);
    });
  if (Array.isArray(p.names) && p.names.filter((n) => isObj(n) && n.primary).length > 1) out.push({ path: "names", message: "at most one name is the one the person is shown by (primary)" });
  if (Array.isArray(p.names) && p.names.filter((n) => isObj(n) && n.marriedNow).length > 1) out.push({ path: "names", message: "at most one name after a marriage is the one now (marriedNow)" });
  if (p.retractedNames !== undefined) {
    if (!Array.isArray(p.retractedNames)) out.push({ path: "retractedNames", message: "must be an array" });
    else
      p.retractedNames.forEach((n, i) => {
        if (!isObj(n) || typeof n.given !== "string" || typeof n.surname !== "string") return void out.push({ path: `retractedNames[${i}]`, message: "must be a name" });
        checkCitations(n.citations, `retractedNames[${i}].citations`, out);
        checkRetraction(n.retracted, `retractedNames[${i}].retracted`, out);
      });
  }
  if (!["M", "F", "U"].includes(p.sex as string)) out.push({ path: "sex", message: "must be M, F or U" });
  checkStory(p.story, out);
  checkRetractedStories(p.retractedStories, out);
  if (!Array.isArray(p.events)) out.push({ path: "events", message: "must be an array" });
  else p.events.forEach((e, i) => checkEvent(e, `events[${i}]`, out));
  checkNotes(p.notes, "notes", out);
  checkOriginalIds(p.originalIds, out);
  checkContact(p.contact, out);
  checkMarriageOrder(p.marriageOrder, out);
}

/** A person's marriages in order (spec 152): family IDs, each once, never empty; manual only true. */
function checkMarriageOrder(o: Person["marriageOrder"], out: Problem[]): void {
  if (o === undefined) return;
  if (!isObj(o)) return void out.push({ path: "marriageOrder", message: "must be an object" });
  if (!Array.isArray(o.families) || !o.families.length) return void out.push({ path: "marriageOrder.families", message: "must be a non-empty array of family IDs (left out instead)" });
  o.families.forEach((f, i) => {
    if (typeof f !== "string" || !/^F\d+$/u.test(f)) out.push({ path: `marriageOrder.families[${i}]`, message: "must be a family ID (F…)" });
  });
  if (new Set(o.families).size !== o.families.length) out.push({ path: "marriageOrder.families", message: "each family once" });
  if (o.manual !== undefined && o.manual !== true) out.push({ path: "marriageOrder.manual", message: "must be true or left out" });
}

/** A person's contact (spec 134 U11): e-mail addresses (strings, something@something), never an empty list or object. */
function checkContact(c: Person["contact"], out: Problem[]): void {
  if (c === undefined) return;
  if (!isObj(c)) return void out.push({ path: "contact", message: "must be an object" });
  if (c.emails === undefined) {
    if (!Object.keys(c).length) out.push({ path: "contact", message: "must not be empty (left out instead)" });
    return;
  }
  if (!Array.isArray(c.emails) || !c.emails.length) return void out.push({ path: "contact.emails", message: "must be a non-empty array (left out instead)" });
  c.emails.forEach((e, i) => {
    if (typeof e !== "string" || !/^\S+@\S+$/u.test(e)) out.push({ path: `contact.emails[${i}]`, message: "must be an e-mail address (a string with @)" });
  });
  if (new Set(c.emails.map((e) => (typeof e === "string" ? e.toLowerCase() : e))).size !== c.emails.length) out.push({ path: "contact.emails", message: "each address once" });
}

function checkFamily(f: Partial<Family>, out: Problem[]): void {
  checkOriginalIds(f.originalIds, out);
  if (!Array.isArray(f.partners) || f.partners.length > 2) out.push({ path: "partners", message: "must be an array of at most 2 persons" });
  if (Array.isArray(f.events) && Array.isArray(f.partners))
    f.events.forEach((e, i) => {
      for (const who of Object.keys((e as Partial<Event>)?.ages ?? {}))
        if (!f.partners!.includes(who)) out.push({ path: `events[${i}].ages.${who}`, message: "is not a partner of this family" });
    });
  if (!Array.isArray(f.children)) out.push({ path: "children", message: "must be an array" });
  else
    f.children.forEach((c, i) => {
      if (!isObj(c) || !str(c.person)) return void out.push({ path: `children[${i}].person`, message: "is required" });
      if (!CHILD_RELATIONS.includes(c.relation)) out.push({ path: `children[${i}].relation`, message: `must be one of ${CHILD_RELATIONS.join(", ")}` });
      if (c.relations !== undefined) {
        if (!isObj(c.relations)) out.push({ path: `children[${i}].relations`, message: "must be an object: partner ID → relation" });
        else
          for (const [who, rel] of Object.entries(c.relations)) {
            if (!f.partners?.includes(who)) out.push({ path: `children[${i}].relations.${who}`, message: "is not a partner of this family" });
            if (!CHILD_RELATIONS.includes(rel)) out.push({ path: `children[${i}].relations.${who}`, message: `must be one of ${CHILD_RELATIONS.join(", ")}` });
          }
      }
    });
  checkCitations(f.citations, "citations", out);
  checkStory(f.story, out);
  checkRetractedStories(f.retractedStories, out);
  const members = (f.partners?.length ?? 0) + (f.children?.length ?? 0);
  if (members === 0) out.push({ path: "partners", message: "a family needs at least one member" });
  if (!Array.isArray(f.events)) out.push({ path: "events", message: "must be an array" });
  else f.events.forEach((e, i) => checkEvent(e, `events[${i}]`, out, true));
  checkNotes(f.notes, "notes", out);
}

function checkResearch(r: Partial<Research>, out: Problem[]): void {
  if (!str(r.name)) out.push({ path: "name", message: "is required" });
  if (!str(r.focus)) out.push({ path: "focus", message: "is required (a person ID)" });
  if (!DIRECTIONS.includes(r.direction as (typeof DIRECTIONS)[number]))
    out.push({ path: "direction", message: `must be one of ${DIRECTIONS.join(", ")}` });
  if (!RESEARCH_STATES.includes(r.state as (typeof RESEARCH_STATES)[number]))
    out.push({ path: "state", message: `must be one of ${RESEARCH_STATES.join(", ")}` });
  if (typeof r.priority !== "number" || r.priority < 1 || r.priority > 5) out.push({ path: "priority", message: "must be 1..5" });
  if (r.order !== undefined && !(Number.isInteger(r.order) && r.order >= 1)) out.push({ path: "order", message: "must be a whole number from 1" });
  if (r.direction === "question" && !str(r.question)) out.push({ path: "question", message: "is required for direction question" });
  if (r.review !== undefined && (!isObj(r.review) || !REVIEW_SCOPES.includes(r.review.scope as (typeof REVIEW_SCOPES)[number])))
    out.push({ path: "review.scope", message: `must be one of ${REVIEW_SCOPES.join(", ")}` });
  if (isObj(r.review) && r.review.people !== undefined && (!Array.isArray(r.review.people) || !r.review.people.every((x) => str(x))))
    out.push({ path: "review.people", message: "must be a list of person IDs" });
  if (isObj(r.review) && r.review.unproven !== undefined && typeof r.review.unproven !== "boolean") out.push({ path: "review.unproven", message: "must be true or false" });
  if (r.ownNote !== undefined && !str(r.ownNote)) out.push({ path: "ownNote", message: "must be a text" });
  checkNotes(r.notes, "notes", out);
}

export function validateRecord(value: unknown): Problem[] {
  const out: Problem[] = [];
  if (!isObj(value)) return [{ path: "", message: "record must be an object" }];
  const type = value.type;
  if (typeof type !== "string" || !(type in RECORD_TYPES)) return [{ path: "type", message: `unknown record type "${String(type)}"` }];
  checkBase(value, type, out);
  const rec = value as unknown as AnyRecord;
  if (rec.type === "person") checkPerson(rec, out);
  else if (rec.type === "family") checkFamily(rec, out);
  else if (rec.type === "research") checkResearch(rec, out);
  else {
    const spec = SCHEMAS[rec.type];
    if (spec) checkFields(value, spec, ALL_PREFIXES, "", out, []);
    if (rec.type === "hypothesis") checkVariantLinks(rec, out);
    if (rec.type === "house") checkHouse(rec, out);
    checkNotes((value as { notes?: unknown }).notes, "notes", out);
  }
  return out;
}

/** The lists of sources of regions (spec 209): each region and each of its sources once, a source says what it is, or which shipped one it is of. */
function checkRegions(h: Partial<House>, out: Problem[]): void {
  if (!Array.isArray(h.regions)) return;
  if (h.town !== true) out.push({ path: "regions", message: "only in a municipality's record" });
  const seen = new Set<unknown>();
  h.regions.forEach((r, i) => {
    if (!isObj(r)) return;
    for (const v of [r.id, r.key]) {
      if (seen.has(v)) out.push({ path: `regions[${i}]`, message: `"${String(v)}" is in the record twice` });
      seen.add(v);
    }
    const ids = new Set<unknown>();
    (Array.isArray(r.sources) ? r.sources : []).forEach((s, j) => {
      if (!isObj(s)) return;
      const at = `regions[${i}].sources[${j}]`;
      if (ids.has(s.id)) out.push({ path: `${at}.id`, message: `"${String(s.id)}" is in the list twice` });
      ids.add(s.id);
      if (s.none !== undefined && s.none !== true) out.push({ path: `${at}.none`, message: "must be true or left out" });
      if (!str(s.of) && !str(s.kind)) out.push({ path: `${at}.kind`, message: "is required" });
      if (!str(s.of) && s.none !== true && !str(s.what)) out.push({ path: `${at}.what`, message: "is required" });
    });
    const gaps = new Set<unknown>();
    (Array.isArray(r.gaps) ? r.gaps : []).forEach((g, j) => {
      if (!isObj(g)) return;
      const at = `regions[${i}].gaps[${j}]`;
      if (gaps.has(g.id)) out.push({ path: `${at}.id`, message: `"${String(g.id)}" is in the list twice` });
      gaps.add(g.id);
      if (!str(g.place) && typeof g.from !== "number") out.push({ path: at, message: "needs a municipality (place) or years (from)" });
      if (g.to !== undefined && typeof g.from !== "number") out.push({ path: `${at}.to`, message: "needs from" });
      if (typeof g.from === "number" && typeof g.to === "number" && g.from > g.to) out.push({ path: `${at}.to`, message: "is before from" });
    });
  });
}

/** A house's items: each ID once in the house, the flags of their own kind, what is sensitive one of its timeline. */
function checkHouse(h: Partial<House>, out: Problem[]): void {
  const seen = new Set<string>();
  const lists = ["numbers", "timeline", "holders", "residents", "maps", "passed", "manual", "unknown", "archiveOnly", "pictures", "fieldNames", "streets"] as const;
  for (const key of lists) {
    const list = h[key];
    if (!Array.isArray(list)) continue;
    list.forEach((item, i) => {
      const id = (item as { id?: unknown })?.id;
      if (typeof id !== "string") return;
      if (seen.has(id)) out.push({ path: `${key}[${i}].id`, message: `"${id}" is in the house twice` });
      seen.add(id);
      if ("proposed" in (item as object) && (item as { proposed?: unknown }).proposed !== true) out.push({ path: `${key}[${i}].proposed`, message: "must be true or left out" });
      if ("manual" in (item as object) && (item as { manual?: unknown }).manual !== true) out.push({ path: `${key}[${i}].manual`, message: "must be true or left out" });
      if ("found" in (item as object) && typeof (item as { found?: unknown }).found !== "boolean") out.push({ path: `${key}[${i}].found`, message: "must be true or false" });
    });
  }
  checkRegions(h, out);
  if (h.byUser !== undefined && h.byUser !== true) out.push({ path: "byUser", message: "must be true or left out" });
  // the story of a house (spec 145 T4): a person's, its facts the house's items (n…, e…, h…, r…) and the tree's E…
  checkStory(h.story, out, HOUSE_STORY_FACT);
  if (h.town !== undefined && h.town !== true) out.push({ path: "town", message: "must be true or left out" });
  if (h.town && typeof h.house === "string" && h.house.trim()) out.push({ path: "house", message: "a municipality's record has no number" });
  if (!h.town && (typeof h.house !== "string" || !h.house.trim())) out.push({ path: "house", message: "is required" });
  const events = new Set((Array.isArray(h.timeline) ? h.timeline : []).map((e) => e?.id));
  (Array.isArray(h.sensitive) ? h.sensitive : []).forEach((id, i) => {
    if (!events.has(id)) out.push({ path: `sensitive[${i}]`, message: `"${String(id)}" is no item of the house's timeline` });
  });
}

/**
 * What a variant would connect, by its kind: a child with a family or one or two parents; two records of one person,
 * a couple, siblings — the people of each. How many is the command's to check (strom hypothesis link): a merge
 * repoints every reference, and the two records of one person become one.
 */
function checkVariantLinks(h: Partial<Hypothesis>, out: Problem[]): void {
  if (!Array.isArray(h.variants)) return;
  h.variants.forEach((v, i) => {
    if (!isObj(v) || v.links === undefined || !Array.isArray(v.links)) return;
    v.links.forEach((l, j) => {
      const p = `variants[${i}].links[${j}]`;
      if (!isObj(l)) return;
      const link = l as Partial<{ kind: string; person: string; family: string; parents: string[]; persons: string[] }>;
      if (link.kind === "child") {
        if (!str(link.person)) out.push({ path: `${p}.person`, message: "is required (the child)" });
        const parents = Array.isArray(link.parents) ? link.parents.length : 0;
        if (link.family !== undefined && link.parents !== undefined) out.push({ path: p, message: "a family or parents, not both" });
        else if (link.family === undefined && (parents < 1 || parents > 2)) out.push({ path: `${p}.parents`, message: "a family, or one or two parents" });
        if (link.persons !== undefined) out.push({ path: `${p}.persons`, message: "is not for a child link" });
      } else if (link.kind === "same" || link.kind === "partners" || link.kind === "siblings") {
        const n = Array.isArray(link.persons) ? link.persons.length : 0;
        if (n < 1 || (link.kind !== "siblings" && n > 2)) out.push({ path: `${p}.persons`, message: link.kind === "siblings" ? "needs the siblings" : "needs the two persons" });
        if (link.person !== undefined || link.family !== undefined || link.parents !== undefined) out.push({ path: p, message: `a ${link.kind} link has persons only` });
      }
    });
  });
}

/**
 * A record as strom reads, writes and checks it: a family's husb (the side its files keep, U01-e) only while it names
 * one of its two partners — else it is dropped, never an error (B5-a: a partner taken away by a sync, by an archive's
 * send, or by an older strom that keeps the field without knowing it). The same object when nothing is dropped.
 */
export function settledRecord<T>(value: T): T {
  if (!isObj(value) || value.type !== "family" || !("husb" in value)) return value;
  const f = value as unknown as Partial<Family>;
  if (typeof f.husb === "string" && Array.isArray(f.partners) && f.partners.length === 2 && f.partners.includes(f.husb)) return value;
  const { husb: _stale, ...rest } = f;
  return rest as T;
}

/**
 * A fact whose value changed (its date, place or value) loses what was said of the value before (spec 065): the
 * agent's verification against the original, whoever changed it; the person's confirmation against the scan when the
 * person changed it (an agent never changes a confirmed value: it proposes — commands/people.ts event edit). Every write
 * of a person or a family comes here (Tree.put, Tree.putMany): `before` as it was, `person` the write is the person's.
 */
export function factMarksAfter<T>(before: unknown, value: T, person: boolean): T {
  if (!isObj(value) || (value.type !== "person" && value.type !== "family") || !isObj(before) || !Array.isArray(value.events)) return value;
  const was = new Map(((before.events as Event[] | undefined) ?? []).map((e) => [e.id, e]));
  let changed = false;
  const events = (value.events as Event[]).map((e) => {
    const b = was.get(e.id);
    if (!b || (!e.verified && !e.confirmed)) return e;
    if ((b.date ?? "") === (e.date ?? "") && (b.place ?? "") === (e.place ?? "") && (b.value ?? "") === (e.value ?? "")) return e;
    const { verified: _v, confirmed, ...rest } = e;
    if (!e.verified && !person) return e;
    changed = true;
    return (confirmed && !person ? { ...rest, confirmed } : rest) as Event;
  });
  const names = value.type === "person" && Array.isArray(value.names) && Array.isArray(before.names) ? nameMarksAfter(before.names as Name[], value.names as Name[]) : undefined;
  if (names) return { ...value, ...(changed ? { events } : {}), names } as T;
  return changed ? ({ ...value, events } as T) : value;
}

/**
 * A name whose words changed (its given name or surname) loses the person's confirmation against the scan and the
 * agent's verification (spec 066 P5), whoever changed it — an agent never changes a confirmed name, it proposes
 * (commands/people.ts person edit). The name is the one before with the same marks (a name moved in the list keeps its
 * own); undefined when no name lost them.
 */
function nameMarksAfter(before: Name[], names: Name[]): Name[] | undefined {
  const marks = (n: Name) => JSON.stringify([n.confirmed ?? null, n.verified ?? null]);
  let changed = false;
  const out = names.map((n) => {
    if (!isObj(n) || (!n.confirmed && !n.verified)) return n;
    const b = before.find((x) => isObj(x) && marks(x) === marks(n));
    if (!b || (b.given === n.given && b.surname === n.surname)) return n;
    changed = true;
    const { confirmed: _c, verified: _v, ...rest } = n;
    return rest;
  });
  return changed ? out : undefined;
}

/** Every reference a record makes to another record (for dangling-reference checks). */
export function recordRefs(value: AnyRecord): RefUse[] {
  const refs: RefUse[] = [];
  const events = (value as { events?: Event[] }).events ?? [];
  events.forEach((e, i) => {
    e.citations?.forEach((c, j) => refs.push({ path: `events[${i}].citations[${j}]`, id: c.source, to: ["source"] }));
    e.participants?.forEach((pt, j) => pt.person && refs.push({ path: `events[${i}].participants[${j}]`, id: pt.person, to: ["person"] }));
    if (e.roleAt?.at) refs.push({ path: `events[${i}].roleAt.at`, id: e.roleAt.at, to: ["person", "family"] });
  });
  if (value.type === "person") {
    value.names.forEach((n, i) => n.citations?.forEach((c, j) => refs.push({ path: `names[${i}].citations[${j}]`, id: c.source, to: ["source"] })));
    value.retractedNames?.forEach((n, i) => n.citations?.forEach((c, j) => refs.push({ path: `retractedNames[${i}].citations[${j}]`, id: c.source, to: ["source"] })));
    value.originalIds?.forEach((e, i) => refs.push({ path: `originalIds[${i}].source`, id: e.source, to: ["source"] }));
  }
  if (value.type === "family") {
    value.citations?.forEach((c, j) => refs.push({ path: `citations[${j}]`, id: c.source, to: ["source"] }));
    value.partners.forEach((p, i) => refs.push({ path: `partners[${i}]`, id: p, to: ["person"] }));
    value.originalIds?.forEach((e, i) => refs.push({ path: `originalIds[${i}].source`, id: e.source, to: ["source"] }));
    value.children.forEach((c, i) => refs.push({ path: `children[${i}]`, id: c.person, to: ["person"] }));
  }
  if (value.type === "research") {
    refs.push({ path: "focus", id: value.focus, to: ["person"] });
    if (value.parent) refs.push({ path: "parent", id: value.parent, to: ["research"] });
  }
  const spec = SCHEMAS[value.type];
  if (spec) checkFields(value as unknown as Record<string, unknown>, spec, ALL_PREFIXES, "", [], refs);
  return refs;
}
