// strom fixes app-edits (B091): before strom APP_EDITS_SINCE a value the person changed in the Strom app where a record
// gave the old one, or a child's parents, always waited as a question. Since then it holds at once, unless the research
// wrote another value the app never loaded (core/sync.ts). The questions asked before that would not be asked now are
// closed for the person, by rules, only where that is sure:
//   fact     a fact's date, place or words: the fact is now just as it was in the state the app had loaded (the send's
//            _STROM_HEAD) — the person saw it and changed it
//   parents  a child's parents: the child stood in that family then and stands there now, in no other
//   shape    no change at all: the file of that send has the same words in another place of the same fact (`1 EVEN words`
//            come back as its name, `2 TYPE words`), read before as its words taken off — the research's fact stays as it
//            is; only while that file is still there to be read
//   more     a proposal that only says more of the person's own fact on a record (core/origin.ts onlyFills): filled in
// Everything else stays open: a send that did not say what it had loaded, a value the research changed since (also back
// again is not told apart: as it is now it is what the person saw), a fact there is one of (a birth, a wedding) beside
// which the research wrote another since, a side of the person's that lacks what the fact says (its words, place or date
// gone: taken off by them, or lost by a file — nobody can tell now), another question of the same fact or child, one left
// to the agent, a name, a title, a sex, a detail, a deletion, an older window's value. One decided is never touched.
// Applied by itself once (settleAppEdits: the first start of this strom, a bridge's start), the research backed up first
// where there is a question to close (an ordinary update makes no backup of its own), in one commit; each as it was kept in APP_EDITS_FILE for the undo: the record's fact back with its status, the question open.

import fs from "node:fs";
import path from "node:path";
import { backupTreeOnce, type BackupRecord } from "./backup.ts";
import { Settings } from "./config.ts";
import { sideTaken, USER_EDIT } from "./conflicts.ts";
import * as git from "./git.ts";
import { freshConfig, quiet } from "./hypolinks.ts";
import { idOrder } from "./idorder.ts";
import { writableUnasked } from "./integrity.ts";
import { fixedDecision } from "./readers.ts";
import type { AnyRecord, Conflict, Event, Family, Person, TreeConfig } from "./model.ts";
import { onlyFills } from "./origin.ts";
import { phrase } from "./phrases.ts";
import { update } from "./records.ts";
import { sentFact, sentFile } from "./notefix.ts";
import { kindOf, noteLine, ONE, ownerOf, takeSide, VALUE_KINDS, type Snapshot, type SyncInput } from "./sync.ts";
import { now, VERSION, type Tree } from "./tree.ts";
import { UsageError } from "./errors.ts";
import { ui } from "../cli/ui.ts";

/** The strom version from which what the person saw and changed in the Strom app holds at once. */
export const APP_EDITS_SINCE = "1.47.0";

/** In strom.json "settled": the questions from before were looked through once. */
export const APP_EDITS_SETTLED = "app-edits-1";

/** Where the fix keeps what it changed, for its undo (sealed like the rest of quality/; travels with the research). */
export const APP_EDITS_FILE = "quality/app-edits.json";

/** One question closed for the person: whose, its title, the value there was and the one that holds. */
export interface AppEditFix {
  conflict: string;
  subject: string[];
  title: string;
  kind: "fact" | "parents" | "more" | "shape";
  was: string;
  value: string;
  /** The question's `updated` when it was found: one changed since is left. */
  updated: string;
}

/** What one was before the fix and after it: what the undo needs to put back only what nobody changed since. */
interface AppEditDone extends AppEditFix {
  /** The question as it was, and its `updated` as the fix left it. */
  before: Conflict;
  closed: string;
  /** The facts written, each as it was (none: made by the fix) and as the fix left it. */
  facts: { owner: string; before?: Event; after: Event }[];
  /** The families written: the child's link, where it stood, the family made or retracted by the move. */
  families?: { from: Family; to: string; made: boolean; child: string };
}

interface FixFile {
  v: 1;
  runs: { at: string; version: string; items: AppEditDone[] }[];
}

/** The operations that write what a question says (their `by`: whose send it was). */
const SAYS = new Set(["conflict.add", "conflict.edit"]);

const SAME = ["date", "place", "value", "label", "kind"] as const;
const sameFact = (a: Event, b: Event): boolean => SAME.every((k) => (a[k] ?? "") === (b[k] ?? ""));
const same = (a: unknown, b: unknown): boolean => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
const sorted = (v: unknown): unknown =>
  Array.isArray(v) ? v.map(sorted) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => [k, sorted(x)])) : v;

