// The protection of the living in a GEDCOM file that leaves the research (spec 151): who is living — one rule with the
// Strom app's outputs (its privacy.ts isLivingPerson and inferBirthUpperBounds) — and the file a mode makes of the full
// one. Judged on the full GEDCOM the research writes (retracted and disproven facts are never in it), so the app reading
// that file judges every person the same. The research's own work (core/review.ts livingBorn) keeps its own rule.

import { MONTHS, normalizeDate } from "../core/gdate.ts";
import { foldWord, nameTokens } from "../core/nameforms.ts";
import { LABELS } from "./labels.ts";
import { GedWriter, clipChars, joinText } from "./lines.ts";
import { familyForms } from "./livingpairs.ts";
import { addPartners, livingTextScrub, markNicknames, type HiddenPerson, type NamedPerson, type TextName, type TextScrub } from "./livingtexts.ts";

/**
 * The modes in the order every output names them (the Strom app's PrivacyMode: minimal = surname, anonymous = hidden;
 * omit, spec 151 P2: the living not in the file at all).
 */
export const LIVING_MODES = ["full", "initials", "surname", "hidden", "omit"] as const;
export type LivingMode = (typeof LIVING_MODES)[number];

const MODE_ALIASES: Record<string, LivingMode> = { minimal: "surname", anonymous: "hidden" };

/** A mode as typed (the app's names taken too), else undefined. */
export function livingModeOf(word: string | undefined): LivingMode | undefined {
  const w = word?.trim().toLowerCase();
  if (!w) return undefined;
  if ((LIVING_MODES as readonly string[]).includes(w)) return w as LivingMode;
  return MODE_ALIASES[w];
}

/** Ages beyond this (with no death) are taken for deceased. */
export const ASSUMED_MAX_AGE = 110;
/** A parent is at least this much older than any of their children. */
export const MIN_PARENT_AGE = 12;
/** Nobody marries younger than this. */
export const MIN_MARRIAGE_AGE = 14;

/** A line of the file and the lines under it as they are (CONC and CONT among them): what a protected file keeps is written as it was. */
export interface RawNode {
  level: number;
  xref?: string;
  tag: string;
  value: string;
  line: string;
  children: RawNode[];
}

const LINE = /^\s*(\d{1,2})\s+(?:(@[^@\s]+@)\s+)?([A-Za-z0-9_]+)(?:\s(.*))?$/;

/** The records of a GEDCOM text, each line kept as written. */
export function rawRecords(text: string): RawNode[] {
  const records: RawNode[] = [];
  const stack: RawNode[] = [];
  for (const raw of text.replace(/^﻿/u, "").split(/\r\n|\r|\n/)) {
    if (!raw.trim()) continue;
    const m = LINE.exec(raw);
    if (!m) continue;
    const node: RawNode = { level: Number(m[1]), tag: m[3]!.toUpperCase(), value: m[4] ?? "", line: raw, children: [] };
    if (m[2]) node.xref = m[2];
    if (node.level === 0) records.push(node);
    else {
      const parent = stack[node.level - 1];
      if (!parent) continue;
      parent.children.push(node);
    }
    stack.length = node.level;
    stack[node.level] = node;
  }
  return records;
}

function emit(n: RawNode, out: string[]): void {
  out.push(n.line);
  for (const c of n.children) emit(c, out);
}

const node = (level: number, tag: string, value?: string, children: RawNode[] = []): RawNode => ({
  level,
  tag,
  value: value ?? "",
  line: `${level} ${tag}${value ? ` ${value}` : ""}`,
  children,
});

const kids = (n: RawNode, tag: string) => n.children.filter((c) => c.tag === tag);
const kid = (n: RawNode, tag: string) => n.children.find((c) => c.tag === tag);
const pointer = (v: string) => (/^@[^@\s]+@$/.test(v.trim()) ? v.trim() : undefined);

/** A year of a date on its own (12 MAR 1850, 1850, a dual year 1700/01 as its later one): the last one it names. */
function yearIn(s: string): number | undefined {
  let found: number | undefined;
  for (const m of s.matchAll(/(?<![\p{N}])(\d{3,4})(?:\/(\d{1,2}))?(?![\p{N}])/gu)) {
    let y = Number(m[1]);
    if (m[2]) {
      const dual = y - (y % 100) + Number(m[2]);
      y = dual < y ? dual + 100 : dual;
    }
    if (y >= 100) found = y;
  }
  return found;
}

