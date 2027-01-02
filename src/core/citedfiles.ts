// What a family tree of another program cites for its facts (spec 214): the note, the words and the images its author put
// at a citation. The import itself (core/import.ts) keeps the title and the page in the fact's note; here
//   1. planCited/addCited: a citation with something of its own (NOTE, DATA/TEXT, OBJE) becomes a source of the
//      research at the same fact — the note word for word, the transcript marked as somebody's, unverified — nothing of
//      the disk read;
//   2. filesOf, foldersOf, lookFor, storeFound, keepFound: its files, only once the person said yes to the folders.
//
// The file is somebody else's: a path in it may name anything on this computer (a key, the settings, another research, a
// server). So before the yes nothing of the disk is asked, not even whether a file is there; after it only a plain file
// in a folder the person saw, reached by no link, never of strom's own folders, and only an image or a PDF by its content.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { child, children, parseGedcomText, val, type GedNode } from "../gedcom/parse.ts";
import { UsageError } from "./errors.ts";
import { importDate, readGedName, stromAppFile } from "./import.ts";
import { removeRetrying } from "./json.ts";
import { MATERIAL_TITLE_MAX } from "./material.ts";
import { fileSha256, isWhole, MAX_CLIPS, sharedMediaPath, storeExtOf } from "./media.ts";
import { eventKind, FAMILY_EVENT_KINDS, treeNoteText, type Citation, type Clip, type Event, type Family, type Input, type Media, type Name, type Note, type Person, type Source } from "./model.ts";
import { freeBytes, ORIGINAL_RESERVE, originalProblem, originalType } from "./originals.ts";
import { sameName } from "./people.ts";
import { phrase } from "./phrases.ts";
import { recordsBySha } from "./shaindex.ts";
import { now, type Tree } from "./tree.ts";
import { imageSizeOfFile } from "../image/index.ts";
import { copyInto } from "./inside.ts";

// ── the citations ───────────────────────────────────────────────────────

/** What one citation of the file says of its own. */
interface Draft {
  key: string;
  title?: string;
  author?: string;
  page?: string;
  date?: string;
  note?: string;
  text?: string;
  files: GedFileRef[];
}

/** A file an OBJE names: its path as written, its title. */
interface GedFileRef {
  file: string;
  title?: string;
}

/** What of the citations the research does not take: said after an import (K2.1). */
export interface CitedNotTaken {
  /** Citations of a person as a whole, or of a name or a couple with nothing of their own. */
  whole: number;
  /** Citations whose fact is not in the research, or not certain which one it is. */
  unplaced: number;
  /** Files named by an address on the internet: never downloaded. */
  urls: number;
  /** Files at the sources themselves (OBJE of a SOUR record), at no citation. */
  sources: number;
  /** Lines of a citation the research has no place for (QUAY, EVEN, a program's own), by tag. */
  tags: Record<string, number>;
}

export interface CitedPlan {
  /** The import's source (S…). */
  source: string;
  /** Sources to add, each with the facts that cite it. */
  add: { draft: Draft; at: Place[] }[];
  /** A source of the same content the research has already, cited at facts it is not at yet (a first import only). */
  more: { id: string; at: Place[] }[];
  /** Citations the research has already. */
  have: number;
  unplaced: { xref: string; tag: string }[];
  notTaken: CitedNotTaken;
  /** Records of media the file names from somewhere, and links to media right under its people and couples: seen here. */
  media: { objects: number; links: number };
  /** Every citation's content with files, in the research or not yet: its mark. */
  keys: Set<string>;
  /** The files at a person, a couple or a fact of theirs, at no citation. */
  loose: (GedFileRef & { owner: string })[];
}

type Place = { owner: string; event?: string; name?: number };

const POINTER = /^@[^@]+@$/;
const bare = (xref: string) => xref.replace(/@/g, "");
const nfc = (s: string) => s.normalize("NFC");
const flat = (s: string) => nfc(s).replace(/\s+/gu, " ").trim();
/** At most n characters, never half of one. */
const cutTo = (s: string, n: number) => {
  let out = "";
  for (const ch of s) {
    if (out.length + ch.length > n - 1) return `${out.trimEnd()}…`;
    out += ch;
  }
  return out;
};
const isUrl = (file: string) => /^(?!file:)\p{L}[\p{L}\p{N}+.-]+:\/\//iu.test(file.trim()) || /^www\./iu.test(file.trim());

/** What of a citation is read here; the rest of its lines is counted. */
const READ = new Set(["PAGE", "NOTE", "DATA", "TEXT", "OBJE"]);
const READ_DATA = new Set(["DATE", "TEXT"]);

