// strom sync deleted: what the user deleted in the Strom app and the research, then an older strom, only said — "not
// written: gone" — and kept (1222). The sends are remembered in the inbox (`.strom/sync/received-*.json`), each with
// the changes it did not write: of those, the deletions of something the research still has are one item of What waits
// (W-D) with the whole list. The person takes away the ones they choose, or keeps all of them; nothing goes by itself.
//
// Never listed: what is gone from the research meanwhile; what a question asks about or asked about (a conflict with
// `gone`); what this list decided before; what the file's state of the research (_STROM_HEAD) never had — not deleted
// there; what a later send of the same state has again — put back in the app. A send that was taken back, or one that
// waits, says nothing. Not told by what a send keeps, so left out: the details of a fact, who it names, a file's and a
// source's fields. Only a research: an archive mirrors the app.
//
// And what nobody noted (B095): added in the app and taken back there while the research was busy, an older strom wrote the
// first send and took the last one for another window's (e0450c50) — it stayed in the research. Looked for once in the
// sends that strom took (lookForLeft), before any of them is tidied away, and kept beside them (LEFT_FILE). Listed only
// while it is as that send wrote it: given by a record, changed or asked about since, it is the research's.
//
// The answers, and what each wrote, are in DELETIONS_FILE (sealed as the rest of quality/, travels with the research):
// decided once, never asked again; --undo puts the last answer back, and its things wait again.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { noteWhole, type Conflict, type ConflictGone, type Event, type Family, type Hypothesis, type Person } from "./model.ts";
import * as git from "./git.ts";
import { isArchive } from "./mode.ts";
import { now, type Tree } from "./tree.ts";
import { phrase } from "./phrases.ts";
import { displayName, lifespan, primaryName } from "./people.ts";
import { retractPerson } from "./actions.ts";
import { UsageError } from "./errors.ts";
import { writeFileAtomic } from "./json.ts";
import {
  acrossUnwritten,
  APP_KEEPS,
  backedDeletion,
  appHolds,
  closest,
  exportSays,
  factNote,
  goneQuestion,
  noteLine,
  factKey,
  keptOnce,
  kindOf,
  LEFT_FILE,
  notLookedThrough,
  readGedcom,
  receivedAll,
  sameGone,
  sentCopy,
  snapshotAt,
  stillSaid,
  storyText,
  takeCouplesOf,
  STROM_NOTE_LINE,
  SYNC_INBOX,
  takeAway,
  undoSteps,
  type Applied,
  type Change,
  type NotWritten,
  type Received,
  type SFact,
  type SFamily,
  type Snapshot,
  type SyncInput,
} from "./sync.ts";
import { foldText } from "./text.ts";
import { ui } from "../cli/ui.ts";
import { humanDay } from "../cli/human.ts";
import { ofFolder } from "./remembered.ts";
import { addAll, keepOnly } from "./longlists.ts";

/** Where the person's answers are kept, with what each took away (for --undo). */
export const DELETIONS_FILE = "quality/deletions.json";

/** What was deleted: a person, or something of one or of a family. */
type Gone = ConflictGone | { what: "person"; ref: string };

export interface Deletion {
  /** Stable over time: d + 10 hexadecimal digits. */
  key: string;
  what: "person" | "fact" | "child" | "partner" | "name" | "note" | "story";
  person?: string;
  family?: string;
  event?: string;
  /** The fact's kind (BIRT…). */
  fact?: string;
  child?: string;
  /** Whose it is: the person, the couple. */
  name: string;
  /** What it is, in the research's language. */
  text: string;
  /** When the app first sent it deleted. */
  sentAt: string;
  /** A record gives it. */
  backed?: true;
}
interface Found extends Deletion {
  gone: Gone;
}

interface DeletionsFile {
  v: 1;
  /** The answers, the newest last: what was taken away and what kept, by its key, and what was written. */
  runs: { at: string; taken: string[]; kept: string[]; applied: Applied[] }[];
}

function readFile(tree: Tree): DeletionsFile {
  try {
    const f = JSON.parse(fs.readFileSync(path.join(tree.root, ...DELETIONS_FILE.split("/")), "utf8")) as Partial<DeletionsFile>;
    return { v: 1, runs: Array.isArray(f.runs) ? f.runs : [] };
  } catch {
    return { v: 1, runs: [] };
  }
}
const content = (f: DeletionsFile) => JSON.stringify(f, null, 2) + "\n";

/** What one send said gone, as the research has it named. */
interface Said {
  gone: Gone;
  at: string;
  /** The state of the research the file was made of, when the send still says it. */
  head?: string;
  /** Found by what the app was given (restOf): it had it. */
  given?: true;
  /** Found in the sends of an older strom (lookForLeft): how the research has it, untouched since the app sent it. */
  as?: string;
}

// a send decided never changes: what it said is read once in a process
const saidOf = ofFolder(new Map<string, Said[]>());
const snaps = ofFolder(new Map<string, Snapshot | undefined>());
const stateHas = ofFolder(new Map<string, boolean>());
const keep = <V>(m: Map<string, V>, k: string, v: V): V => {
  if (m.size > 2000) m.clear();
  m.set(k, v);
  return v;
};

const ID = { person: /^P\d+$/u, family: /^F\d+$/u, event: /^E\d+$/u };

function recordAt<T>(tree: Tree, rev: string, id: string): T | undefined {
  try {
    const text = git.showFiles(tree.root, rev, [`data/${id.startsWith("F") ? "families" : "persons"}/${id}.json`]).values().next().value;
    return text ? (JSON.parse(text) as T) : undefined;
  } catch {
    return undefined;
  }
}