/** A record as the state the app had loaded had it; undefined: not known there. */
function recordAt<T extends AnyRecord>(tree: Tree, head: string, rec: AnyRecord): T | undefined {
  if (!/^[0-9a-f]{7,64}$/u.test(head)) return undefined;
  const text = git.showFile(tree.root, head, tree.relative(tree.recordPath(rec.type, rec.id)));
  if (!text) return undefined;
  try {
    return JSON.parse(text) as T;
  } catch {
    return undefined;
  }
}

/** The children's families of the research now. */
const standsIn = (tree: Tree, child: string): string[] => tree.list<Family>("family").filter((f) => !f.retracted && f.children.some((c) => c.person === child)).map((f) => f.id);

/** The open questions that would not be asked now, for certain. */
export function appEditFixes(tree: Tree): { fixes: AppEditFix[]; left: never[] } {
  const open = tree.list<Conflict>("conflict").filter((c) => c.state === "open" && !c.retracted);
  const fixes: AppEditFix[] = [];
  if (!open.some((c) => c.edit || c.parents)) return { fixes, left: [] };
  const sends = tree.list<SyncInput>("input").filter((i) => i.sync && !i.sync.undone).sort((a, b) => idOrder(a.id, b.id));
  const sentBy = (id: string) => sends.findLast((i) => i.sync!.applied.some((a) => SAYS.has(a.do) && a.id === id));
  const files = new Map<string, Snapshot | undefined>();
  const fileOf = (i: SyncInput) => {
    if (!files.has(i.id)) files.set(i.id, sentFile(tree, i)?.snap);
    return files.get(i.id);
  };
  let saidBy: Map<string, string> | undefined;
  for (const c of open.sort((a, b) => idOrder(a.id, b.id))) {
    if (c.leftToAgent || c.gone || c.older || c.along?.length || c.claims.length !== 2 || c.edit?.became) continue;
    const said = { conflict: c.id, subject: [...c.subject], title: c.title, was: c.claims[0]!.text ?? c.claims[0]!.value ?? "", value: c.claims[1]!.text ?? c.claims[1]!.value ?? "", updated: c.updated };
    if (c.proposal) {
      if (moreOnly(tree, c)) fixes.push({ ...said, kind: "more" });
      continue;
    }
    if (c.claims[1]!.note !== USER_EDIT) continue;
    // the send whose value waits (the last that said one): from the app, saying the state it had loaded, the person's own —
    // of one an agent took in, a record's value is asked about now too
    const input = sentBy(c.id);
    const send = input?.sync;
    if (input && shapeOnly(tree, c, () => fileOf(input))) {
      fixes.push({ ...said, value: said.was, kind: "shape" });
      continue;
    }
    if (!send?.head || !send.client) continue;
    saidBy ??= new Map(tree.opsKept("conflict-says-1", (o) => SAYS.has(o.op)).flatMap((o) => o.targets.map((x) => [x, o.by])));
    if (saidBy.get(c.id) !== "user") continue;
    if (c.parents) {
      const { child, from } = c.parents;
      const f = tree.get<Family>(from);
      const others = open.some((x) => x.id !== c.id && (x.parents?.child === child || (x.fact === "PERSON" && x.subject.includes(child))));
      if (!f || f.type !== "family" || f.retracted || others || standsIn(tree, child).join() !== from) continue;
      const then = recordAt<Family>(tree, send.head, f);
      if (!then || then.retracted || !then.children?.some((x) => x.person === child) || then.partners.join() !== f.partners.join()) continue;
      fixes.push({ ...said, kind: "parents" });
      continue;
    }
    const id = c.edit?.event;
    const owner = id ? ownerOf(tree, id) : undefined;
    const e = owner?.events.find((x) => x.id === id);
    if (!id || !owner || owner.retracted || !e || e.retracted) continue;
    if (open.some((x) => x.id !== c.id && (x.edit?.event === id || x.claims.some((y) => y.note === `the research: ${id}`)))) continue;
    const had = recordAt<Person | Family>(tree, send.head, owner)?.events;
    const then = had?.find((x) => x.id === id);
    if (!had || !then || then.retracted || !sameFact(then, e)) continue;
    if (ONE.has(kindOf(e.kind)) && owner.events.some((x) => !x.retracted && x.id !== id && kindOf(x.kind) === kindOf(e.kind) && !had.some((y) => y.id === x.id && !y.retracted && sameFact(y, x)))) continue;
    if (lacks(c.edit!, e)) continue;
    fixes.push({ ...said, kind: "fact" });
  }
  return { fixes, left: [] };
}