/** What a GEDCOM file of another program cites, placed at the facts of the research; undefined: a file of the Strom app (its own way). */
export function planCited(tree: Tree, input: Pick<Input, "sha" | "source">, text: string, opts: { first?: boolean } = {}): CitedPlan | undefined {
  const { records } = parseGedcomText(text);
  const file = stromAppFile(records.find((r) => r.tag === "HEAD"));
  if (file.app || !input.source || !input.sha) return undefined;
  const source = input.source;
  const system = `gedcom:${input.sha.slice(0, 12)}`;
  const byXref = new Map(records.filter((r) => r.xref).map((r) => [`${r.tag} ${r.xref!}`, r]));
  const at = (tag: string, n: GedNode) => (POINTER.test(n.value.trim()) ? byXref.get(`${tag} ${n.value.trim()}`) : n);
  const noteText = (n: GedNode) => at("NOTE", n)?.value ?? "";

  const plan: CitedPlan = {
    source, add: [], more: [], have: 0, unplaced: [], keys: new Set(), loose: [],
    notTaken: { whole: 0, unplaced: 0, urls: 0, sources: 0, tags: {} }, media: { objects: 0, links: 0 },
  };
  const reached = new Set<string>();
  const count = (tag: string) => (plan.notTaken.tags[tag] = (plan.notTaken.tags[tag] ?? 0) + 1);

  /** The files the OBJE of a node name (a record of media with several too); an address on the internet only counted. */
  const filesAt = (n: GedNode): GedFileRef[] => {
    const out: GedFileRef[] = [];
    for (const o of children(n, "OBJE")) {
      const rec = at("OBJE", o);
      for (const f of rec ? children(rec, "FILE") : []) {
        const name = f.value.trim();
        if (!name) continue;
        if (rec!.xref && !reached.has(rec!.xref)) {
          reached.add(rec!.xref);
          plan.media.objects++;
        }
        if (isUrl(name)) {
          plan.notTaken.urls++;
          continue;
        }
        const title = val(f, "TITL") ?? val(rec, "TITL");
        if (!out.some((x) => x.file === name)) out.push({ file: name, ...(title ? { title } : {}) });
      }
    }
    return out;
  };

  const draftOf = (c: GedNode): Draft | undefined => {
    const pointer = POINTER.test(c.value.trim());
    const rec = pointer ? at("SOUR", c) : undefined;
    for (const x of c.children) if (!READ.has(x.tag)) count(x.tag);
    const data = children(c, "DATA");
    for (const x of data.flatMap((d) => d.children)) if (!READ_DATA.has(x.tag)) count(x.tag);
    const join = (all: string[]) => nfc(all.map((x) => x.replace(/\s+$/u, "")).filter((x) => x.trim()).join("\n")).trim() || undefined;
    const note = join(children(c, "NOTE").map(noteText));
    const words = join([...data.flatMap((d) => children(d, "TEXT")), ...children(c, "TEXT")].map((x) => x.value));
    const files = filesAt(c);
    if (!note && !words && !files.length) return undefined;
    const title = flat(pointer ? (val(rec, "TITL") ?? val(rec, "ABBR") ?? "") : (c.value.split("\n")[0] ?? ""));
    const author = flat(val(rec, "AUTH") ?? "");
    const page = flat(val(c, "PAGE") ?? "");
    const date = importDate(data.map((d) => val(d, "DATE")).find(Boolean));
    const said = { ...(title ? { title } : {}), ...(author ? { author } : {}), ...(page ? { page } : {}), ...(date ? { date } : {}), ...(note ? { note } : {}), ...(words ? { text: words } : {}) };
    const key = crypto.createHash("sha256").update(JSON.stringify([title, author, page, date ?? "", note ?? "", words ?? "", files.map((f) => f.file)])).digest("hex").slice(0, 32);
    return { key, ...said, files };
  };

  // the people and the couples the file's records came in as; one merged since is the one it went into
  const persons = new Map<string, Person>();
  const people = tree.list<Person>("person");
  for (const p of people) for (const e of p.originalIds ?? []) if (e.source === source && e.xref) persons.set(e.xref, p);
  for (const p of people) for (const r of p.refs ?? []) if (r.system === system) persons.set(bare(r.id), p);
  const families = new Map<string, Family>();
  const couples = tree.list<Family>("family");
  for (const f of couples) for (const e of f.originalIds ?? []) if (e.source === source && e.xref) families.set(e.xref, f);
  for (const f of couples) for (const r of f.refs ?? []) if (r.system === system) families.set(bare(r.id), f);
  const live = <T extends Person | Family>(rec: T | undefined): T | undefined => {
    let r = rec;
    for (let i = 0; r && i < 20; i++) {
      if (!r.mergedInto) return r.retracted ? undefined : r;
      r = tree.get<T>(r.mergedInto);
    }
    return undefined;
  };
  const familyOf = (r: GedNode): Family | undefined => {
    const known = live(families.get(bare(r.xref!)));
    if (known) return known;
    const partners = ["HUSB", "WIFE"].map((t) => live(persons.get(bare(val(r, t) ?? "")))?.id).filter((x): x is string => !!x);
    return partners.length ? couples.find((f) => !f.retracted && !f.mergedInto && f.partners.length === partners.length && partners.every((p) => f.partners.includes(p))) : undefined;
  };

  // the sources made of citations already, by the mark of their content — one the person deleted too: never made again
  const made = new Map<string, Source>();
  for (const s of tree.list<Source>("source")) if (s.cited && (!made.has(s.cited.key) || made.get(s.cited.key)!.retracted)) made.set(s.cited.key, s);
  const fresh = new Map<string, CitedPlan["add"][number]>();
  const again = new Map<string, CitedPlan["more"][number]>();
  const place = (draft: Draft, where: Place, cites: readonly Citation[] | undefined, uncited: readonly { source: string }[] | undefined) => {
    const had = made.get(draft.key);
    if (had) {
      if (!had.retracted) plan.keys.add(draft.key);
      // made by another import: cited at what this one brought; once made of this file, a citation taken off stays off
      if (!opts.first || had.retracted || cites?.some((c) => c.source === had.id) || uncited?.some((c) => c.source === had.id)) {
        plan.have++;
        return;
      }
      let m = again.get(had.id);
      if (!m) plan.more.push((m = { id: had.id, at: [] }));
      again.set(had.id, m);
      m.at.push(where);
      return;
    }
    plan.keys.add(draft.key);
    let a = fresh.get(draft.key);
    if (!a) plan.add.push((a = { draft, at: [] }));
    fresh.set(draft.key, a);
    if (!a.at.some((x) => x.owner === where.owner && x.event === where.event && x.name === where.name)) a.at.push(where);
  };

  for (const r of records) {
    if (r.tag === "SOUR") plan.notTaken.sources += filesAt(r).length;
    if ((r.tag !== "INDI" && r.tag !== "FAM") || !r.xref) continue;
    const family = r.tag === "FAM";
    const owner: Person | Family | undefined = family ? familyOf(r) : live(persons.get(bare(r.xref)));
    const lost = (tag: string) => {
      plan.unplaced.push({ xref: bare(r.xref!), tag });
      plan.notTaken.unplaced++;
    };
    const loose = (n: GedNode, tag: string) => {
      for (const f of filesAt(n)) {
        if (!owner) lost(tag);
        else if (!plan.loose.some((x) => x.owner === owner.id && x.file === f.file)) plan.loose.push({ owner: owner.id, ...f });
      }
    };
    loose(r, "OBJE");
    plan.media.links += children(r, "OBJE").filter((o) => val(at("OBJE", o), "FILE")).length;
    // the citations of the record as a whole: a couple has a place for them, a person none (their files are the person's)
    for (const c of children(r, "SOUR")) {
      if (!family) {
        plan.notTaken.whole++;
        loose(c, "SOUR");
        continue;
      }
      const d = draftOf(c);
      if (!d) plan.notTaken.whole++;
      else if (!owner) lost("SOUR");
      else place(d, { owner: owner.id }, (owner as Family).citations, undefined);
    }
    if (!family)
      for (const n of children(r, "NAME")) {
        const cited = children(n, "SOUR").map(draftOf);
        plan.notTaken.whole += cited.filter((d) => !d).length;
        const drafts = cited.filter((d): d is Draft => !!d);
        if (!drafts.length) continue;
        const read = readGedName(n, file).name;
        const index = (owner as Person | undefined)?.names.findIndex((x) => sameName(x, read)) ?? -1;
        for (const d of drafts) index < 0 ? lost("NAME") : place(d, { owner: owner!.id, name: index }, (owner as Person).names[index]!.citations, undefined);
      }
    const facts = r.children.filter((c) => {
      const kind = eventKind(c.tag);
      return !!kind && c.tag !== "NAME" && c.tag !== "SEX" && (family === FAMILY_EVENT_KINDS.has(kind) || ["EVEN", "RESI", "CENS"].includes(kind));
    });
    const which = owner ? matched(facts, owner.events, source, bare(r.xref)) : new Map<GedNode, Event>();
    for (const c of facts) {
      loose(c, c.tag);
      const drafts = children(c, "SOUR").map(draftOf).filter((d): d is Draft => !!d);
      if (!drafts.length) continue;
      const ev = which.get(c);
      for (const d of drafts) ev && owner ? place(d, { owner: owner.id, event: ev.id }, ev.citations, ev.uncited) : lost(c.tag);
    }
  }
  return plan;
}