/** The file of a send as it came, while the inbox keeps it. */
function fileOf(tree: Tree, r: Received): Snapshot | undefined {
  if (!r.keptAs) return undefined;
  const k = `${tree.root}|${r.intake}`;
  if (snaps.has(k)) return snaps.get(k);
  // (each is a whole tree: only a few are held)
  if (snaps.size >= 4) snaps.clear();
  let snap: Snapshot | undefined;
  try {
    const text = fs.readFileSync(path.join(tree.root, SYNC_INBOX, r.keptAs), "utf8");
    if (/^\uFEFF?0 HEAD/u.test(text)) snap = readGedcom(text.replace(/\r\n?/g, "\n"), "en", { media: false });
  } catch {
    // tidied meanwhile
  }
  snaps.set(k, snap);
  return snap;
}

/** The first lines of a kept send: the state of the research it stands on (the whole file read only when it must be). */
function headOf(tree: Tree, r: Received): string | undefined {
  const input = r.input ? tree.get<{ id: string; type: string; sync?: { head?: string } } & Person>(r.input) : undefined;
  if (input?.sync?.head) return input.sync.head;
  if (!r.keptAs) return undefined;
  try {
    const fd = fs.openSync(path.join(tree.root, SYNC_INBOX, r.keptAs), "r");
    try {
      const buf = Buffer.alloc(65536);
      const text = buf.toString("utf8", 0, fs.readSync(fd, buf, 0, buf.length, 0));
      return /^1 _STROM_HEAD ([0-9a-f]{7,64})\s*$/mu.exec(text)?.[1];
    } finally {
      fs.closeSync(fd);
    }
  } catch {
    return undefined;
  }
}

/** A change a send did not write, as the thing deleted; none when it is no deletion, or does not say of what. */
function goneFrom(tree: Tree, r: Received, n: NotWritten): Gone | undefined {
  // (an older strom kept no code)
  if (n.code ? n.code !== "gone" : n.why !== "report" || !n.kind.endsWith(".gone")) return undefined;
  const p = n.params ?? {};
  const person = n.person ?? p.person;
  const family = n.family ?? p.family;
  const owner = person ?? family;
  const whose = !!owner && (person ? ID.person : ID.family).test(owner);
  switch (n.kind) {
    case "person.gone":
      return person && ID.person.test(person) ? { what: "person", ref: person } : undefined;
    case "fact.gone":
    case "fact.note":
      return p.event && ID.event.test(p.event) ? { what: n.kind === "fact.gone" ? "fact" : "note", ref: p.event } : undefined;
    case "child.gone":
      return family && ID.family.test(family) && p.child && ID.person.test(p.child) ? { what: "child", ref: family, person: p.child } : undefined;
    case "partner.gone":
      return family && ID.family.test(family) && person && ID.person.test(person) ? { what: "partner", ref: family, person } : undefined;
    case "name.gone":
      return person && ID.person.test(person) && p.name ? { what: "name", ref: person, text: p.name } : undefined;
    case "note.gone": {
      // the send says its number then: which note that is, by the research as the send was counted
      const i = Number(p.note) - 1;
      if (!whose || !r.counted || !Number.isInteger(i) || i < 0) return undefined;
      const note = recordAt<Person | Family>(tree, r.counted, owner!)?.notes?.[i];
      if (!note) return undefined;
      // only the lines the file has no more, where it is kept (a note may have lost one line of several)
      const file = fileOf(tree, r);
      const there = file && (person ? file.persons.get(person)?.said : file.families.find((f) => f.xref === family)?.said);
      const lines = noteWhole(note).split(/\n+/).filter((l) => noteLine(l) && !(there && noteLine(there).includes(noteLine(l))));
      return lines.length ? { what: "note", ref: owner!, at: note.at, text: lines.join("\n") } : undefined;
    }
    case "story.gone": {
      if (!whose) return undefined;
      const story = r.counted ? recordAt<Person | Family>(tree, r.counted, owner!)?.story : undefined;
      return story ? { what: "story", ref: owner!, text: storyText(story.text) } : undefined;
    }
    default:
      return undefined;
  }
}

function said(tree: Tree, r: Received): Said[] {
  const k = `${tree.root}|${r.intake}|${r.state}|${r.notWritten?.length ?? 0}`;
  const had = saidOf.get(k);
  if (had) return had;
  const gones = (r.notWritten ?? []).map((n) => goneFrom(tree, r, n)).filter((g): g is Gone => !!g);
  const rest = untold(r) ? (restOf(tree, r, new Set(gones.map(keyOf)))?.gone ?? []) : [];
  const head = gones.length || rest.length ? headOf(tree, r) : undefined;
  return keep(saidOf, k, [...gones.map((gone) => ({ gone, at: r.at, ...(head ? { head } : {}) })), ...rest.map((gone) => ({ gone, at: r.at, given: true as const, ...(head ? { head } : {}) }))]);
}

/**
 * How many changes a send did not write beyond those it keeps (NOT_WRITTEN_KEPT) — of an older strom's: this one takes a
 * deletion away or asks about it, and says what it left (`unwritten`, `removed`).
 */
const untold = (r: Received): number => (r.unwritten || r.removed ? 0 : Math.max(0, (r.notWrittenCount ?? 0) - (r.notWritten?.length ?? 0)));