/**
 * Whether a question of a fact is of no change at all: an event of its own of words and no name, whose words the file of
 * the send has as its name — its date, place and house the same.
 */
function shapeOnly(tree: Tree, c: Conflict, file: () => Snapshot | undefined): boolean {
  const id = c.edit?.event;
  const e = id && !c.parents ? ownerOf(tree, id)?.events.find((x) => x.id === id) : undefined;
  if (!id || !e || e.retracted || e.kind !== "EVEN" || e.label || !e.value || c.edit!.value) return false;
  if ((c.edit!.date ?? "") !== (e.date ?? "") || (c.edit!.place ?? "") !== (e.place ?? "")) return false;
  const f = sentFact(file(), id);
  return !!f && f.kind === "EVEN" && f.value === undefined && noteLine(f.label ?? "") === noteLine(e.value) && (f.date ?? "") === (e.date ?? "") && (f.place ?? "") === (e.place ?? "") && (f.house ?? "") === (e.house ?? "");
}

/** The person's side lacks a date, a place or words the fact has (words the app has no field for are never missed). */
const lacks = (edit: NonNullable<Conflict["edit"]>, e: Event): boolean =>
  (!edit.date && !!e.date) || (!edit.place && !!e.place) || (!edit.value && !!e.value && (e.kind === "EVEN" || VALUE_KINDS.has(e.kind)));

/** A proposal of an agent that only says more of the person's own fact, on a record (written at once since then). */
function moreOnly(tree: Tree, c: Conflict): boolean {
  const p = c.proposal!;
  if (!c.edit || p.kind !== "user" || p.retract || p.primary || p.name || p.sex) return false;
  const owner = ownerOf(tree, c.edit.event);
  const e = owner?.events.find((x) => x.id === c.edit!.event);
  if (!owner || owner.retracted || !e || e.retracted) return false;
  const change = { date: c.edit.date ?? "", place: c.edit.place ?? "", value: c.edit.value ?? e.value ?? "" };
  return onlyFills(tree, owner, e, change, p.cites ?? c.edit.cites ?? []);
}

function readFile(tree: Tree): FixFile {
  try {
    const f = JSON.parse(fs.readFileSync(path.join(tree.root, ...APP_EDITS_FILE.split("/")), "utf8")) as Partial<FixFile>;
    return { v: 1, runs: Array.isArray(f.runs) ? f.runs : [] };
  } catch {
    return { v: 1, runs: [] };
  }
}

const fileContent = (f: FixFile) => JSON.stringify(f, null, 2) + "\n";

const settledWith = (config?: (c: TreeConfig) => void) => (c: TreeConfig) => {
  c.settled = [...new Set([...(c.settled ?? []), APP_EDITS_SETTLED])];
  config?.(c);
};

/** One question closed for the person as their own decision would (core/sync.ts takeSide); undefined: it changed since. */
function close(tree: Tree, it: AppEditFix): AppEditDone | undefined {
  const x = tree.get<Conflict>(it.conflict);
  if (!x || x.state !== "open" || x.updated !== it.updated) return undefined;
  const before = structuredClone(x);
  const reason = phrase(tree.lang, it.kind === "more" ? "fix.appedits.more" : it.kind === "shape" ? "fix.appedits.shape" : "fix.appedits.reason", { since: APP_EDITS_SINCE });
  const side = it.kind === "more" || it.kind === "shape" ? "research" : "user";
  const event = x.edit?.event;
  const owner = event ? ownerOf(tree, event) : undefined;
  const was = owner ? structuredClone(owner.events) : [];
  const from = x.parents ? structuredClone(tree.get<Family>(x.parents.from)!) : undefined;
  const wrote = tree.version;
  const known = new Set(x.parents ? tree.list<Family>("family").map((f) => f.id) : []);
  try {
    takeSide(tree, x, side, reason);
  } catch (e) {
    // refused before anything was written (two facts of one number, a person gone): it stays open
    if (e instanceof UsageError && tree.version === wrote) return undefined;
    throw e;
  }
  const done = update<Conflict>(
    tree,
    x.id,
    "conflict",
    (c) => ({ ...c, state: "resolved", taken: side, decidedBy: "user", decidedAt: now(), resolution: phrase(tree.lang, it.kind === "more" ? "fix.appedits.filled" : it.kind === "shape" ? "fix.appedits.stays" : "fix.appedits.holds", { value: it.value || "—" }), reasoning: reason }),
    { op: "conflict.resolve", summary: `${x.id} resolved — ${side === "user" ? "the user's edit" : "the research's"} taken; why: ${it.kind === "shape" ? "the same words, nothing changed in the Strom app" : `seen and changed in the Strom app, not asked since strom ${APP_EDITS_SINCE}`} (fix app-edits)` },
  );
  const after = owner ? tree.get<Person | Family>(owner.id)!.events : [];
  const facts = after.flatMap((e) => {
    const b = was.find((y) => y.id === e.id);
    return b && same(b, e) ? [] : [{ owner: owner!.id, ...(b ? { before: b } : {}), after: structuredClone(e) }];
  });
  const to = done.parents?.to;
  return { ...it, before, closed: done.updated, facts, ...(from && to ? { families: { from, to, made: !known.has(to), child: x.parents!.child } } : {}) };
}