/** Christenings and baptisms are one fact, as the import takes them. */
const oneKind = (k: string) => (k === "CHR" ? "BAPM" : k);

/**
 * Which fact of the research each fact of the file is: by where the import said it came from (the import's citation
 * "I1 BIRT"), told apart by the date, the place and the value; the only one left of the same record and kind is it even
 * when the research changed it since. A fact the research had before the import (nothing of it cited): the only one that
 * says the same. Not certain which: none.
 */
function matched(facts: GedNode[], ours: Event[], source: string, xref: string): Map<GedNode, Event> {
  const out = new Map<GedNode, Event>();
  const words = (s: string | undefined) => flat(s ?? "").toLowerCase();
  const said = (c: GedNode) => ({ kind: eventKind(c.tag)!, date: importDate(val(c, "DATE")) ?? "", place: words(val(c, "PLAC")), value: c.value.trim() === "Y" ? "" : words(c.value) });
  const standing = ours.filter((e) => !e.retracted);
  const locator = (tag: string) => `${xref} ${tag}`;
  const cites = (e: Event, tag: string) => e.citations.some((c) => c.source === source && c.locator === locator(tag));
  for (const tag of new Set(facts.map((c) => c.tag))) {
    const theirs = facts.filter((c) => c.tag === tag);
    const here = standing.filter((e) => cites(e, tag));
    const sign = (x: { date: string; place: string; value: string }) => JSON.stringify([x.date, x.place, x.value]);
    const ourSign = (e: Event) => sign({ date: e.date ?? "", place: words(e.place), value: words(e.value) });
    for (const s of new Set(theirs.map((c) => sign(said(c))))) {
      const a = theirs.filter((c) => sign(said(c)) === s);
      const b = here.filter((e) => ourSign(e) === s);
      if (b.length === 1) for (const c of a) out.set(c, b[0]!);
      else if (a.length === b.length) a.forEach((c, i) => out.set(c, b[i]!));
    }
    const leftTheirs = theirs.filter((c) => !out.has(c));
    const taken = new Set(out.values());
    const leftHere = here.filter((e) => !taken.has(e));
    if (leftTheirs.length === 1 && leftHere.length === 1) out.set(leftTheirs[0]!, leftHere[0]!);
    for (const c of leftTheirs.filter((x) => !out.has(x))) {
      const t = said(c);
      const same = (mine: string | undefined, their: string) => !their || !mine || words(mine) === their;
      const like = standing.filter((e) => !cites(e, tag) && oneKind(e.kind) === oneKind(t.kind) && (!t.date || e.date === t.date) && same(e.place, t.place) && same(e.value, t.value));
      if (like.length === 1) out.set(c, like[0]!);
    }
  }
  return out;
}