/** What a send deleted beyond the changes it keeps, and how many facts more it may have (`unsure`: a file without the facts' IDs has fewer of a kind). */
interface Rest {
  gone: Gone[];
  unsure: number;
}

/** Of a send, what it deleted beyond the changes it keeps: read once, kept beside the other caches. */
const REST = (r: Received) => path.join(".strom", "cache", `deleted-${r.intake}.json`);
const rests = ofFolder(new Map<string, Rest | null>());

/**
 * What a send deleted beyond the changes it keeps: what the app was given (the research at the file's state) and the file
 * has no more. Undefined where it cannot be told: the file tidied, the state not in the history, only a part of the tree
 * sent, more of it than the send said it did not write — then without what is told by its words alone (UNSURE_FIRST),
 * only counted, and nothing where the rest is still more. The facts of a kind the file has nowhere are not of that number:
 * an older strom took such a kind for one the app does not keep and said nothing of them (found by the verifier: one
 * trade and one death deleted with 59 people, all of it only counted).
 */
function restOf(tree: Tree, r: Received, known: Set<string>): Rest | undefined {
  const k = `${tree.root}|${r.intake}`;
  const had = rests.get(k);
  if (had !== undefined) return had ?? undefined;
  const file = path.join(tree.root, REST(r));
  try {
    const kept = JSON.parse(fs.readFileSync(file, "utf8")) as { v?: number; gone?: Gone[]; unsure?: number };
    if (kept.v === 2 && Array.isArray(kept.gone)) return keep(rests, k, { gone: kept.gone, unsure: kept.unsure ?? 0 }) ?? undefined;
  } catch {
    // not looked up yet
  }
  const sent = fileOf(tree, r);
  const head = sent && headOf(tree, r);
  const given = head ? snapshotAt(tree, head) : undefined;
  const all = sent && given && sent.persons.size >= given.persons.size / 2 ? goneBetween(tree, r, given, sent) : undefined;
  if (!all) return keep(rests, k, null) ?? undefined;
  const found = all.gone.filter((g) => !known.has(keyOf(g)));
  const over = (gs: Gone[]) => gs.filter((g) => !all.unsaid.has(g)).length > untold(r);
  let gone = found;
  for (const what of UNSURE_FIRST) if (over(gone)) gone = gone.filter((g) => g.what !== what);
  if (over(gone)) return keep(rests, k, null) ?? undefined;
  const counted = gone.filter((g) => !all.unsaid.has(g)).length;
  const rest: Rest = { gone, unsure: Math.max(0, Math.min(all.unsure + found.length - gone.length, untold(r) - counted)) };
  if (!tree.dryRun) {
    try {
      writeFileAtomic(file, JSON.stringify({ v: 2, ...rest }));
    } catch {
      // a read-only folder: the file is only a help
    }
  }
  return keep(rests, k, rest) ?? undefined;
}

/** What is left out first where more is found than the send did not write: told by its words, which the app may keep in another shape; a person, a fact, a child has a number. */
const UNSURE_FIRST: readonly Gone["what"][] = ["note", "story", "name"];