/**
 * The fix: each question found closed for the person — the marker in strom.json, what it changed kept for its undo, even
 * when nothing is found (the marker alone). Inside withTreeLock.
 */
export function applyAppEdits(tree: Tree, items: AppEditFix[], version: string, config?: (c: TreeConfig) => void): { changed: number; records: number; left: number } {
  const found = new Set(appEditFixes(tree).fixes.map((f) => `${f.conflict} ${f.updated}`));
  const done: AppEditDone[] = [];
  // the person's own word, whoever starts strom: what they changed is written as theirs
  const person = tree.personWrites;
  tree.personWrites = true;
  try {
    for (const it of items) {
      const d = found.has(`${it.conflict} ${it.updated}`) ? close(tree, it) : undefined;
      if (d) done.push(d);
    }
  } finally {
    tree.personWrites = person;
  }
  if (!done.length) {
    tree.updateConfig(settledWith(config), { op: "tree.settle", summary: "what the user changed in the Strom app holds at once from now on (no question from before to close)" });
    return { changed: 0, records: 0, left: items.length };
  }
  const file = readFile(tree);
  file.runs.push({ at: now(), version, items: done });
  tree.putMany(
    [],
    [{ rel: APP_EDITS_FILE, content: fileContent(file) }],
    { op: "appedits.fix", targets: done.map((d) => d.conflict).sort(idOrder), summary: `questions of what the user changed in the Strom app closed for the user: ${done.length} in ${touched(done).size} records (fix app-edits)` },
    settledWith(config),
  );
  return { changed: done.length, records: touched(done).size, left: items.length - done.length };
}

const touched = (items: AppEditDone[]): Set<string> => new Set(items.flatMap((d) => [...d.facts.map((f) => f.owner), ...(d.families ? [d.families.from.id, d.families.to] : []), ...(d.kind === "shape" ? d.subject.slice(0, 1) : [])]));

/** What the fix closed and is not undone yet. */
export function appEditsDone(tree: Tree): AppEditFix[] {
  return readFile(tree).runs.flatMap((r) => r.items);
}

/** The records the fix closed those questions in (for what it says of itself). */
export const appEditRecords = (tree: Tree): number => touched(readFile(tree).runs.flatMap((r) => r.items)).size;

/**
 * The fix undone: each question open again as it was, its facts and families as before the fix — only where nothing of it
 * changed since; one changed since is left and counted. One operation; what the fix kept is emptied.
 */
export function undoAppEdits(tree: Tree, config?: (c: TreeConfig) => void): { restored: number; records: number; left: number } {
  const items = readFile(tree).runs.flatMap((r) => r.items);
  if (!items.length) return { restored: 0, records: 0, left: 0 };
  const at = now();
  const why = phrase(tree.lang, "fix.appedits.undone");
  const work = new Map<string, AnyRecord>();
  const get = <T extends AnyRecord>(id: string): T | undefined => {
    if (!work.has(id)) {
      const r = tree.get<T>(id);
      if (r) work.set(id, structuredClone(r));
    }
    return work.get(id) as T | undefined;
  };
  const records = new Map<string, AnyRecord>();
  let restored = 0;
  for (const it of items.reverse()) {
    const x = get<Conflict>(it.conflict);
    const facts = it.facts.map((f) => ({ ...f, owner: get<Person | Family>(f.owner), at: get<Person | Family>(f.owner)?.events.findIndex((e) => e.id === f.after.id) ?? -1 }));
    if (!x || x.state !== "resolved" || x.updated !== it.closed || sideTaken(x) === undefined || facts.some((f) => !f.owner || f.owner.retracted || f.at < 0 || !same(f.owner.events[f.at], f.after))) continue;
    const fam = it.families;
    const [from, to] = fam ? [get<Family>(fam.from.id), get<Family>(fam.to)] : [];
    if (fam) {
      const link = fam.from.children.find((c) => c.person === fam.child);
      if (!from || !to || !link || to.retracted || !same(to.children.find((c) => c.person === fam.child), link) || from.children.some((c) => c.person === fam.child) || (from.retracted && !fam.from.retracted && from.children.length)) continue;
      const stood = fam.from.children.indexOf(link);
      to.children = to.children.filter((c) => c.person !== fam.child);
      if (fam.made && !to.children.length && !to.events.length && !to.notes.length) to.retracted = { at, reason: why };
      from.children.splice(Math.min(stood, from.children.length), 0, link);
      if (!fam.from.retracted) delete from.retracted;
      for (const f of [from, to]) records.set(f.id, { ...f, updated: at });
    }
    for (const f of facts) {
      const owner = f.owner!;
      owner.events[f.at] = f.before ?? { ...f.after, retracted: { at, reason: why } };
      records.set(owner.id, { ...owner, updated: at });
    }
    work.set(x.id, it.before);
    records.set(x.id, it.before);
    restored++;
  }
  tree.putMany(
    [...records.values()],
    [{ rel: APP_EDITS_FILE, content: fileContent({ v: 1, runs: [] }) }],
    { op: "appedits.unfix", targets: [...records.keys()].sort(idOrder), summary: `questions of what the user changed in the Strom app open again: ${restored} in ${records.size} records${restored < items.length ? `, ${items.length - restored} changed since left` : ""} (fix app-edits undone)` },
    config,
  );
  return { restored, records: records.size, left: items.length - restored };
}