export interface CitedAdded {
  sources: string[];
  /** Facts, names and couples that cite something new. */
  facts: number;
}

/** The sources of a plan and their citations at the facts, in one write. */
export function addCited(tree: Tree, input: Pick<Input, "id" | "name">, plan: CitedPlan): CitedAdded {
  if (!plan.add.length && !plan.more.length) return { sources: [], facts: 0 };
  return tree.withTreeLock(() => {
    const t = now();
    const lang = tree.config.lang;
    const changed = new Map<string, Person | Family>();
    let facts = 0;
    const cite = (id: string, places: Place[]) => {
      for (const p of places) {
        const rec = changed.get(p.owner) ?? structuredClone(tree.get<Person | Family>(p.owner)!);
        const holder: { citations?: Citation[] } | undefined =
          p.event !== undefined ? rec.events.find((e) => e.id === p.event) : p.name !== undefined ? (rec as Person).names[p.name] : (rec as Family);
        if (!holder || holder.citations?.some((c) => c.source === id)) continue;
        holder.citations = [...(holder.citations ?? []), { source: id }];
        rec.updated = t;
        changed.set(p.owner, rec);
        facts++;
      }
    };
    const sources = plan.add.map(({ draft: d, at }): Source => {
      const id = tree.allocate("S");
      cite(id, at);
      // a place in the book longer than a locator holds is kept whole in the note
      const long = d.page && d.page.length > 300 ? d.page : undefined;
      const notes: Note[] = [[long, d.note].filter(Boolean).join("\n"), d.text ? `${phrase(lang, "cited.text")}:\n${d.text}` : ""]
        .filter(Boolean)
        .map((x) => ({ ...treeNoteText(x), at: t, by: tree.actor }));
      return {
        id,
        type: "source",
        kind: "other",
        title: cutTo(d.title || phrase(lang, "cited.untitled", { file: input.name }), 300),
        ...(d.author ? { author: d.author } : {}),
        ...(d.page && !long ? { locator: d.page } : {}),
        ...(d.date ? { date: d.date } : {}),
        information: "unknown",
        form: "authored",
        cited: { source: plan.source, key: d.key, ...(d.files.length ? { files: d.files.map((f) => ({ file: f.file })) } : {}) },
        notes,
        created: t,
        updated: t,
      };
    });
    for (const m of plan.more) cite(m.id, m.at);
    tree.putMany(
      [...sources, ...changed.values()],
      [],
      { op: "input.cited", targets: [input.id], summary: `${input.id} what it cites: ${sources.length} sources at ${facts} facts (unverified)` },
      undefined,
      { whole: true },
    );
    return { sources: sources.map((s) => s.id), facts };
  });
}

// ── its files ───────────────────────────────────────────────────────────

/** A file the family tree names, with whom and what it is of. */
export interface WantedFile {
  /** The path as the family tree wrote it. */
  file: string;
  /** The sources (of its citations) it belongs to. */
  sources: string[];
  /** The people and the couples it is of. */
  owners: string[];
  title?: string;
}

/** The files of an imported family tree not taken yet (`taken`: how many are); of a citation not written yet: at no source. */
export function filesOf(tree: Tree, input: Pick<Input, "source">, plan: CitedPlan): { waiting: WantedFile[]; taken: number } {
  const all = new Map<string, WantedFile>();
  let taken = 0;
  const want = (file: string) => {
    const w = all.get(file) ?? { file, sources: [], owners: [] };
    all.set(file, w);
    return w;
  };
  const made = new Set<string>();
  for (const s of tree.list<Source>("source")) {
    if (s.cited) made.add(s.cited.key);
    if (s.retracted || !s.cited || !plan.keys.has(s.cited.key)) continue;
    for (const f of s.cited.files ?? []) f.media ? taken++ : want(f.file).sources.push(s.id);
  }
  // of a citation not written yet (asked before anything is)
  for (const a of plan.add) if (!made.has(a.draft.key)) for (const f of a.draft.files) want(f.file);
  const kept = tree.list<Input>("input").filter((i) => i.cited?.some((c) => c.source === input.source));
  for (const l of plan.loose) {
    const had = kept.some((i) => i.cited!.some((c) => c.source === input.source && c.file === l.file) && [...(i.persons ?? []), ...(i.families ?? []), ...(i.declined ?? []).map((d) => d.person)].includes(l.owner));
    // one deleted by the person since stays away
    if (had) {
      taken++;
      continue;
    }
    const w = want(l.file);
    w.owners.push(l.owner);
    if (l.title && !w.title) w.title = l.title;
  }
  return { waiting: [...all.values()], taken };
}