/** What a state had and a file made of it has no more — only what is surely deleted: a fact changed, a child moved to other parents, a couple gone whole are none. */
function goneBetween(tree: Tree, r: Received, given: Snapshot, sent: Snapshot): Rest & { unsaid: Set<Gone> } {
  const out: Gone[] = [];
  const unsaid = new Set<Gone>();
  let unsure = 0;
  const kindsOf = (all: Iterable<{ facts: SFact[] }>) => new Set([...all].flatMap((x) => x.facts.map((f) => kindOf(f.kind))));
  const kinds = { person: kindsOf(sent.persons.values()), family: kindsOf(sent.families) };
  type Says = { said?: string; story?: { text: string } };
  /**
   * Of a note the research itself wrote (`text`, of the record), the lines the app was given (`was`) that are nowhere in
   * what the file says of their owner (`now`): what strom says beside it for the app (a fact's status, a record's words)
   * is no line of it, and the app keeps a birth's or a marriage's note in the person's or the couple's. One the file has
   * an edit of is changed, not deleted.
   */
  const linesGone = (text: string, was: string, now: string): string[] => {
    const [had, has] = [noteLine(was), noteLine(now)];
    const off = text.split(/\n+/).filter((l) => noteLine(l) && had.includes(noteLine(l)) && !stillSaid(has, noteLine(l)));
    if (!off.length) return [];
    const fresh = now.split(/\n+/).map(noteLine).filter((l) => l && !had.includes(l));
    return off.filter((l) => !fresh.some((x) => closest([{ line: noteLine(l) }], x, 0.5)));
  };
  const recordOf = (owner: string) => (r.counted ? recordAt<Both>(tree, r.counted, owner) : undefined);
  const ownLines = (t: string | undefined) => (t ? (factNote(t)?.split("\n") ?? []) : []).filter((l) => !STROM_NOTE_LINE.test(l) && !exportSays(l));
  const facts = (of: "person" | "family", owner: string, was: SFact[], now: SFact[], said: { was: string; now: string }) => {
    // by its ID; in a file without it (an older app, a fact said anew) by what it says — one of the kind left over may be any of the missing
    const left = now.filter((x) => !x.eid && !x.id);
    const missing: SFact[] = [];
    for (const f of was) {
      if (!f.id || !ID.event.test(f.id)) continue;
      let same = now.find((x) => x.eid === f.id || x.id === f.id);
      const i = same ? -1 : left.findIndex((x) => factKey(x) === factKey(f));
      if (i >= 0) same = left.splice(i, 1)[0];
      if (!same) {
        // (none the sync itself takes as deleted: a further marriage of a couple, a birth of nothing)
        if (!keptOnce(of === "family" ? { family: owner } : {}, f, now, sent.fields ? was : []) && !!appHolds(f, of === "family")) missing.push(f);
        continue;
      }
      // the whole note of the fact, as the research wrote it (looked up only where a line of it is missing)
      const given = ownLines(f.note);
      if (!given.length || linesGone(given.join("\n"), said.was, said.now).length < given.length) continue;
      const own = ownLines(recordOf(owner)?.events.find((e) => e.id === f.id)?.note);
      if (own.length && own.every((l) => given.includes(l))) out.push({ what: "note", ref: f.id });
    }
    for (const kind of new Set(missing.map((f) => f.kind))) {
      const lost = missing.filter((f) => f.kind === kind);
      const other = left.filter((x) => x.kind === kind).length;
      // a kind the file has nowhere: deleted only where the app surely keeps it, as the sync itself takes it
      const nowhere = !kinds[of].has(kindOf(kind));
      if (nowhere && !(sent.appTree && APP_KEEPS.has(kind))) continue;
      if (other) {
        unsure += Math.max(0, lost.length - other);
        continue;
      }
      for (const f of lost) {
        const g: Gone = { what: "fact", ref: f.id! };
        out.push(g);
        if (nowhere) unsaid.add(g);
      }
    }
  };
  const words = (owner: string, was: Says, now: Says) => {
    const [had, has] = [was.said ?? "", now.said ?? ""];
    for (const note of (noteLine(had) !== noteLine(has) ? recordOf(owner)?.notes : undefined) ?? []) {
      const lines = linesGone(noteWhole(note), had, has);
      if (lines.length) out.push({ what: "note", ref: owner, at: note.at, text: lines.join("\n") });
    }
    if (was.story?.text.trim() && !now.story?.text.trim()) out.push({ what: "story", ref: owner, text: storyText(was.story.text) });
  };
  for (const [id, was] of given.persons) {
    if (!ID.person.test(id)) continue;
    const now = sent.persons.get(id);
    if (!now) {
      out.push({ what: "person", ref: id });
      continue;
    }
    facts("person", id, was.facts, now.facts, { was: was.said ?? "", now: now.said ?? "" });
    for (const n of was.names.slice(1)) if (![...now.names, ...(now.married ?? [])].some((x) => plainName(x) === plainName(n))) out.push({ what: "name", ref: id, text: n });
    words(id, was, now);
  }
  const couple = (f: SFamily) => [...f.partners].sort().join();
  for (const was of given.families) {
    const id = was.xref;
    if (!id || !ID.family.test(id)) continue;
    const same = sent.families.filter((f) => couple(f) === couple(was));
    const now = same[0] ?? sent.families.find((f) => f.xref === id && f.partners.length < was.partners.length && f.partners.every((x) => was.partners.includes(x)));
    if (!now) continue;
    if (!same.length) for (const p of was.partners) if (!now.partners.includes(p) && sent.persons.has(p)) out.push({ what: "partner", ref: id, person: p });
    for (const c of was.children) if (sent.persons.has(c) && !sent.families.some((f) => f.partners.length && f.children.includes(c))) out.push({ what: "child", ref: id, person: c });
    const all = same.length ? same : [now];
    const says: Says = { said: all.map((f) => f.said ?? "").join("\n"), story: all.find((f) => f.story)?.story };
    facts("family", id, was.facts, all.flatMap((f) => f.facts), { was: was.said ?? "", now: says.said! });
    words(id, was, says);
  }
  return { gone: out, unsure, unsaid };
}

/** Whether the research at a commit had it: what the app was given (undefined: not known, the commit is not there). */
function hadAt(tree: Tree, head: string, g: Gone, owner: string): boolean {
  const k = `${tree.root}|${head}|${g.what}|${g.ref}|${owner}|${(g as ConflictGone).person ?? ""}|${(g as ConflictGone).at ?? ""}|${g.what === "name" ? g.text : ""}`;
  const known = stateHas.get(k);
  if (known !== undefined) return known;
  if (!git.hasCommit(tree.root, head)) return keep(stateHas, k, true);
  const rec = recordAt<Both>(tree, head, owner);
  return keep(stateHas, k, !!rec && !rec.retracted && recordHas(rec, g));
}

type Both = Omit<Person, "type"> & Omit<Family, "type">;
function recordHas(rec: Both, g: Gone): boolean {
  if (g.what === "person") return true;
  if (g.ref.startsWith("E")) return rec.events.some((e) => e.id === g.ref && !e.retracted && (g.what !== "note" || !!e.note));
  switch (g.what) {
    case "child":
      return rec.children.some((x) => x.person === g.person);
    case "partner":
      return rec.partners.includes(g.person!);
    case "name":
      return rec.names.some((n) => plainName(`${n.given} ${n.surname}`) === plainName(g.text ?? ""));
    case "note":
      return rec.notes.some((n) => n.at === g.at);
    default:
      return !!rec.story;
  }
}