/** A local date and time for the backup's README. */
function when(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/**
 * The backup of this research before its questions are closed: values of records are changed by themselves, and an
 * ordinary update makes no backup (only a change of channel or an older version does). As before the notes set right
 * (core/notefix.ts backupBeforeNotes); throws when it cannot be made.
 */
function backupBeforeAppEdits(tree: Tree, from?: string): BackupRecord | undefined {
  const settings = new Settings(tree.env, {});
  const home = settings.home()?.value;
  if (!home) return undefined;
  const lang = settings.lang(tree.config).value;
  const r = backupTreeOnce({
    home,
    env: tree.env,
    root: tree.root,
    id: tree.config.id,
    transition: { from: from ?? VERSION, to: VERSION },
    readme: ui(lang, "ui.backup.readme.appedits", { date: when(new Date()), to: VERSION, since: APP_EDITS_SINCE, tree: tree.config.name }),
    research: [settings.trees()?.value, settings.shared()?.value].filter((p): p is string => !!p),
    record: (made, before) => {
      settings.reload();
      settings.config.backups = [...before, made];
      settings.save();
    },
  });
  // the one made now (a backup of the last day that holds it already: none made, none said)
  return r.made ? r.backup : undefined;
}

/** What settleAppEdits did: questions closed, in how many records, and the backup made first. */
export interface AppEditsSettled {
  changed: number;
  records: number;
  backup?: BackupRecord;
}

/**
 * Once per research, at the first start of this strom and at a bridge's start: the fix applied by itself, its decision
 * kept as the person's fixes are (strom fixes undo app-edits puts it back) — in one commit, the research backed up first
 * when there is a question to close (`from`: the strom that ran before, for the backup's name). Also in an archive.
 * Skipped as settleReaders is (somebody at work, another computer's seal, data changed outside strom, a dry run); a
 * backup that cannot be made writes nothing (it throws: tried again next time).
 */
export function settleAppEdits(tree: Tree, opts: { from?: string } = {}): AppEditsSettled | undefined {
  const settled = () => !!tree.config.settled?.includes(APP_EDITS_SETTLED);
  if (tree.dryRun || settled() || !quiet(tree)) return undefined;
  // a question to close: the research backed up first (outside its lock — the backup takes it to copy)
  const backedUp = appEditFixes(tree).fixes.length > 0 && writableUnasked(tree);
  const backup = backedUp ? backupBeforeAppEdits(tree, opts.from) : undefined;
  let out: AppEditsSettled | undefined;
  tree.atomically(() => {
    if (!freshConfig(tree) || settled() || !writableUnasked(tree)) return;
    const found = appEditFixes(tree).fixes;
    // one found only now (asked meanwhile): none closed without the backup — next time
    if (found.length && !backedUp) return;
    const r = applyAppEdits(tree, found, APP_EDITS_SINCE, found.length ? fixedDecision("app-edits", VERSION) : undefined);
    tree.commit(r.changed ? `Questions of what the user changed in the Strom app closed for the user: ${r.changed}` : "What the user changed in the Strom app holds at once from now on");
    out = { ...r, ...(backup ? { backup } : {}) };
  });
  return out;
}