export type NotReadWhy = "computer" | "network" | "system" | "hidden" | "name";

/** What the path of a file says, without a look at the disk: where it is on this computer, else why it is not read there. */
export interface PathSaid {
  /** Its folders and name, as they are written. */
  parts: string[];
  /** The absolute path on this computer. */
  at?: string;
  why?: NotReadWhy;
}

/** Folders of the system that are devices or reach another computer. */
const SYSTEM = new Set(["net", "network", "dev", "proc", "sys", "system", "afs"]);
const DEVICE = /^(?:con|prn|aux|nul|com\p{Nd}|lpt\p{Nd})(?:\.|$)/iu;
/** Characters that change how a path looks (the joiners of Persian or of an emoji belong to a name). */
const UNSEEN = /[\p{Cc}\u2028\u2029]|(?![\u200C\u200D])\p{Cf}/u;

export function pathSaid(file: string, opts: { platform?: NodeJS.Platform; folder?: string | undefined } = {}): PathSaid {
  const platform = opts.platform ?? process.platform;
  const win = platform === "win32";
  const p = win ? path.win32 : path.posix;
  let raw = file.trim();
  if (/^file:/iu.test(raw)) {
    const m = /^file:(?:\/\/([^/]*))?(\/.*)$/iu.exec(raw);
    let rest: string | undefined;
    try {
      rest = m ? decodeURIComponent(m[2]!) : undefined;
    } catch {
      rest = undefined;
    }
    if (!m || rest === undefined) return { parts: [], why: "name" };
    if (m[1] && m[1].toLowerCase() !== "localhost") return { parts: split(rest, false), why: "network" };
    raw = /^\/\p{L}:[\\/]/u.test(rest) ? rest.slice(1) : rest;
  }
  const drive = /^\p{L}:/u.test(raw);
  // "/" alone divides a path of macOS and Linux — but a file of Windows writes "\" in a relative one too
  const parts = split(drive ? raw.slice(2) : raw, drive || raw.includes("\\"));
  const name = parts[parts.length - 1];
  if (!name || name === "." || name === ".." || UNSEEN.test(raw) || /[<>]/u.test(raw) || raw.length > PATH_MOST) return { parts: [], why: "name" };
  if (/^[\\/]{2}/u.test(raw)) return { parts, why: "network" };
  // a stream of another file (NTFS), a device of Windows
  if (name.startsWith(".")) return { parts: [], why: "hidden" };
  if (parts.some((x) => x.includes(":")) && (win || drive)) return { parts: [], why: "name" };
  if ((win || drive) && parts.some((x) => DEVICE.test(x))) return { parts: [], why: "system" };
  let at: string;
  if (drive) {
    if (!win || !/^\p{L}:[\\/]/u.test(raw)) return { parts, why: "computer" };
    at = p.normalize(raw);
  } else if (/^[\\/]/u.test(raw)) {
    if (win || raw.startsWith("\\")) return { parts, why: "computer" };
    at = p.normalize(raw);
  } else {
    if (!opts.folder) return { parts, why: "computer" };
    at = p.resolve(opts.folder, ...parts);
  }
  const whole = split(win ? at.slice(2) : at, win);
  if (whole.some((x) => x.startsWith("."))) return { parts, why: "hidden" };
  if (/^[\\/]{2}/u.test(at)) return { parts, why: "network" };
  if (!win && SYSTEM.has(whole[0]!.toLowerCase())) return { parts, why: "system" };
  return { parts, at };
}

/** A longer path is none a program wrote: it would push the question out of its window. */
const PATH_MOST = 1000;

const split = (s: string, back: boolean) => s.split(back ? /[\\/]+/u : /\/+/u).filter(Boolean);

/** The folder of a family tree's file, for the paths it writes from there: only of one that came from this computer. */
export function folderOfTree(from: string | undefined, expand: (p: string) => string): string | undefined {
  if (!from) return undefined;
  const p = expand(from);
  return path.isAbsolute(p) && !/^[\\/]{2}/u.test(p) ? path.dirname(p) : undefined;
}

/** A folder the person is asked about: how many of the files are in it (`below`: in its folders too). */
export interface AskedFolder {
  dir: string;
  files: number;
  below?: boolean;
}

/** At most this many folders in one question: a list nobody reads is no consent. */
export const FOLDERS_ASKED = 12;

/**
 * The folders the files are in, for the question: folders side by side said as the one they are in, never a disk or the
 * person's whole home; what does not fit into one question (`left` files) waits for the next.
 */
