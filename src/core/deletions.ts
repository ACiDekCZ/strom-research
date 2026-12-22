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
// The answers, and what each wrote, are in DELETIONS_FILE (sealed as the rest of quality/, travels with the research):
// decided once, never asked again; --undo puts the last answer back, and its things wait again.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { noteWhole, type Conflict, type ConflictGone, type Family, type Person } from "./model.ts";
import * as git from "./git.ts";
import { isArchive } from "./mode.ts";
import { now, type Tree } from "./tree.ts";
import { phrase } from "./phrases.ts";
import { displayName, lifespan, primaryName } from "./people.ts";
import { retractPerson } from "./actions.ts";
import { UsageError } from "./errors.ts";
import {
  backedDeletion,
  goneQuestion,
  noteLine,
  readGedcom,
  receivedAll,
  sameGone,
  storyText,
  SYNC_INBOX,
  takeAway,
  undoSteps,
  type Applied,
  type Change,
  type NotWritten,
  type Received,
  type Snapshot,
} from "./sync.ts";
import { foldText } from "./text.ts";
import { ui } from "../cli/ui.ts";
import { humanDay } from "../cli/human.ts";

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
}

// a send decided never changes: what it said is read once in a process
const saidOf = new Map<string, Said[]>();
const snaps = new Map<string, Snapshot | undefined>();
const stateHas = new Map<string, boolean>();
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
  const head = gones.length ? headOf(tree, r) : undefined;
  return keep(saidOf, k, gones.map((gone) => ({ gone, at: r.at, ...(head ? { head } : {}) })));
}

/** Whether the research at a commit had it: what the app was given (undefined: not known, the commit is not there). */
function hadAt(tree: Tree, head: string, g: Gone, owner: string): boolean {
  const k = `${tree.root}|${head}|${g.what}|${g.ref}|${owner}|${(g as ConflictGone).person ?? ""}|${(g as ConflictGone).at ?? ""}|${g.what === "name" ? g.text : ""}`;
  const known = stateHas.get(k);
  if (known !== undefined) return known;
  if (git.runGit(tree.root, ["cat-file", "-e", `${head}^{commit}`]).status !== 0) return keep(stateHas, k, true);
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
    return !!same && (g.what !== "note" || noteLine(same.note ?? "") === noteLine(e?.note ?? ""));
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

function found(tree: Tree): Found[] {
  if (isArchive(tree)) return [];
  const all = receivedAll(tree.root);
  const sends = all.filter((r) => (r.state === "written" || r.state === "nothing") && !!r.notWritten?.length).reverse();
  if (!sends.length) return [];
  const answered = new Set(readFile(tree).runs.flatMap((r) => [...r.taken, ...r.kept]));
  const first = new Map<string, Said>();
  for (const r of sends)
    for (const s of said(tree, r)) {
      const k = keyOf(s.gone);
      if (!answered.has(k) && !first.has(k)) first.set(k, s);
    }
  if (!first.size) return [];
  const asked = tree.list<Conflict>("conflict").filter((x) => !x.retracted && (x.gone || x.fact === "PERSON"));
  const nothing = NOTHING();
  const out: Found[] = [];
  for (const s of first.values()) {
    const g = s.gone;
    if (asked.some((x) => (g.what === "person" ? x.fact === "PERSON" && x.subject[0] === g.ref && x.claims.some((c) => c.value === "removed") : sameGone(x.gone, g as ConflictGone)))) continue;
    const one = described(tree, s, nothing);
    if (!one) continue;
    const owner = one.family ?? one.person!;
    if (s.head && !hadAt(tree, s.head, g, owner)) continue;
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
  return out;
}

/** The deletions of the Strom app the research only noted and still has, not decided yet: the oldest send first. */
export function deletionsNoted(tree: Tree): Deletion[] {
  return found(tree).map(({ gone: _g, ...d }) => d);
}

/** A line of the list as a person reads it: whose, what, when it was sent, whether a record gives it. */
export function deletionLine(d: Deletion, lang: string): string {
  return `${d.name} [${d.family ?? d.person}]${d.text ? ` – ${d.text}` : ""} · ${[ui(lang, "ui.wait.deleted.sent", { day: humanDay(d.sentAt, lang) }), ...(d.backed ? [ui(lang, "ui.wait.deleted.backed")] : [])].join(" · ")}`;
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
        applied.push({ do: "person.retract", id: d.gone.ref });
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