const plainName = (n: string) => foldText(n.replace(/\//g, " ")).replace(/\s+/gu, " ").trim();

/** Whether a send's file has it: put back in the app since it was deleted there. */
function fileHas(tree: Tree, snap: Snapshot, g: Gone, owner: string): boolean {
  const p = snap.persons.get(owner);
  const rec = owner.startsWith("F") ? tree.get<Family>(owner) : undefined;
  const partners = [...(rec?.partners ?? [])].sort().join();
  const f = rec ? (snap.families.find((x) => x.xref === owner) ?? snap.families.find((x) => [...x.partners].sort().join() === partners)) : undefined;
  if (g.what === "person") return !!p;
  if (g.ref.startsWith("E")) {
    const e = tree.get<Person | Family>(owner)?.events.find((x) => x.id === g.ref);
    const same = (p ?? f)?.facts.find((x) => x.eid === g.ref || x.id === g.ref || (!x.eid && !x.id && !!e && x.kind === e.kind && foldText(x.date ?? "") === foldText(e.date ?? "") && foldText(x.place ?? "") === foldText(e.place ?? "") && foldText(x.value ?? "") === foldText(e.value ?? "")));
    // (the app keeps a birth's or a marriage's note in the person's or the couple's)
    const there = noteLine((p ?? f)?.said ?? "");
    return !!same && (g.what !== "note" || (e?.note ?? "").split(/\n+/).every((l) => stillSaid(there, noteLine(l))));
  }
  switch (g.what) {
    case "child":
      return !!f?.children.includes(g.person!);
    case "partner":
      return !!f?.partners.includes(g.person!);
    case "name":
      return !!p?.names.some((n) => plainName(n) === plainName(g.text ?? ""));
    case "note": {
      const there = noteLine((p ?? f)?.said ?? "");
      return (g.text ?? "").split("\n").every((l) => there.includes(noteLine(l)));
    }
    default:
      return storyText((p ?? f)?.story?.text ?? "") === g.text;
  }
}

function keyOf(g: Gone): string {
  const c = g as ConflictGone;
  return `d${crypto.createHash("sha256").update([g.what, g.ref, c.person ?? "", c.at ?? "", g.what === "name" ? plainName(c.text ?? "") : ""].join("\u0000")).digest("hex").slice(0, 10)}`;
}

/** The file with nothing in it: the words of what is gone are the research's own. */
const NOTHING = () => readGedcom("0 HEAD\n0 TRLR\n");

/** The deletion as a person reads it; none where the research has it no more (or not as it was sent). */
function described(tree: Tree, s: Said, nothing: Snapshot): Found | undefined {
  const g = s.gone;
  const key = keyOf(g);
  const backed = backedDeletion(tree, g.what === "person" ? { person: g.ref } : {}, g.what === "person" ? undefined : (g as ConflictGone)) ? { backed: true as const } : {};
  if (g.what === "person") {
    const p = tree.get<Person>(g.ref);
    if (!p || p.type !== "person" || p.retracted || p.mergedInto) return undefined;
    // (the person a research is of stays: it needs them)
    if (tree.list<{ id: string; focus?: string } & Conflict>("research").some((r) => r.focus === p.id)) return undefined;
    return { key, what: "person", person: p.id, name: displayName(p), text: ui(tree.lang, "ui.wait.deleted.person", { years: lifespan(p) }).replace(/[\s,]+$/u, ""), sentAt: s.at, ...backed, gone: g };
  }
  const c = g as ConflictGone;
  if (c.what === "name") {
    // the name the person goes by, or one the research has no more
    const p = tree.get<Person>(c.ref);
    if (!p || p.names.length < 2 || !p.names.some((n) => n !== primaryName(p) && plainName(`${n.given} ${n.surname}`) === plainName(c.text ?? ""))) return undefined;
  }
  if (c.what === "story" && storyText(tree.get<Person | Family>(c.ref)?.story?.text ?? "") !== c.text) return undefined;
  const q = goneQuestion(tree, {} as Change, c, nothing);
  if (!q) return undefined;
  const e = c.ref.startsWith("E") ? c.ref : undefined;
  const owner = e ? tree.factOwners(e)[0] : c.ref;
  if (!owner) return undefined;
  const text = c.what === "note" && !e ? `„${c.text!.split("\n").join(" / ")}“` : q.text;
  return {
    key,
    what: c.what as Deletion["what"],
    ...(owner.startsWith("F") ? { family: owner } : { person: owner }),
    ...(c.what === "partner" ? { person: c.person! } : {}),
    ...(e ? { event: e, fact: q.fact } : {}),
    ...(c.what === "child" ? { child: c.person! } : {}),
    name: q.who,
    text: [q.what, text].filter(Boolean).join(": "),
    sentAt: s.at,
    ...backed,
    gone: g,
  };
}

interface LeftFile {
  v: 1;
  /** The sends looked through (R…). */
  looked: string[];
  found: (Said & { head: string; as: string })[];
}

function leftFile(root: string): LeftFile {
  try {
    const f = JSON.parse(fs.readFileSync(path.join(root, LEFT_FILE), "utf8")) as Partial<LeftFile>;
    if (f.v === 1) return { v: 1, looked: Array.isArray(f.looked) ? f.looked : [], found: Array.isArray(f.found) ? f.found : [] };
  } catch {
    // none looked through yet
  }
  return { v: 1, looked: [], found: [] };
}

/** What cannot be kept (a folder strom only reads) is looked for once in a process. */
const lefts = ofFolder(new Map<string, LeftFile>());

/**
 * What the sends an older strom took left in the research though the app had taken it back (above): each of them looked
 * through once, by itself with the first look at what waits after an update — what it found stays known when the sends
 * are tidied away. An archive's too: nothing is asked there, it is only found while it can be.
 */
export function lookForLeft(tree: Tree, all: readonly Received[] = receivedAll(tree.root)): LeftFile {
  const fresh = notLookedThrough(tree.root, all);
  if (!fresh.length) return leftFile(tree.root);
  const k = `${tree.root}|${fresh.map((r) => r.intake).join()}`;
  const had = lefts.get(k);
  // (looked for by a dry run: kept now)
  if (had) return keepLeft(tree, had);
  const byIntake = new Map(all.map((r) => [r.intake, r]));
  const found: LeftFile["found"] = [];
  for (const r of [...fresh].reverse())
    try {
      addAll(found, leftBy(tree, r, byIntake));
    } catch {
      // unreadable: nothing sure of it
    }
  const kept = leftFile(tree.root);
  const there = new Set(all.map((r) => r.intake));
  const known = new Set(kept.found.map((s) => keyOf(s.gone)));
  const now: LeftFile = {
    v: 1,
    looked: [...kept.looked.filter((x) => there.has(x)), ...fresh.map((r) => r.intake)],
    found: [...kept.found, ...found.filter((s) => !known.has(keyOf(s.gone)) && known.add(keyOf(s.gone)))],
  };
  return keepLeft(tree, keep(lefts, k, now));
}

function keepLeft(tree: Tree, f: LeftFile): LeftFile {
  if (!tree.dryRun)
    try {
      writeFileAtomic(path.join(tree.root, LEFT_FILE), JSON.stringify(f));
    } catch {
      // a read-only folder: known in this process only
    }
  return f;
}

/** What one send of an older strom lacks of what the sends before it brought, still in the research as they wrote it. */
function leftBy(tree: Tree, r: Received, all: Map<string, Received>): LeftFile["found"] {
  const across = acrossUnwritten(tree, r, all);
  if (!across) return [];
  const { was, now, head, sends } = across;
  const wrote = new Map<string, { gone: Gone; nth: number }>();
  const facts = new Map<string, Event[]>();
  sends.forEach(({ commit, input }, nth) => {
    for (const a of tree.get<SyncInput>(input)?.sync?.applied ?? []) {
      const gone = broughtBy(a);
      if (!gone) continue;
      wrote.set(keyOf(gone), { gone, nth });
      if (gone.what !== "fact") continue;
      const owner = tree.factOwners(gone.ref)[0];
      const e = owner ? recordAt<Both>(tree, commit, owner)?.events.find((x) => x.id === gone.ref) : undefined;
      if (owner && e) facts.set(owner, [...(facts.get(owner) ?? []), e]);
    }
  });
  if (!wrote.size) return [];
  // the facts the app sent new have no number in its file: the research's, by what they say (else the only one of the kind)
  for (const [owner, events] of facts) {
    const theirs = (was.persons.get(owner) ?? was.families.find((f) => f.xref === owner))?.facts.filter((f) => !f.id && !f.eid) ?? [];
    const open = events.filter((e) => {
      const f = theirs.find((x) => !x.id && factKey(x) === factKey({ ...e, confirmed: "" } as SFact));
      if (f) f.id = e.id;
      return !f;
    });
    for (const e of open) {
      const alike = theirs.filter((x) => !x.id && kindOf(x.kind) === kindOf(e.kind));
      if (alike.length === 1 && open.filter((x) => kindOf(x.kind) === kindOf(e.kind)).length === 1) alike[0]!.id = e.id;
    }
  }
  const out: LeftFile["found"] = [];
  for (const gone of goneBetween(tree, r, was, now).gone) {
    const by = wrote.get(keyOf(gone));
    const as = by && untouched(tree, gone, sends.slice(by.nth).map((x) => x.commit));
    if (as) out.push({ gone, at: r.at, head, given: true, as });
  }
  if (!out.length) return out;
  // sent again since of the same state of the research, and there again: put back in the app
  for (const x of all.values()) {
    // (of the same moment: which came first is not told, so it counts)
    if (x.intake === r.intake || x.at < r.at || x.tree !== r.tree || (x.state !== "written" && x.state !== "nothing")) continue;
    const later = sentCopy(tree, x);
    if (!later || later.head !== head) continue;
    const lacks = new Set(goneBetween(tree, x, was, later).gone.map(keyOf));
    keepOnly(out, (s) => lacks.has(keyOf(s.gone)));
  }
  return out;
}

/** What a step of a sync brought new, as the thing it would be deleted as; none: it changed something there was. */
function broughtBy(a: Applied): Gone | undefined {
  const before = typeof a.before === "string" ? a.before : undefined;
  switch (a.do) {
    case "person.add":
      return { what: "person", ref: a.id };
    case "event.add":
      return a.before === undefined ? { what: "fact", ref: a.id } : undefined;
    case "child.add":
      return before ? { what: "child", ref: a.id, person: before } : undefined;
    case "partner.add":
      return before ? { what: "partner", ref: a.id, person: before } : undefined;
    case "name.add":
      return before ? { what: "name", ref: a.id, text: before.replace("|", " ") } : undefined;
    case "note.add":
      return before && !a.id.startsWith("S") ? { what: "note", ref: a.id, at: before } : undefined;
    case "event.note":
      return before && (JSON.parse(before) as { note?: string | null }).note === null ? { what: "note", ref: a.id } : undefined;
    case "story.edit":
      return before && (JSON.parse(before) as { story?: unknown }).story === null ? { what: "story", ref: a.id } : undefined;
    default:
      return undefined;
  }
}

/**
 * How the research has it, when nobody but the app touched it: as the send that brought it left it, up to now — between
 * two sends of the app the same (`commits`: that send and those after it). Undefined: somebody did, or it is gone.
 */
function untouched(tree: Tree, g: Gone, commits: string[]): string | undefined {
  const is = lookOf(tree, g);
  for (const [i, c] of commits.entries()) {
    const after = lookOf(tree, g, c);
    const next = commits[i + 1];
    if (!after || after !== (next ? lookOf(tree, g, `${next}^`) : is)) return undefined;
  }
  return is;
}

/** A thing of the research in a word: what it says and what it stands on (now, or at a commit); none: not there. */
function lookOf(tree: Tree, g: Gone, rev?: string): string | undefined {
  const c = g as ConflictGone;
  const owner = g.ref.startsWith("E") ? tree.factOwners(g.ref)[0] : g.ref;
  const rec = owner ? (rev ? recordAt<Both>(tree, rev, owner) : (tree.get<Person | Family>(owner) as Both | undefined)) : undefined;
  if (!rec || rec.retracted) return undefined;
  const fact = ({ origin: _o, share: _s, roleAt: _r, ...e }: Event) => e;
  let said: unknown;
  if (g.what === "person") {
    // with the couples and the parents they are in: someone given a family by the research is its own
    const families = rev
      ? git.showFiles(tree.root, rev, familiesOf(tree, g.ref).map((f) => `data/families/${f.id}.json`))
      : new Map(familiesOf(tree, g.ref).map((f) => [f.id, JSON.stringify(f)]));
    const ties = [...families.values()].filter((t): t is string => !!t).map((t) => JSON.parse(t) as Family).map((f) => [f.id, f.retracted ? [] : [f.partners.includes(g.ref), f.children.find((x) => x.person === g.ref) ?? null]]);
    said = [rec.names, (rec as { sex?: string }).sex, rec.events.map(fact), rec.notes, rec.story, ties.sort((a, b) => String(a[0]).localeCompare(String(b[0])))];
  } else if (g.ref.startsWith("E")) {
    const e = rec.events.find((x) => x.id === g.ref && !x.retracted);
    said = e && (g.what === "note" ? e.note : fact(e));
  } else if (g.what === "child") said = rec.children.find((x) => x.person === c.person);
  else if (g.what === "partner") said = rec.partners.includes(c.person!) ? c.person : undefined;
  else if (g.what === "name") said = rec.names.find((n) => plainName(`${n.given} ${n.surname}`) === plainName(c.text ?? ""));
  else if (g.what === "note") said = rec.notes.find((n) => n.at === c.at);
  else said = rec.story;
  return said === undefined ? undefined : crypto.createHash("sha256").update(JSON.stringify(said)).digest("hex").slice(0, 16);
}

const familiesOf = (tree: Tree, id: string) => tree.list<Family>("family").filter((f) => f.partners.includes(id) || f.children.some((x) => x.person === id));

/** What is found left (lookForLeft) and nobody touched since: neither changed nor given by a record, no question or hypothesis of it. */
function stillLeft(tree: Tree, s: Said): boolean {
  const g = s.gone;
  if (lookOf(tree, g) !== s.as || backedDeletion(tree, g.what === "person" ? { person: g.ref } : {}, g.what === "person" ? undefined : (g as ConflictGone))) return false;
  const ids = [g.ref, ...((g as ConflictGone).person ? [(g as ConflictGone).person!] : [])];
  return ![...tree.list<Conflict>("conflict"), ...tree.list<Hypothesis>("hypothesis")].some((x) => {
    if (x.retracted) return false;
    const text = JSON.stringify(x);
    return ids.every((id) => text.includes(`"${id}"`));
  });
}

/** What waits, and how many changes more the sends of it did not write that nothing tells any more what they were. */
function found(tree: Tree): Found[] {
  return noted(tree).list;
}

function noted(tree: Tree): { list: Found[]; more: number } {
  const none = { list: [], more: 0 };
  const all = receivedAll(tree.root);
  const left = lookForLeft(tree, all).found;
  if (isArchive(tree)) return none;
  const sends = all.filter((r) => (r.state === "written" || r.state === "nothing") && !!r.notWritten?.length).reverse();
  if (!sends.length && !left.length) return none;
  const answered = new Set(readFile(tree).runs.flatMap((r) => [...r.taken, ...r.kept]));
  const first = new Map<string, Said>();
  for (const r of sends)
    for (const s of said(tree, r)) {
      const k = keyOf(s.gone);
      if (!answered.has(k) && !first.has(k)) first.set(k, s);
    }
  // (after what was noted: a later send may have noted the same of a copy that never had it, which asks nothing)
  const those = [...first.values(), ...left.filter((s) => !answered.has(keyOf(s.gone)) && stillLeft(tree, s))];
  if (!those.length) return none;
  const asked = tree.list<Conflict>("conflict").filter((x) => !x.retracted && (x.gone || x.fact === "PERSON"));
  const nothing = NOTHING();
  const out: Found[] = [];
  for (const s of those) {
    const g = s.gone;
    if (s.as && out.some((d) => d.key === keyOf(g))) continue;
    if (asked.some((x) => (g.what === "person" ? x.fact === "PERSON" && x.subject[0] === g.ref && x.claims.some((c) => c.value === "removed") : sameGone(x.gone, g as ConflictGone)))) continue;
    const one = described(tree, s, nothing);
    if (!one) continue;
    const owner = one.family ?? one.person!;
    if (s.head && !s.given && !hadAt(tree, s.head, g, owner)) continue;
    // sent again of the same state of the research (never loaded since) and there again: put back in the app
    const back = all.some((r) => {
      if (r.at <= s.at || (r.state !== "written" && r.state !== "nothing") || !r.keptAs || !s.head || headOf(tree, r) !== s.head) return false;
      const k = `${tree.root}|has|${r.intake}|${one.key}`;
      const known = stateHas.get(k);
      if (known !== undefined) return known;
      const snap = fileOf(tree, r);
      return snap ? keep(stateHas, k, fileHas(tree, snap, g, owner)) : false;
    });
    if (!back) out.push(one);
  }
  if (left.length) out.sort((a, b) => a.sentAt.localeCompare(b.sentAt));
  const from = new Set(out.map((d) => d.sentAt));
  const more = sends
    .filter((r) => from.has(r.at) && untold(r))
    .reduce((n, r) => {
      const rest = rests.get(`${tree.root}|${r.intake}`);
      return n + (rest === null ? untold(r) : (rest?.unsure ?? 0));
    }, 0);
  return { list: out, more };
}

/** The deletions of the Strom app the research only noted and still has, not decided yet: the oldest send first. */
export function deletionsNoted(tree: Tree): Deletion[] {
  return found(tree).map(({ gone: _g, ...d }) => d);
}

/**
 * Beside the list: how many changes more the same sends did not write (an older strom kept the first ones only) that
 * nothing tells any more — the file of the send tidied away; deletions may be among them. 0: the list is whole.
 */
export function deletionsUntold(tree: Tree): number {
  return noted(tree).more;
}

/** A line of the list as a person reads it: whose, what, when it was sent, whether a record gives it. */
export function deletionLine(d: Deletion, lang: string): string {
  return `${d.name} [${d.family ?? d.person}]${d.text ? ` – ${d.text}` : ""} · ${[ui(lang, "ui.wait.deleted.sent", { day: humanDay(d.sentAt, lang) }), ...(d.backed ? [ui(lang, "ui.wait.deleted.backed")] : [])].join(" · ")}`;
}

/** What each answer to the list took away, the oldest first (core/sync.ts: a couple put back in the app). */
export function deletionRuns(tree: Tree): { at: string; applied: Applied[] }[] {
  return readFile(tree).runs;
}

export interface DeletionsAnswer {
  taken: number;
  kept: number;
  /** Asked to go, but no longer in the list: gone or decided meanwhile. */
  missing: string[];
}

const none = () => new UsageError("no deletion of the Strom app waits to be decided", { hint: "strom sync deleted", code: "sync.deleted.none" });

/**
 * The person's answer: those of `take` taken away, each with its history, every other one kept (`take` empty: all kept).
 * One operation of the history, never asked again. None of `take` in the list any more: nothing is written — the rest
 * is not kept on a choice that no longer holds. Call inside withTreeLock.
 */
export function answerDeletions(tree: Tree, take: readonly string[]): DeletionsAnswer {
  const list = found(tree);
  const wanted = new Set(take.map((k) => k.trim().toLowerCase()));
  const missing = [...wanted].filter((k) => !list.some((d) => d.key === k));
  if (!list.length || (wanted.size && missing.length === wanted.size)) throw none();
  const why = phrase(tree.lang, "archive.removed");
  const applied: Applied[] = [];
  const taken: string[] = [];
  // a person the last: what is of them is taken off while they are there
  const chosen = list.filter((d) => wanted.has(d.key)).sort((a, b) => Number(a.what === "person") - Number(b.what === "person"));
  for (const d of chosen) {
    try {
      if (d.gone.what === "person") {
        retractPerson(tree, d.gone.ref, why);
        applied.push({ do: "person.retract", id: d.gone.ref }, ...takeCouplesOf(tree, d.gone.ref, why));
      } else {
        const did = takeAway(tree, d.gone as ConflictGone, why);
        if (!did.length) {
          missing.push(d.key);
          continue;
        }
        applied.push(...did);
      }
      taken.push(d.key);
    } catch (e) {
      // changed since, or of two facts of one number: it stays, said
      if (!(e instanceof UsageError)) throw e;
      missing.push(d.key);
    }
  }
  const kept = list.filter((d) => !wanted.has(d.key)).map((d) => d.key);
  const file = readFile(tree);
  tree.putMany([], [{ rel: DELETIONS_FILE, content: content({ ...file, runs: [...file.runs, { at: now(), taken, kept, applied }] }) }], {
    op: "sync.deleted",
    targets: [...new Set(applied.map((a) => a.id))],
    summary: `Deleted in the Strom app earlier: ${taken.length} taken away, ${kept.length} kept (sync deleted)`,
  });
  return { taken: taken.length, kept: kept.length, missing };
}

/** The last answer taken back: what it took away is there again, and all of it waits again. Call inside withTreeLock. */
export function undoDeletions(tree: Tree): { restored: number } {
  const file = readFile(tree);
  const last = file.runs.at(-1);
  if (!last) throw new UsageError("no answer about the deletions of the Strom app to take back", { hint: "strom sync deleted", code: "sync.deleted.none" });
  undoSteps(tree, last.applied, "sync deleted --undo");
  tree.putMany([], [{ rel: DELETIONS_FILE, content: content({ ...file, runs: file.runs.slice(0, -1) }) }], {
    op: "sync.deleted.undo",
    targets: [...new Set(last.applied.map((a) => a.id))],
    summary: `The answer about what was deleted in the Strom app taken back: ${last.taken.length} there again (sync deleted --undo)`,
  });
  return { restored: last.taken.length };
}