export function foldersOf(paths: string[], most = FOLDERS_ASKED): { folders: AskedFolder[]; left: number } {
  const groups = new Map<string, AskedFolder>();
  for (const p of paths) {
    const dir = path.dirname(p);
    const g = groups.get(dir) ?? { dir, files: 0 };
    g.files++;
    groups.set(dir, g);
  }
  const depth = (dir: string) => dir.slice(path.parse(dir).root.length).split(path.sep).filter(Boolean).length;
  const least = process.platform === "win32" ? 1 : 3;
  while (groups.size > most) {
    const parents = new Map<string, string[]>();
    for (const g of groups.values()) {
      const up = path.dirname(g.dir);
      if (depth(up) >= least) parents.set(up, [...(parents.get(up) ?? []), g.dir]);
    }
    for (const [up, dirs] of parents) if (groups.has(up)) dirs.push(up);
    const best = [...parents].filter(([, d]) => d.length > 1).sort((a, b) => depth(b[0]) - depth(a[0]) || b[1].length - a[1].length || (a[0] < b[0] ? -1 : 1))[0];
    if (!best) break;
    const files = best[1].reduce((n, d) => n + groups.get(d)!.files, 0);
    for (const d of best[1]) groups.delete(d);
    groups.set(best[0], { dir: best[0], files, below: true });
  }
  const all = [...groups.values()].sort((a, b) => b.files - a.files || (a.dir < b.dir ? -1 : 1));
  const folders = all.slice(0, most);
  return { folders, left: all.slice(most).reduce((n, g) => n + g.files, 0) };
}

/** A path in strom's own folders by its words alone (before the yes): neither asked about nor looked at. */
export const ownPath = (p: string, never: string[]): boolean => never.some((d) => within(p, path.resolve(d)));

const within = (p: string, dir: string) => {
  const rel = path.relative(dir, p);
  return rel === "" || (rel !== ".." && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel));
};

export type RefusedWhy = "link" | "strom" | "not-a-file" | "type" | "cut" | "big" | "unread";

export type Looked =
  | { state: "found"; want: WantedFile; path: string }
  | { state: "missing"; want: WantedFile; why?: NotReadWhy }
  | { state: "ambiguous"; want: WantedFile; paths: string[] }
  | { state: "refused"; want: WantedFile; path: string; why: RefusedWhy };

/** The most entries looked through in a folder the person gave: a whole disk is not one. */
export const ENTRIES_MOST = 300_000;

/**
 * The files looked for — called only after the person's yes: at the path the family tree wrote, in the folders the
 * person saw (`dirs`), else by name in the ones they gave (`folders`). `never`: strom's own folders.
 */
export function lookFor(wanted: WantedFile[], opts: { dirs: AskedFolder[]; folders: string[]; never: string[]; treeFolder?: string | undefined; most?: number }): { looked: Looked[]; cut: boolean } {
  const id = (dir: string): string | undefined => {
    try {
      const s = fs.statSync(dir, { bigint: true });
      return `${s.dev}:${s.ino}`;
    } catch {
      return undefined;
    }
  };
  // by the folder itself, not the words of its path: another spelling or another way to it is the same folder
  const never = new Set(opts.never.map(id).filter(Boolean));
  const folders = new Map<string, RefusedWhy | undefined>();
  /** Why a folder is not read: a link on the way (the first level is the system's: /tmp, /home), strom's own. */
  const refusedDir = (dir: string): RefusedWhy | undefined => {
    if (folders.has(dir)) return folders.get(dir);
    const up = path.dirname(dir);
    let why = up === dir ? undefined : refusedDir(up);
    if (!why && up !== dir) {
      const top = path.dirname(up) === up && process.platform !== "win32";
      if (!top && fs.lstatSync(dir, { throwIfNoEntry: false })?.isSymbolicLink()) why = "link";
    }
    if (!why && never.has(id(dir))) why = "strom";
    folders.set(dir, why);
    return why;
  };
  const refused = (p: string): RefusedWhy | undefined => {
    const why = refusedDir(path.dirname(p));
    if (why) return why;
    const s = fs.lstatSync(p);
    return s.isSymbolicLink() ? "link" : s.isFile() ? undefined : "not-a-file";
  };
  /** The file under that path, its name composed or decomposed as the disk has it. */
  const there = (p: string): string | undefined => {
    for (const x of new Set([p, p.normalize("NFC"), p.normalize("NFD")])) {
      try {
        if (fs.lstatSync(x, { throwIfNoEntry: false })) return x;
      } catch {
        // a folder nobody may read: not there for us
      }
    }
    return undefined;
  };

  const fold = (s: string) => s.normalize("NFC").toLowerCase();
  const said = new Map(wanted.map((w) => [w, pathSaid(w.file, { folder: opts.treeFolder })]));
  const looked = new Map<WantedFile, Looked>();
  const byName: WantedFile[] = [];
  for (const w of wanted) {
    const s = said.get(w)!;
    if (s.at && ownPath(s.at, opts.never)) looked.set(w, { state: "refused", want: w, path: s.at, why: "strom" });
    else if (s.at && opts.dirs.some((d) => (d.below ? within(s.at!, d.dir) : path.dirname(s.at!) === d.dir))) {
      const p = there(s.at);
      if (p) {
        const why = refused(p);
        looked.set(w, why ? { state: "refused", want: w, path: p, why } : { state: "found", want: w, path: p });
        if (!why) continue;
      }
    }
    if (s.parts.length && opts.folders.length) byName.push(w);
    else if (!looked.has(w)) looked.set(w, { state: "missing", want: w, ...(s.why ? { why: s.why } : {}) });
  }

  let cut = false;
  if (byName.length) {
    const names = new Map<string, string[]>(byName.map((w) => [fold(said.get(w)!.parts.at(-1)!), []]));
    let seen = 0;
    const walk = (dir: string): void => {
      let entries: fs.Dirent[];
      try {
        entries = fs.readdirSync(dir, { withFileTypes: true });
      } catch {
        return; // a folder nobody may read
      }
      for (const e of entries) {
        if (cut) return;
        if (++seen > (opts.most ?? ENTRIES_MOST)) {
          cut = true;
          return;
        }
        if (e.name.startsWith(".") || e.isSymbolicLink()) continue;
        const p = path.join(dir, e.name);
        if (e.isDirectory()) {
          if (!never.has(id(p))) walk(p);
        } else if (e.isFile()) names.get(fold(e.name))?.push(p);
      }
    };
    for (const f of opts.folders) if (!refusedDir(f)) walk(f);
    for (const w of byName) {
      const parts = said.get(w)!.parts;
      const paths = [...new Set(names.get(fold(parts.at(-1)!))!)];
      const one = onlyOne(paths, parts.at(-1)!, parts.map(fold), fold);
      if (one) looked.set(w, { state: "found", want: w, path: one });
      else if (paths.length) looked.set(w, { state: "ambiguous", want: w, paths });
      else if (!looked.has(w)) looked.set(w, { state: "missing", want: w });
    }
  }
  return { looked: wanted.map((w) => looked.get(w)!), cut };
}