/**
 * The latest year a date may mean (spec 151 A2): a range and a period by their end, "before" by its year, an estimate
 * by its year; "after" bounds nothing from above (undefined), nor does a phrase without a date.
 */
export function latestYear(date: string | undefined): number | undefined {
  const s = (date ?? "").trim().toUpperCase().replace(/@#D[^@]*@\s*/g, "").replace(/\s+/g, " ");
  if (!s || s.startsWith("(")) return undefined;
  const two = /^(?:BET (.+) AND (.+)|FROM (.+) TO (.+))$/.exec(s);
  if (two) return yearIn(two[2] ?? two[4]!);
  if (/^AFT /.test(s)) return undefined;
  const q = /^(?:FROM|TO|BEF|ABT|CAL|EST|INT) (.+)$/.exec(s);
  return yearIn((q ? q[1]! : s).replace(/\(.*$/, ""));
}

/** Facts of a person: every line under the record with a date of its own, but the record's change and strom's marks. */
const OWN_FACT = (tag: string) => tag !== "CHAN" && !tag.startsWith("_");
/** The end of a couple is no date of its start (the app counts its start and its events, never its end). */
const ENDS = new Set(["DIV", "DIVF", "ANUL"]);
/** A death said by any of these, with a date or without (DEAT Y: died). */
const DEATHS = new Set(["DEAT", "BURI", "CREM"]);

/**
 * The living of a file, by their xrefs (spec 151 K1.1): no death, burial or cremation, and the latest year they can
 * have been born — their own facts, their couples' start and events less MIN_MARRIAGE_AGE, their children's bound less
 * MIN_PARENT_AGE through every generation — less than ASSUMED_MAX_AGE years before `currentYear`; unknown: living.
 */
export function livingOf(records: RawNode[], currentYear: number): Set<string> {
  const people = records.filter((r) => r.tag === "INDI" && r.xref);
  const bounds = new Map<string, number>();
  const tighten = (id: string, year: number | undefined): boolean => {
    if (year === undefined) return false;
    const was = bounds.get(id);
    if (was === undefined || year < was) {
      bounds.set(id, year);
      return true;
    }
    return false;
  };
  const dead = new Set<string>();
  for (const p of people) {
    for (const c of p.children) {
      if (DEATHS.has(c.tag)) dead.add(p.xref!);
      if (OWN_FACT(c.tag)) for (const d of kids(c, "DATE")) tighten(p.xref!, latestYear(d.value));
    }
  }
  const parentsOf = new Map<string, string[]>();
  for (const f of records.filter((r) => r.tag === "FAM")) {
    const partners = f.children.filter((c) => c.tag === "HUSB" || c.tag === "WIFE").map((c) => pointer(c.value)).filter((v): v is string => !!v);
    for (const c of f.children) {
      if (!OWN_FACT(c.tag) || ENDS.has(c.tag)) continue;
      for (const d of kids(c, "DATE")) {
        const y = latestYear(d.value);
        if (y !== undefined) for (const p of partners) tighten(p, y - MIN_MARRIAGE_AGE);
      }
    }
    for (const ch of kids(f, "CHIL")) {
      const id = pointer(ch.value);
      if (id) parentsOf.set(id, [...(parentsOf.get(id) ?? []), ...partners]);
    }
  }
  // child → parent until nothing changes; at most once per person (a cycle of parents in broken data ends)
  let changed = true;
  for (let i = 0; i < people.length && changed; i++) {
    changed = false;
    for (const [child, parents] of parentsOf) {
      const b = bounds.get(child);
      if (b === undefined) continue;
      for (const p of parents) if (tighten(p, b - MIN_PARENT_AGE)) changed = true;
    }
  }
  const living = new Set<string>();
  for (const p of people) {
    if (dead.has(p.xref!)) continue;
    const b = bounds.get(p.xref!);
    if (b === undefined || currentYear - b < ASSUMED_MAX_AGE) living.add(p.xref!);
  }
  return living;
}

/** The first letter of a name, as a capital with a dot ("Čeněk" → "Č."); none where it begins with no letter ("?"). */
function initial(name: string): string {
  const first = clipChars(name.trim().normalize("NFC"), 1);
  return /^\p{L}/u.test(first) ? `${first.toLocaleUpperCase()}.` : "";
}

/** The given name and surname of a NAME line: its GIVN and SURN, else the line's "Given /Surname/". */
function nameParts(n: RawNode): { given: string; surname: string } {
  const m = /^([^/]*)(?:\/([^/]*)\/?)?/.exec(n.value) ?? [];
  const givn = kid(n, "GIVN")?.value;
  const surn = kid(n, "SURN")?.value;
  return { given: (givn ?? m[1] ?? "").trim(), surname: (surn ?? m[2] ?? "").trim() };
}

const MONTH = MONTHS.join("|");

/** A date to its years alone ("12 MAR 1950" → "1950", "ABT JUN 1950" → "ABT 1950"), or undefined where none is left. */
export function yearsOnly(date: string): string | undefined {
  const s = date.trim().toUpperCase().replace(/@#D[^@]*@\s*/g, "").replace(/\s+/g, " ");
  const bare = s.replace(new RegExp(`(?:(?<![\\p{L}\\p{N}])\\d{1,2} )?(?<![\\p{L}\\p{N}])(?:${MONTH}) `, "gu"), "");
  if (!/^INT /.test(bare) && !bare.includes("(") && normalizeDate(bare) === bare) return bare;
  const y = yearIn(bare.replace(/\(.*$/, ""));
  return y === undefined ? undefined : String(y);
}

export interface ProtectOptions {
  mode: Exclude<LivingMode, "full">;
  /** The xrefs of the living (livingOf, judged on the whole tree). */
  living: Set<string>;
  /** "Living person" in the research's language. */
  livingLabel: string;
  /** What the texts write for a living person the file does not hold (left out, outside a cut); none: `livingLabel`. */
  omittedLabel?: string;
  /** The full file of the whole tree, where `text` is a part of it: whom its texts may name besides the people it holds. */
  whole?: RawNode[];
}

/** The facts of a person or a family as a GEDCOM writes them: its events and attributes. */
const FACT_TAGS = new Set([
  "BIRT", "CHR", "BAPM", "DEAT", "BURI", "CREM", "ADOP", "BARM", "BASM", "BLES", "CHRA", "CONF", "FCOM", "ORDN", "NATU", "EMIG",
  "IMMI", "CENS", "PROB", "WILL", "GRAD", "RETI", "EVEN", "FACT", "OCCU", "RELI", "RESI", "EDUC", "NATI", "TITL", "PROP", "DSCR",
  "IDNO", "NCHI", "NMR", "SSN", "CAST", "MARR", "DIV", "DIVF", "ANUL", "ENGA", "MARB", "MARC", "MARL", "MARS",
]);

/**
 * A full GEDCOM file as the mode protects it (spec 151 §2): each living person kept to their name by the mode, their
 * sex and their links in the families (initials: the year of their birth too) — nothing else of them; a couple with a
 * living partner kept to its partners, children and whether they married or divorced (initials: the year of the
 * marriage, but not where both partners are living — spec 166 B3); no other record points at a living person; a source only the living cite is left out. The dead are as they
 * were, but the texts of the file name a living person as the file does (gedcom/livingtexts.ts). The header says the mode and how many of the living it protects (1 _STROM_PRIVACY, 2 _LIVING) and never ties
 * the file to the research (_STROM_TREE, _STROM_HEAD, _STROM_LINKS, _STROM_ASOF).
 */
export function protectGedcom(text: string, opts: ProtectOptions): { text: string; living: number; left: { events: number; sources: number; persons: number; families: number } } {
  if (opts.mode === "omit") return omitGedcom(text, opts);
  const records = rawRecords(text);
  const living = new Set(records.filter((r) => r.tag === "INDI" && r.xref && opts.living.has(r.xref)).map((r) => r.xref!));
  const citedBy = (rs: RawNode[]) => {
    const out = new Set<string>();
    const walk = (n: RawNode) => {
      for (const c of n.children) {
        if (c.tag === "SOUR" && pointer(c.value)) out.add(pointer(c.value)!);
        walk(c);
      }
    };
    for (const r of rs) if (r.tag !== "SOUR") walk(r);
    return out;
  };
  const citedBefore = citedBy(records);
  const named = namedPeople(opts.whole ?? records);

  /** Lines pointing at a living person, wherever they are — but a family's own partners and children (structure). */
  const unpoint = (n: RawNode, inFamily: boolean) => {
    n.children = n.children.filter((c) => {
      const to = pointer(c.value);
      if (to && living.has(to) && !(inFamily && c.level === 1 && (c.tag === "HUSB" || c.tag === "WIFE" || c.tag === "CHIL"))) return false;
      unpoint(c, false);
      return true;
    });
  };

  // the facts of the living left out, counted as the export counts its facts (the summary of the file)
  const facts = (ns: RawNode[]) => ns.filter((c) => c.level === 1 && FACT_TAGS.has(c.tag)).length;
  let events = 0;

  const person = (r: RawNode): void => {
    const before = facts(r.children);
    const names = kids(r, "NAME");
    const typeOf = (n: RawNode) => kid(n, "TYPE")?.value.trim().toLowerCase();
    const main = names.find((n) => !typeOf(n) || typeOf(n) === "birth") ?? names[0];
    const married = [...names].reverse().find((n) => n !== main && typeOf(n) === "married");
    const out: RawNode[] = [];
    const parts = main ? nameParts(main) : { given: "", surname: "" };
    if (opts.mode === "initials") out.push(node(1, "NAME", `${initial(parts.given)} /${initial(parts.surname)}/`.trim()));
    else if (opts.mode === "surname") out.push(node(1, "NAME", `${opts.livingLabel} /${parts.surname.replace(/\//g, "|")}/`));
    else out.push(node(1, "NAME", `${opts.livingLabel} //`));
    if (opts.mode === "initials" && married) {
      const m = nameParts(married);
      out.push(node(1, "NAME", `${initial(m.given)} /${initial(m.surname)}/`.trim(), [node(2, "TYPE", "married")]));
    }
    for (const c of r.children) {
      if (c.tag === "SEX" || c.tag === "FAMS") out.push(node(1, c.tag, c.value.trim()));
      else if (c.tag === "FAMC") out.push(node(1, "FAMC", c.value.trim(), kids(c, "PEDI").map((p) => node(2, "PEDI", p.value.trim()))));
    }
    if (opts.mode === "initials") {
      const birth = kids(r, "BIRT").find((b) => kid(b, "DATE") && yearsOnly(kid(b, "DATE")!.value));
      if (birth) out.splice(out.findIndex((c) => c.tag === "SEX") + 1 || out.length, 0, node(1, "BIRT", undefined, [node(2, "DATE", yearsOnly(kid(birth, "DATE")!.value))]));
    }
    events += before - facts(out);
    r.children = out;
  };

  const family = (r: RawNode): void => {
    const before = facts(r.children);
    const out: RawNode[] = [];
    let married = false;
    let divorced = false;
    let year: string | undefined;
    for (const c of r.children) {
      if (c.tag === "HUSB" || c.tag === "WIFE") out.push(node(1, c.tag, c.value.trim()));
      else if (c.tag === "CHIL") out.push(node(1, "CHIL", c.value.trim(), c.children.filter((k) => k.tag === "_FREL" || k.tag === "_MREL" || k.tag === "PEDI").map((k) => node(2, k.tag, k.value.trim()))));
      else if (c.tag === "_STAT" || c.tag === "_STROM_NO_COUPLE") out.push(node(1, c.tag, c.value.trim()));
      else if (c.tag === "MARR") {
        married = true;
        const d = kid(c, "DATE");
        if (!year && d) year = yearsOnly(d.value);
      } else if (c.tag === "DIV") divorced = true;
    }
    // the year of a couple of two living people protected is theirs alone, as in the Strom app's outputs (spec 166 B3):
    // kept only where one partner is dead, shown in full or not in the file
    const partners = partnersOf(r);
    const bothLiving = partners.length >= 2 && partners.every((x) => living.has(x));
    if (married) out.push(node(1, "MARR", undefined, opts.mode === "initials" && year && !bothLiving ? [node(2, "DATE", year)] : []));
    if (divorced) out.push(node(1, "DIV"));
    events += before - facts(out);
    r.children = out;
  };

  for (const r of records) {
    if (r.tag === "INDI" && r.xref && living.has(r.xref)) person(r);
    else if (r.tag === "FAM" && r.children.some((c) => (c.tag === "HUSB" || c.tag === "WIFE") && living.has(pointer(c.value) ?? ""))) family(r);
    unpoint(r, r.tag === "FAM");
  }
  const citedAfter = citedBy(records);
  const kept = records.filter((r) => !(r.tag === "SOUR" && r.xref && citedBefore.has(r.xref) && !citedAfter.has(r.xref)));
  protectTexts(kept, named, living, opts);
  markHead(kept, opts.mode, living.size);
  const lines: string[] = [];
  for (const r of kept) emit(r, lines);
  return { text: `${lines.join("\n")}\n`, living: living.size, left: { events, sources: records.length - kept.length, persons: 0, families: 0 } };
}

/** Pointers to people or families of a family record: its partners and its children. */
const partnersOf = (f: RawNode) => f.children.filter((c) => (c.tag === "HUSB" || c.tag === "WIFE") && pointer(c.value)).map((c) => pointer(c.value)!);
const childrenOf = (f: RawNode) => kids(f, "CHIL").map((c) => pointer(c.value)).filter((v): v is string => !!v);

/** Lines pointing at any of `gone`, wherever they are, with the lines under them. */
function unpointAll(n: RawNode, gone: Set<string>): void {
  n.children = n.children.filter((c) => {
    const to = pointer(c.value);
    if (to && gone.has(to)) return false;
    unpointAll(c, gone);
    return true;
  });
}

/** Header of a protected file: the mode and how many of the living, nothing tying it to the research. */
function markHead(records: RawNode[], mode: Exclude<LivingMode, "full">, living: number): void {
  const head = records.find((r) => r.tag === "HEAD");
  if (!head) return;
  head.children = head.children.filter((c) => !["_STROM_TREE", "_STROM_HEAD", "_STROM_LINKS", "_STROM_ASOF", "_STROM_PRIVACY"].includes(c.tag));
  const at = head.children.findIndex((c) => c.tag === "SOUR");
  head.children.splice(at + 1, 0, node(1, "_STROM_PRIVACY", mode, [node(2, "_LIVING", String(living))]));
}

/**
 * "Leave out the living" (spec 151 P2, story 4; the Strom app's omitLivingPersons): no record of the living and no line
 * pointing at them. A family without a living partner stays whole (but its living children); a family with a living
 * partner stays only where a dead partner and a dead child are left — then as those alone (the partner, the children
 * with their relation to the parents, nothing of the couple: the app puts its "?" in the living partner's place); else
 * it goes, and every link to it; so does a family the living leave with one of the dead alone and nothing of its own.
 * A source only the living cite goes with them. The header says omit and how many.
 */
function omitGedcom(text: string, opts: ProtectOptions): ReturnType<typeof protectGedcom> {
  const records = rawRecords(text);
  const living = new Set(records.filter((r) => r.tag === "INDI" && r.xref && opts.living.has(r.xref)).map((r) => r.xref!));
  const named = namedPeople(opts.whole ?? records);
  const facts = (ns: RawNode[]) => ns.filter((c) => c.level === 1 && FACT_TAGS.has(c.tag)).length;
  const citedBy = (rs: RawNode[]) => {
    const out = new Set<string>();
    const walk = (n: RawNode) => {
      for (const c of n.children) {
        if (c.tag === "SOUR" && pointer(c.value)) out.add(pointer(c.value)!);
        walk(c);
      }
    };
    for (const r of rs) if (r.tag !== "SOUR") walk(r);
    return out;
  };
  const citedBefore = citedBy(records);
  let events = 0;
  const gone = new Set(living);
  for (const r of records) {
    if (r.tag === "INDI" && r.xref && living.has(r.xref)) events += facts(r.children);
    if (r.tag !== "FAM" || !r.xref) continue;
    const partners = partnersOf(r);
    if (!partners.some((p) => living.has(p))) continue;
    const dead = partners.filter((p) => !living.has(p));
    const deadChildren = childrenOf(r).filter((c) => !living.has(c));
    const before = facts(r.children);
    if (!dead.length || !deadChildren.length) {
      gone.add(r.xref);
      events += before;
      continue;
    }
    r.children = r.children
      .filter((c) => ((c.tag === "HUSB" || c.tag === "WIFE") && dead.includes(pointer(c.value) ?? "")) || (c.tag === "CHIL" && deadChildren.includes(pointer(c.value) ?? "")))
      .map((c) => node(1, c.tag, c.value.trim(), c.tag === "CHIL" ? c.children.filter((k) => k.tag === "_FREL" || k.tag === "_MREL" || k.tag === "PEDI").map((k) => node(2, k.tag, k.value.trim())) : []));
    events += before;
  }
  // whom each family had, to tell one the living left with one of the dead at most and nothing of its own (a dead
  // father of living children only): it goes too — no family of one, no "?" more in the app (a family of one the
  // research wrote so, a marriage to someone unknown, stays)
  const members = (r: RawNode) => partnersOf(r).length + childrenOf(r).length;
  const had = new Map(records.filter((r) => r.tag === "FAM" && r.xref).map((r) => [r.xref!, members(r)]));
  const bare = (r: RawNode) => r.children.every((c) => c.tag === "HUSB" || c.tag === "WIFE" || c.tag === "CHIL" || c.tag === "CHAN" || c.tag === "REFN" || c.tag === "RIN" || c.tag.startsWith("_"));
  let kept1 = records.filter((r) => !(r.xref && gone.has(r.xref)));
  for (const r of kept1) unpointAll(r, gone);
  const emptied = new Set(kept1.filter((r) => r.tag === "FAM" && r.xref && members(r) < had.get(r.xref)! && members(r) <= 1 && bare(r)).map((r) => r.xref!));
  if (emptied.size) {
    for (const r of kept1) if (r.xref && emptied.has(r.xref)) events += facts(r.children);
    kept1 = kept1.filter((r) => !(r.xref && emptied.has(r.xref)));
    for (const r of kept1) unpointAll(r, emptied);
  }
  const citedAfter = citedBy(kept1);
  const kept = kept1.filter((r) => !(r.tag === "SOUR" && r.xref && citedBefore.has(r.xref) && !citedAfter.has(r.xref)));
  protectTexts(kept, named, new Set(), opts);
  markHead(kept, "omit", living.size);
  const lines: string[] = [];
  for (const r of kept) emit(r, lines);
  const families = records.filter((r) => r.tag === "FAM").length - kept.filter((r) => r.tag === "FAM").length;
  return { text: `${lines.join("\n")}\n`, living: living.size, left: { events, sources: kept1.length - kept.length, persons: living.size, families } };
}

/** The people of a full file with every name they go by, by their xrefs. */
function namedPeople(records: RawNode[]): Map<string, NamedPerson> {
  const out = new Map<string, NamedPerson>();
  for (const r of records) {
    if (r.tag !== "INDI" || !r.xref) continue;
    const names = kids(r, "NAME").map((n): TextName => {
      const type = kid(n, "TYPE")?.value.trim().toLowerCase();
      return { ...nameParts(joined(n)), ...(type === "aka" || type === "religious" ? { other: true } : {}) };
    });
    markNicknames(names);
    const sex = kid(r, "SEX")?.value.trim().toUpperCase();
    out.set(r.xref, { id: r.xref.slice(1, -1), sex: sex === "M" || sex === "F" ? sex : "U", names });
  }
  addPartners(out, records.filter((r) => r.tag === "FAM").map(partnersOf));
  return out;
}

/** A line with the rest of a long value from its CONC lines (a name longer than a line). */
function joined(n: RawNode): RawNode {
  return n.children.some((c) => c.tag === "CONC") ? { ...n, value: textOf(n) } : n;
}

const CONTINUES = (c: RawNode) => c.tag === "CONC" || c.tag === "CONT";

/** The whole text of a line and its CONC and CONT lines, each "@" as it is meant. */
const textOf = (n: RawNode) => joinText(n.value, n.children.filter(CONTINUES)).replace(/@@/g, "@");

/** Lines that hold no text to name anyone in: names of the dead, dates, places, files, addresses of pages, numbers. */
const NO_TEXT = new Set([
  "NAME", "GIVN", "SURN", "NPFX", "NSFX", "SPFX", "SEX", "DATE", "TIME", "PLAC", "MAP", "LATI", "LONG", "FILE", "FORM", "WWW", "EMAIL", "_URL", "_DATA", "REFN", "RIN",
  "QUAY", "PEDI", "LANG", "CHAR", "VERS", "GEDC", "_MIME", "_SHA", "_STROM_SHA", "_STROM_KIND",
]);
/** The words of a record: what a source, its citation and the cut of its scan say as written there. */
const RECORD_TEXT = new Set(["TITL", "PAGE", "TEXT", "_STROM_LOCATOR", "_STROM_FOLIO"]);
/** Where a source's note goes on with the words of its record (the transcript, the translation; gedcom/export.ts). */
const RECORD_PART = new RegExp(`(?:^|\\n[ ]*\\n)(?:${[...new Set(Object.values(LABELS).flatMap((l) => [l.transcript, l.translation]))].map((l) => l.normalize("NFC")).join("|")}):\\n`, "u");

/**
 * The texts of a protected file with the living named as the file names them: `records` protected already, `named` the
 * people of the whole tree as they were, `inFile` the living the file holds protected. A text is judged whole and cut
 * into lines again; one that names nobody protected stays as it was, to the byte.
 */
function protectTexts(records: RawNode[], named: Map<string, NamedPerson>, inFile: Set<string>, opts: ProtectOptions): void {
  const shown = new Map<string, string>();
  for (const r of records) {
    if (r.tag !== "INDI" || !r.xref || !inFile.has(r.xref)) continue;
    // the married name where the file has it (the last), as the Strom app names a person
    const name = kids(r, "NAME").at(-1)?.value.replace(/\//g, " ").replace(/\s+/gu, " ").trim();
    shown.set(r.xref, name || opts.livingLabel);
  }
  const omitted = opts.omittedLabel ?? opts.livingLabel;
  const hidden: HiddenPerson[] = [];
  const kept: NamedPerson[] = [];
  for (const [xref, p] of named) {
    const to = shown.get(xref);
    if (to !== undefined) hidden.push({ ...p, to, number: to });
    else if (opts.living.has(xref)) hidden.push({ ...p, to: omitted, number: "…" });
    else kept.push(p);
  }
  const scrub = livingTextScrub(hidden, kept);
  if (!scrub) return;
  dropLineNames(records, scrub, hidden, kept, [...shown.values()]);
  const walk = (n: RawNode, parent: RawNode | undefined, record: RawNode) => {
    if (!NO_TEXT.has(n.tag) && !pointer(n.value) && !(record.tag === "HEAD" && (n.tag !== "NOTE" || n.value.startsWith(SURNAME_MARK)))) {
      const was = textOf(n);
      const now = was && scrubbed(scrub, was, n, parent, record);
      if (now !== was) rewrite(n, now);
    }
    for (const c of n.children) if (!CONTINUES(c)) walk(c, n, record);
  };
  for (const r of records) if (!(r.xref && inFile.has(r.xref))) walk(r, undefined, r);
}

/**
 * The names of lineages given by hand (1 _STROM_LINE_NAME, spec 207) that would tell of somebody protected: naming them,
 * or with a surname or a byname the file shows nobody else under — left out whole, as the Strom app does (a name with a
 * gap in it would be another name). Every other one stays.
 */
function dropLineNames(records: RawNode[], scrub: TextScrub, hidden: readonly NamedPerson[], kept: readonly NamedPerson[], shown: readonly string[]): void {
  const named = (r: RawNode) => r.tag === "INDI" && r.children.some((c) => c.tag === "_STROM_LINE_NAME");
  if (!records.some(named)) return;
  const wordsIn = (texts: Iterable<string>) => new Set([...texts].flatMap((t) => nameTokens(t.normalize("NFC")).map((x) => x.key)));
  const borne = (p: NamedPerson) => [...p.names.flatMap((n) => (n.other ? [n.given, n.surname] : [n.surname])), ...(p.partners ?? [])];
  const formsOf = (words: Iterable<string>) => new Set([...words].flatMap((w) => [...familyForms(w)]));
  const open = formsOf(wordsIn([...kept.flatMap(borne), ...shown]));
  const secret = wordsIn(hidden.flatMap(borne));
  const told = new Set([...formsOf(secret)].filter((w) => !open.has(w)));
  // a script written without spaces: the surname is a part of the name's one word
  const parts = [...secret].filter((w) => /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Thai}]+$/u.test(w) && !open.has(w));
  const tells = (name: string) => scrub.free(name) !== name || nameTokens(name).some((t) => told.has(t.key)) || parts.some((w) => foldWord(name).includes(w));
  for (const r of records) if (named(r)) r.children = r.children.filter((c) => c.tag !== "_STROM_LINE_NAME" || !tells(textOf(c)));
}

/** The app's header notes with the forms of surnames (gedcom/export.ts SURNAME_GROUPS_MARK, SURNAME_REJECTIONS_MARK): lists, no text. */
const SURNAME_MARK = "Strom surname-variant ";

function scrubbed(scrub: TextScrub, text: string, n: RawNode, parent: RawNode | undefined, record: RawNode): string {
  const inSource = record.tag === "SOUR" && parent === record;
  if (inSource && n.tag === "NOTE") {
    const at = RECORD_PART.exec(text)?.index ?? text.length;
    return scrub.free(text.slice(0, at)) + scrub.record(text.slice(at));
  }
  // a citation's PAGE and DATA TEXT, an excerpt's caption under the source
  const cited = parent?.tag === "SOUR" || parent?.tag === "DATA" || (record.tag === "SOUR" && parent?.tag === "OBJE");
  return RECORD_TEXT.has(n.tag) && (inSource || cited) && record.tag !== "HEAD" ? scrub.record(text) : scrub.free(text);
}

/** Another text of a line, cut into lines as the file's writer cuts them; what else stands under it stays. */
function rewrite(n: RawNode, text: string): void {
  const w = new GedWriter();
  w.text(n.level, n.tag, text);
  const [first, ...rest] = rawLines(w.lines, n.level);
  n.line = n.xref ? `${n.level} ${n.xref} ${first!.line.slice(String(n.level).length + 1)}` : first!.line;
  n.value = first!.value;
  n.children = [...rest, ...n.children.filter((c) => !CONTINUES(c))];
}

/** Written lines of one value as nodes: the value's own, then its CONC and CONT. */
function rawLines(lines: string[], level: number): RawNode[] {
  return lines.map((line, i) => {
    const m = LINE.exec(line)!;
    return { level: i ? level + 1 : level, tag: m[3]!, value: m[4] ?? "", line, children: [] };
  });
}

/** The mode a file says it is protected by (1 _STROM_PRIVACY in its header) and how many of the living — none: a full file. */
export function privacyOf(text: string): { mode: Exclude<LivingMode, "full">; living?: number } | undefined {
  // the header alone: its lines up to the next record
  const rows = text.replace(/^﻿/u, "").split(/\r\n|\r|\n/, 2000);
  const start = rows.findIndex((l) => /^\s*0\s+HEAD\b/u.test(l));
  if (start < 0) return undefined;
  let mode: LivingMode | undefined;
  let living: number | undefined;
  for (let i = start + 1; i < rows.length && !/^\s*0\s/u.test(rows[i]!); i++) {
    const m = /^\s*1\s+_STROM_PRIVACY(?:\s+(\S+))?/u.exec(rows[i]!);
    if (m) {
      mode = livingModeOf(m[1]) ?? "hidden";
      const n = /^\s*2\s+_LIVING\s+(\d+)/u.exec(rows[i + 1] ?? "");
      if (n) living = Number(n[1]);
    }
  }
  if (!mode || mode === "full") return undefined;
  return { mode, ...(living !== undefined ? { living } : {}) };
}

/**
 * The same of a family tree of the Strom app in JSON: its field privacy (a mode, or { mode, living }) — none, false or
 * full: a full file.
 */
export function jsonPrivacyOf(data: unknown): { mode: Exclude<LivingMode, "full">; living?: number } | undefined {
  if (!data || typeof data !== "object" || Array.isArray(data)) return undefined;
  const p = (data as Record<string, unknown>).privacy;
  if (p === undefined || p === null || p === false) return undefined;
  const said = typeof p === "object" ? (p as Record<string, unknown>) : { mode: p };
  const word = typeof said.mode === "string" ? said.mode : said.mode === true ? "hidden" : undefined;
  const mode = word === undefined ? "hidden" : (livingModeOf(word) ?? "hidden");
  if (mode === "full") return undefined;
  const n = Number(said.living);
  return { mode, ...(Number.isInteger(n) && n >= 0 && said.living !== undefined ? { living: n } : {}) };
}

/** Of a GEDCOM's text or a JSON's, as a file of the family tree is read. */
export function treeFilePrivacyOf(text: string): { mode: Exclude<LivingMode, "full">; living?: number } | undefined {
  if (/^﻿?\s*[{[]/u.test(text)) {
    try {
      return jsonPrivacyOf(JSON.parse(text));
    } catch {
      return undefined;
    }
  }
  return privacyOf(text);
}