/** The one file of several of a name: the only one in the same folders as the family tree wrote, or all of the same content. */
function onlyOne(paths: string[], name: string, parts: string[], fold: (s: string) => string): string | undefined {
  if (paths.length < 2) return paths[0];
  const alike = (p: string) => {
    const have = p.split(path.sep).map(fold);
    let n = 0;
    while (n < parts.length && have[have.length - 1 - n] === parts[parts.length - 1 - n]) n++;
    return n;
  };
  const most = Math.max(...paths.map(alike));
  const best = paths.filter((p) => alike(p) === most);
  if (best.length === 1) return best[0];
  // side by side on a disk that tells them apart (A.jpg, a.jpg): the one written so
  const exact = best.filter((p) => path.basename(p).normalize("NFC") === name.normalize("NFC"));
  if (exact.length === 1 && new Set(best.map((p) => path.dirname(p))).size === 1) return exact[0];
  try {
    const sizes = new Set(paths.map((p) => fs.statSync(p).size));
    if (sizes.size === 1 && new Set(paths.map(fileSha256)).size === 1) return paths[0];
  } catch {
    // one of them cannot be read: not certain
  }
  return undefined;
}

export interface FoundFile {
  want: WantedFile;
  path: string;
  sha: string;
  size: number;
  mime: string;
  kind: Input["kind"];
  /** Its place in the shared store. */
  rel: string;
  width?: number;
  height?: number;
}

/**
 * The files found, read and copied into the shared store (outside the tree's lock: they may be thousands): only an
 * image or a PDF by its content, whole. Too little room on the disk is found before the first is copied.
 */
export function storeFound(shared: string, looked: Looked[], opts: { max: number; free?: number | undefined }): { stored: FoundFile[]; refused: Extract<Looked, { state: "refused" }>[] } {
  const stored: (FoundFile & { from: string; dest: string })[] = [];
  const refused: Extract<Looked, { state: "refused" }>[] = [];
  const need = new Map<string, number>();
  const read = new Map<string, Omit<FoundFile, "want"> & { dest: string } | RefusedWhy>();
  const one = (p: string): Omit<FoundFile, "want"> & { dest: string } | RefusedWhy => {
    try {
      const size = fs.statSync(p).size;
      const type = originalType(p, path.basename(p));
      if (!type || (!type.image && type.mime !== "application/pdf")) return "type";
      if (size > opts.max) return "big";
      if (originalProblem(p, type.mime)) return "cut";
      const sha = fileSha256(p);
      const dest = sharedMediaPath(shared, sha, storeExtOf(p, type.mime));
      const wh = type.image ? imageSizeOfFile(p) : undefined;
      return { path: p, sha, size, mime: type.mime, kind: type.kind, dest, rel: path.relative(shared, dest).split(path.sep).join("/"), ...(wh ? { width: wh.width, height: wh.height } : {}) };
    } catch {
      return "unread";
    }
  };
  for (const l of looked) {
    if (l.state !== "found") continue;
    const got = read.get(l.path) ?? one(l.path);
    read.set(l.path, got);
    if (typeof got === "string") refused.push({ state: "refused", want: l.want, path: l.path, why: got });
    else {
      stored.push({ ...got, want: l.want, from: l.path });
      if (!fs.existsSync(got.dest)) need.set(got.dest, got.size);
    }
  }
  const bytes = [...need.values()].reduce((a, b) => a + b, 0);
  const free = opts.free ?? freeBytes(shared);
  if (bytes && free !== undefined && bytes + ORIGINAL_RESERVE > free) {
    const mb = (n: number) => String(Math.max(1, Math.ceil(n / (1024 * 1024))));
    throw new UsageError(`not enough room for the files: ${mb(bytes)} MB (and ${mb(ORIGINAL_RESERVE)} MB kept free), ${mb(Math.max(0, free))} MB free — nothing copied`, {
      code: "input.files.space",
      params: { need: mb(bytes + ORIGINAL_RESERVE), free: mb(Math.max(0, free)) },
      hint: "free some room on the disk, then the same command again",
    });
  }
  const out: FoundFile[] = [];
  const copied = new Set<string>();
  for (const { from, dest, ...f } of stored) {
    if (!copied.has(dest) && !fs.existsSync(dest) && !copyWhole(from, dest, f.sha)) {
      refused.push({ state: "refused", want: f.want, path: from, why: "unread" });
      continue;
    }
    copied.add(dest);
    out.push(f);
  }
  return { stored: out, refused };
}

/** A copy under its place only once it is whole and what was read: a file changed or cut short on the way is none. */
function copyWhole(from: string, dest: string, sha: string): boolean {
  const tmp = `${dest}.${process.pid}.tmp`;
  try {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    copyInto(from, tmp, fs.constants.COPYFILE_FICLONE);
    if (fileSha256(tmp) !== sha) return false;
    fs.renameSync(tmp, dest);
    return true;
  } catch {
    return false;
  } finally {
    if (fs.existsSync(tmp)) removeRetrying(tmp);
  }
}

export interface KeptFiles {
  /** Images and PDFs at the sources of the citations. */
  media: string[];
  /** Files in the material, at their people. */
  inputs: string[];
  sources: string[];
}

/** The files stored, in the research: at the source of their citation, or in the material at their people. No task of any. */
export function keepFound(tree: Tree, input: Pick<Input, "id" | "source">, found: FoundFile[], show: (p: string) => string): KeptFiles {
  const kept: KeptFiles = { media: [], inputs: [], sources: [] };
  if (!found.length) return kept;
  return tree.withTreeLock(() => {
    const t = now();
    const media = new Map<string, Media>();
    const inputs = new Map<string, Input>();
    const sources = new Map<string, Source>();
    const made: Media[] = [];
    for (const f of found) {
      const live = f.want.sources.map((id) => sources.get(id) ?? tree.get<Source>(id)).filter((s): s is Source => !!s && !s.retracted && !!s.cited);
      if (live.length) {
        let m = media.get(f.sha) ?? recordsBySha<Media>(tree, "media", f.sha).find((x) => !x.retracted);
        if (!m) {
          m = {
            id: tree.allocate("M"), type: "media", sha: f.sha, file: f.rel, mime: f.mime, size: f.size,
            ...(f.width && f.height ? { width: f.width, height: f.height } : {}),
            from: path.basename(f.path), accessed: t.slice(0, 10), notes: [], created: t, updated: t,
          };
          made.push(m);
        }
        media.set(f.sha, m);
        for (const was of live) {
          const s = structuredClone(was);
          for (const x of s.cited!.files ?? []) if (x.file === f.want.file) x.media = m.id;
          s.media = [...new Set([...(s.media ?? []), m.id])];
          // the whole image is what the citation shows: the Strom app has it at the source, nothing waits to be cut out
          const shown = /^image\/(?:jpeg|png)$/u.test(m.mime) && m.part === undefined;
          const whole: Clip = { media: m.id, region: { x: 0, y: 0, w: 1, h: 1 } };
          if (shown && (s.clips?.length ?? 0) < MAX_CLIPS && !s.clips?.some((c) => c.media === m!.id) && (s.clips ?? []).every((c) => isWhole(c.region))) s.clips = [...(s.clips ?? []), whole];
          s.updated = t;
          sources.set(s.id, s);
        }
      }
      if (f.want.owners.length) {
        const people = f.want.owners.filter((o) => o.startsWith("P"));
        const couples = f.want.owners.filter((o) => o.startsWith("F"));
        const was = inputs.get(f.sha) ?? recordsBySha<Input>(tree, "input", f.sha).find((x) => !x.retracted && x.file);
        const mark = { source: input.source!, file: f.want.file };
        const title = f.want.title ? cutTo(flat(f.want.title), MATERIAL_TITLE_MAX) : undefined;
        const add = <T>(a: T[] | undefined, b: T[]) => [...new Set([...(a ?? []), ...b])];
        const next: Input = was
          ? structuredClone(was)
          : {
              id: tree.allocate("I"), type: "input", name: nfc(path.basename(f.path)), file: `media:${f.rel}`, sha: f.sha, size: f.size, mime: f.mime, from: show(f.path),
              kind: f.kind, state: "new", ...(title ? { title } : {}), notes: [], created: t, updated: t,
            };
        const taken = new Set((next.declined ?? []).map((d) => d.person));
        const persons = add(next.persons, people.filter((p) => !taken.has(p)));
        const families = add(next.families, couples);
        if (persons.length) next.persons = persons;
        if (families.length) next.families = families;
        if (!next.cited?.some((c) => c.source === mark.source && c.file === mark.file)) next.cited = [...(next.cited ?? []), mark];
        next.updated = t;
        inputs.set(f.sha, next);
      }
    }
    kept.media = [...new Set([...media.values()].map((m) => m.id))];
    kept.inputs = [...inputs.values()].map((i) => i.id);
    kept.sources = [...sources.keys()];
    tree.putMany(
      [...made, ...inputs.values(), ...sources.values()],
      [],
      { op: "input.files", targets: [input.id], summary: `${input.id} files of what it cites: ${media.size} at ${sources.size} sources, ${inputs.size} in the material` },
      undefined,
      { whole: true },
    );
    return kept;
  });
}
