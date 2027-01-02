// `strom verify` — was anything changed outside strom?
//
// Two levels, both built on the same facts:
//
// fast (before every write, in the commit gate, in orientation)
//   1. HEAD carries a valid commit seal → everything committed is trusted,
//      because strom only commits behind its own gate.
//   2. Only what changed since HEAD is examined: new operations must continue
//      the chain and be signed, every changed record must match the hash its
//      operation recorded. Cost: two git calls when nothing changed.
//
// full (`strom verify`, `strom check`)
//   Every operation of every log and every record file, plus the commit seal.

import { opsLogs } from "./opslog.ts";
import { historyLostError, lostOnRepair } from "./repair.ts";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import * as git from "./git.ts";
import type { Finding } from "./check.ts";
import { RECORD_TYPES } from "./model.ts";
import { createKey, fileSha, fingerprint, loadKey, otherKeys, readCommitSeal, verifyCommitSeal, verifyOp } from "./seal.ts";
import { settingsHidden } from "./oldsettings.ts";
import type { Op, Tree } from "./tree.ts";
import type { Env } from "./paths.ts";
import { NeedsConsentError, StromError } from "./errors.ts";
import { counted } from "../cli/format.ts";
import { liveHolder } from "./lock.ts";
import { ofFolder } from "./remembered.ts";
import { giveNotesBack, guard, notesTakenOffByApp } from "./guard.ts";
import { addAll, keepOnly } from "./longlists.ts";
import { unfinishedFile } from "./unfinished.ts";

/** What changed since HEAD, with the committed versions — shared by verify and guard. */
export interface Snapshot {
  changes: git.Change[];
  head: Map<string, string | undefined>;
  /** What an interrupted write left in git's index alone (leftoverOf): no change, never among `changes`. */
  leftovers: string[];
}

/**
 * What strom alone writes in a tree, each change through a sealed operation: the records and their history (data/), the
 * tree's settings (strom.json), the history at the places of the tree (history/: core/pastevents.ts) and the person's
 * decisions on the tree's quality (quality/: core/surnames.ts).
 */
export const SEALED_PATHS = ["data", "strom.json", "history", "quality"];

/** The folders of files strom writes whole, as a record, outside data/: history/, quality/. */
const WHOLE_DIRS = ["history", "quality"];

/** A file strom writes whole, as a record, outside data/ (history/…, quality/…). */
export function isHistoryPath(p: string): boolean {
  return WHOLE_DIRS.some((d) => p.startsWith(`${d}/`));
}

export function snapshot(tree: Tree): Snapshot {
  if (!git.hasHead(tree.root)) return { changes: [], head: new Map(), leftovers: [] };
  // (under the lock: kept for the index of the files' hashes, which needs it in the same hold)
  const all = git.changes(tree.root, SEALED_PATHS, tree.holdsLock);
  const head = git.showFiles(tree.root, "HEAD", all.map((c) => c.path));
  const leftovers = all.filter((c) => leftoverOf(tree.root, c, head.get(c.path))).map((c) => c.path);
  const changes = leftovers.length ? all.filter((c) => !leftovers.includes(c.path)) : all;
  return { changes, head, leftovers };
}

/**
 * What a write taken back after its git add left in git's index (found on Windows, 1.26.0: its files put back, the
 * process ended or git's index held by another program before they were taken out of it — every write after it refused,
 * "data was changed outside strom", its new log and record said deleted): a path the index holds while it is neither
 * in the last commit nor in the folder. Nothing of it was ever in the history and nothing of it is in the folder: no
 * change of anybody's. Only that: a file of the last commit deleted or edited (staged or not), or the index alone
 * differing from a file of the last commit, is still said — strom repair puts that back (its index with it).
 */
function leftoverOf(root: string, c: git.Change, committed: string | undefined): boolean {
  // added to the index ("AD": a path the last commit does not have, so git says) — never a deletion or a change of a
  // path of the last commit, whatever was read of it
  if (c.code[0] !== "A") return false;
  const abs = path.join(root, c.path);
  return committed === undefined && !fs.existsSync(abs) && !inCloudOnly(abs);
}

/**
 * Take what an interrupted write left in git's index out of it (back to the last commit) before strom writes: else its
 * next commit would hold it — a record or a log in the history that is in no folder. Under the tree's lock. git's words
 * when it could not (its index held, a lock left), else undefined.
 */
export function settleLeftovers(tree: Tree, snap: Snapshot): string | undefined {
  if (!snap.leftovers.length || tree.dryRun) return undefined;
  return git.unstage(tree.root, snap.leftovers);
}

/**
 * Writing refused while git's index holds what an interrupted write left and git could not take it out: the way is
 * strom repair (it takes away a lock no git holds any more), never "changed outside strom".
 */
export function leftoversError(files: string[], said: string): StromError {
  const first = files[0] ?? "data/";
  return new StromError(`git's index still holds what an interrupted write left (${counted(Math.max(1, files.length), "file")}, the first: ${first}) and git could not take it out — nothing written`, {
    hint: "strom repair   (puts git's index back to the last sealed state; then run the command again)",
    code: "tree.index-leftovers",
    params: { n: String(Math.max(1, files.length)), first },
    details: [said, ...files.slice(0, 50)],
  });
}

export interface Integrity {
  findings: Finding[];
  /** Tree-relative paths whose content is not what strom sealed. */
  tampered: string[];
  /**
   * Files changed since the last commit as an operation the last commit holds already sealed them (verifyFast): strom's
   * own work a commit left behind — the next commit takes them (cli/commit.ts autoCommit), never "changed outside strom".
   */
  sealedBefore?: string[];
  /**
   * Logs added since the last commit that nobody wrote into for a while (LEFT_BEHIND_MS), with the files their operations
   * sealed last and as they are: a write whose commit was refused (strom 1.31 refused it for a check of its own), its
   * process long gone — the next commit takes them (cli/commit.ts autoCommit), the research whole in git again.
   */
  leftBehind?: string[];
}

/** How long a log added since the last commit lies untouched before it is taken as a write left behind. */
export const LEFT_BEHIND_MS = 10 * 60_000;

const RECORD_DIRS = new Set(Object.values(RECORD_TYPES).map((d) => `data/${d.dir}/`));

function isRecordPath(p: string): boolean {
  const dir = p.slice(0, p.lastIndexOf("/") + 1);
  return RECORD_DIRS.has(dir) && p.endsWith(".json");
}

function parseOps(text: string, file: string, findings: Finding[], startLine = 0): Op[] {
  const out: Op[] = [];
  text.split("\n").forEach((line, i) => {
    if (!line.trim()) return;
    try {
      out.push(JSON.parse(line) as Op);
    } catch {
      findings.push({ level: "error", code: "ops-corrupt", file, message: `line ${startLine + i + 1} is not valid JSON` });
    }
  });
  return out;
}

/** Every operation log of the tree, oldest first. */
function readLogs(tree: Tree, findings: Finding[]): Log[] {
  return opsLogs(tree.dataDir).map((file) => {
    const rel = path.relative(tree.root, file).split(path.sep).join("/");
    return { rel, ops: parseOps(fs.readFileSync(file, "utf8"), rel, findings) };
  });
}

/**
 * A research sealed with two keys of this computer: the settings' own and another in an old settings folder (strom of
 * an app packaged for Windows and of a terminal each had their own: core/oldsettings.ts). Its writes are the person's,
 * never "outside strom" — united by the person in their terminal (strom seal adopt), never undone by strom repair.
 */
export const OTHER_KEY = "other-key";
const OTHER_KEY_HINT = "the user runs in their terminal: strom seal adopt   (unites the keys — never strom repair, which would undo that work)";

/**
 * Two keys of this computer and changes outside strom at once (a commit made with git on top of the other key's work):
 * one way, never two that contradict each other — strom repair first (it undoes only what was done outside strom, the
 * work of both keys stays: it restores to the newest commit any key of this computer sealed), then strom seal adopt.
 * Never the other way round: uniting commits what is there, a record changed outside strom with it. `hidden`: started
 * by an app packaged for Windows, the terminal's key out of its sight — strom repair there too, in the terminal.
 */
export function oneWay(findings: Finding[], hidden: () => boolean): Finding[] {
  const repairs = findings.filter((f) => f.level === "error" && f.code !== OTHER_KEY && f.hint?.startsWith("strom repair"));
  if (!repairs.length) return findings;
  const where = hidden() ? "the user runs in their terminal: " : "";
  for (const f of repairs) f.hint = `${where}strom repair   (undoes only what was done outside strom — the work of both keys of this computer stays), then strom seal adopt`;
  for (const f of findings) if (f.code === OTHER_KEY) f.hint = AFTER_REPAIR_HINT;
  return findings;
}
export const AFTER_REPAIR_HINT = "after strom repair, the user runs in their terminal: strom seal adopt   (unites the keys)";

/**
 * The keys the check knows besides the tree's: `trusted` (strom seal adopt checking every operation of another key of
 * this computer with it), `united` (the other keys' fingerprints a seal.unite took, each with until when), the other keys
 * of this computer (read only when an operation or the last commit is not the tree's key's: what to tell).
 */
interface Keys {
  trusted: Map<string, Buffer>;
  united: Map<string, string>;
  others: () => Map<string, Buffer>;
  /** Started by an app packaged for Windows, the terminal's key out of its sight (oldsettings.ts settingsHidden). */
  hidden: () => boolean;
  /** Was this operation of another computer there when the person took the tree over with its key (takenOver)? The full check alone asks. */
  taken: (op: Op, file: string) => boolean;
  /** The tree is being taken over from another computer although its key is here (sealedElsewhere): what other computers signed is as without the key. */
  elsewhere: boolean;
}

function keysOf(tree: Tree, trust: Buffer[] = [], united = new Map<string, string>(), taken: Keys["taken"] = () => false, elsewhere = false): Keys {
  let others: Map<string, Buffer> | undefined;
  let hidden: boolean | undefined;
  return {
    hidden: () => (hidden ??= settingsHidden(tree.env)),
    trusted: new Map(trust.map((k) => [fingerprint(k), k])),
    united,
    taken,
    elsewhere,
    others: () => (others ??= new Map(tree.key ? otherKeys(tree.env, tree.config.id, tree.key).map((o) => [fingerprint(o.key), o.key]) : [])),
  };
}

/** Is an operation shaped as strom signs one (a key's fingerprint and a signature), whatever key it was? */
function strommade(op: Op): boolean {
  return typeof op.k === "string" && /^[0-9a-f]{12}$/u.test(op.k) && typeof op.sig === "string" && /^[0-9a-f]{32}$/u.test(op.sig);
}

/** The subject of the commit of every taking over (takeOver), in every version of strom. */
export const ADOPTED_COMMIT = "Seal: tree adopted on this computer";

/** A log of operations: tree-relative, and what it holds. */
interface Log {
  rel: string;
  ops: Op[];
}

/**
 * The print of every operation in these logs that is not of this key (`fp` its fingerprint; none: of them all), each
 * with the log it lies in, in its order there. What this computer writes later changes nothing of it, nor does a
 * history written again (strom pack); an operation more, one less, one changed or moved elsewhere does.
 */
function takenPrint(logs: Log[], fp: string | undefined): string {
  const hash = crypto.createHash("sha256");
  for (const { rel, ops } of [...logs].sort((a, b) => (a.rel < b.rel ? -1 : a.rel > b.rel ? 1 : 0)))
    for (const op of ops) if (op.k !== fp) hash.update(`${JSON.stringify([rel, op])}\n`);
  return hash.digest("hex");
}

/** A taking over this key really signed. */
const isOwnAdoption = (op: Op, key: Buffer, fp: string): boolean => op.op === "seal.adopt" && op.k === fp && verifyOp(op as unknown as Record<string, unknown>, key);

/**
 * The tree taken over on this computer, after the person's yes: a key of this computer where it has none, the operation
 * seal.adopt with the print of what is taken (takenPrint) signed in it, its commit. Under the tree's lock.
 */
export function takeOver(tree: Tree, summary: string): void {
  if (!tree.key) createKey(tree.env, tree.config.id);
  tree.reloadKey();
  const taken = takenPrint(readLogs(tree, []), fingerprint(tree.requireKey()));
  tree.appendOp({ op: "seal.adopt", targets: [], files: [], summary, taken });
  tree.commit(ADOPTED_COMMIT);
}

/** A taking over of a tree that is proven (provenAdoptions): its commit, and the operations of other computers every log held in it. */
export interface Adoption {
  commit: git.HeadInfo;
  /** log (tree-relative) → its operations, each as JSON. */
  held: Map<string, Set<string>>;
  /** By a strom before 1.49, its operation without the print of what was taken: proven by the commit's seal alone. */
  unprinted: boolean;
}

/**
 * The takings over of a tree with this key the history proves, newest first. The subject of a commit (ADOPTED_COMMIT)
 * only says where to look, its tree is read by its hash (git.ts provenFiles). What proves it is the operation the person
 * said yes to: the print signed in it is the one of the very logs the commit holds. The seal of a commit proves less —
 * strom seals what lies in git's index, also in a commit without an operation (strom agents sync, strom export), and the
 * seal covers the tree alone, neither its message nor its place in the history (found 2027-01-02).
 * A taking over by a strom before 1.49 has no print: there the commit has to be sealed and be the one of the taking over
 * itself — that operation is the newest this key signed in it, the last one of its log. Nothing found, no git, an object
 * missing: no proof.
 */
export function* provenAdoptions(dir: string, key: Buffer): Generator<Adoption> {
  const fp = fingerprint(key);
  for (const commit of git.commitsNamed(dir, ADOPTED_COMMIT)) {
    const files = git.provenFiles(dir, commit.tree, "data/ops");
    if (!files) continue;
    const logs: Log[] = [...files].filter(([rel]) => rel.endsWith(".jsonl")).map(([rel, text]) => ({ rel, ops: parseOps(text, rel, []) }));
    const print = takenPrint(logs, fp);
    const printed = logs.some(({ ops }) => ops.some((op) => op.taken === print && isOwnAdoption(op, key, fp)));
    if (!printed && !(verifyCommitSeal(key, commit.tree, commit.message) && endsWithAdoption(logs, key, fp))) continue;
    const held = new Map(logs.map(({ rel, ops }) => [rel, new Set(ops.filter((op) => op.k !== fp).map((op) => JSON.stringify(op)))]));
    yield { commit, held, unprinted: !printed };
  }
}

/** Is a taking over without a print the newest operation this key signed in these logs, and the last one of its log? */
function endsWithAdoption(logs: Log[], key: Buffer, fp: string): boolean {
  let newest: { op: Op; last: boolean } | undefined;
  let twice = false;
  for (const { ops } of logs)
    for (const [i, op] of ops.entries()) {
      if (op.k !== fp || (newest && op.at < newest.op.at) || !verifyOp(op as unknown as Record<string, unknown>, key)) continue;
      twice = newest?.op.at === op.at;
      newest = { op, last: i === ops.length - 1 };
    }
  return newest?.op.op === "seal.adopt" && !("taken" in newest.op) && newest.last && !twice;
}

/**
 * Which operations of other computers the person took over with the tree: one that went through several computers (A made
 * it, B took it over, C took it from B) holds the takings over of all of them, and what stood in its logs when this
 * computer's key took it over is no work done outside strom (found 2027-01-02: every full check said so for good from
 * the second one on). All of them where they are still what the print of a taking over says; else only what a proven
 * taking over held, line by line (provenAdoptions): never an operation's own time or its place in a log — both can be
 * written as one likes. One without a print counts only while none with it is as new: that one took everything of
 * before. Without that proof (the history lost, damaged or rewritten) everything is said as it was before any of this.
 * Looked for only when such an operation is met.
 */
function takenOver(tree: Tree, logs: Log[]): Keys["taken"] {
  const key = tree.key;
  if (!key) return () => false;
  const found: Adoption[] = [];
  let more: Generator<Adoption> | undefined = provenAdoptions(tree.root, key);
  const next = (): Adoption | undefined => {
    try {
      const r = more?.next();
      if (r && !r.done) return found.push(r.value), r.value;
    } catch {
      // no git just now: no proof
    }
    more = undefined;
    return undefined;
  };
  let own: { whole: boolean; unprinted: boolean } | undefined;
  return (op, rel) => {
    own ??= ownAdoptions(logs, key);
    if (own.whole) return true;
    const line = JSON.stringify(op);
    for (let i = 0; ; i++) {
      const adoption = found[i] ?? next();
      if (!adoption) return false;
      if (adoption.unprinted && !own.unprinted) continue;
      if (adoption.held.get(rel)?.has(line)) return true;
    }
  };
}

/** Of this key's takings over in the logs: does the print of one say the very operations of others there are, and is the newest one without a print? */
function ownAdoptions(logs: Log[], key: Buffer): { whole: boolean; unprinted: boolean } {
  const fp = fingerprint(key);
  const own = logs.flatMap(({ ops }) => ops.filter((op) => isOwnAdoption(op, key, fp)));
  const printed = own.filter((op) => "taken" in op);
  const print = printed.length ? takenPrint(logs, fp) : undefined;
  return {
    whole: printed.some((op) => op.taken === print),
    unprinted: own.some((op) => !("taken" in op) && printed.every((p) => p.at < op.at)),
  };
}

/** Check chain and signatures of a run of operations. */
function checkOps(tree: Tree, ops: Op[], prevSig: string, file: string, findings: Finding[], keys: Keys = keysOf(tree)): void {
  const key = tree.key;
  const fp = key ? fingerprint(key) : undefined;
  let prev = prevSig;
  let adopted = false;
  for (const op of ops) {
    if (op.prev !== prev) findings.push({ level: "error", code: "chain-broken", file, message: `operation ${op.op} at ${op.at}: chain broken (log rewritten or edited)` });
    prev = op.sig ?? "";
    if (op.op === "seal.adopt") adopted = true;
    if (!key) continue;
    const trusted = keys.trusted.get(op.k);
    if (op.k === fp || trusted) {
      if (!verifyOp(op as unknown as Record<string, unknown>, trusted ?? key))
        findings.push({ level: "error", code: "forged-op", file, message: `operation ${op.op} at ${op.at} has an invalid signature (written outside strom)` });
    } else if ((keys.united.get(op.k) ?? "") >= op.at) {
      // another key of this computer, its operations until then checked and taken when the person united the keys
    } else if (keys.elsewhere) {
      // another computer's, taken over with the tree
    } else if (adopted && !keys.taken(op, file)) {
      const other = keys.others().get(op.k);
      if (other && verifyOp(op as unknown as Record<string, unknown>, other))
        findings.push({ level: "error", code: OTHER_KEY, file, message: `operation ${op.op} at ${op.at} is signed with another seal key of strom on this computer (a second copy of strom's settings)`, hint: OTHER_KEY_HINT });
      // a key out of sight only for what strom signs (a fingerprint and a signature): anything else was written outside
      else if (keys.hidden() && strommade(op))
        findings.push({ level: "error", code: OTHER_KEY, file, message: `operation ${op.op} at ${op.at} is signed with a key this strom does not see (an app packaged for Windows started it)`, hint: OTHER_KEY_HINT });
      else findings.push({ level: "error", code: "forged-op", file, message: `operation ${op.op} at ${op.at} is signed with an unknown key after the tree was adopted` });
    }
  }
}

function headSeal(tree: Tree, findings: Finding[], keys: Keys = keysOf(tree)): void {
  const head = git.headInfo(tree.root);
  if (!head) return;
  const key = tree.key;
  if (!key) {
    findings.push({
      level: "warn",
      code: "foreign-seal",
      message: "this tree was sealed on another computer — reading works, writing needs the user's consent",
      hint: "the user runs in their terminal: strom seal adopt",
    });
    return;
  }
  const sealedWith = (k: Buffer) => verifyCommitSeal(k, head.tree, head.message);
  if (keys.elsewhere) return;
  if (sealedWith(key) || [...keys.trusted.values()].some(sealedWith)) return;
  if ([...keys.others().values()].some(sealedWith))
    findings.push({
      level: "error",
      code: OTHER_KEY,
      message: "the last commit was sealed with another seal key of strom on this computer (a second copy of strom's settings)",
      hint: OTHER_KEY_HINT,
    });
  // started by an app packaged for Windows: the terminal's key is out of its sight — the terminal unites them (where
  // seal adopt checks every seal again: a commit of nobody's stays refused). Only a commit with strom's seal: one
  // without (git used directly) is said as it always was, never sent to uniting it cannot do
  else if (keys.hidden() && readCommitSeal(head.message) !== undefined)
    findings.push({
      level: "error",
      code: OTHER_KEY,
      message: "the last commit was not sealed with a key this strom sees — an app packaged for Windows started it, the key of the terminal's strom is out of its sight",
      hint: OTHER_KEY_HINT,
    });
  else
    findings.push({
      level: "error",
      code: "foreign-commit",
      message: "the last commit was not made by strom (git used directly)",
      hint: "strom repair   (return to the last sealed state)",
    });
}

/**
 * A tree whose key is here and whose last commit another computer sealed with a key of its own (never of this one, nor
 * one a packaged app's strom may not see; a commit without strom's seal is git used directly): it was taken over there
 * and comes back. What it is the person says — strom unpack takes it over again on their yes, as on any computer.
 */
export function sealedElsewhere(tree: Tree): boolean {
  return elsewhereOf(tree.root, tree.env, tree.config.id, tree.key);
}

function elsewhereOf(root: string, env: Env, id: string, key: Buffer | undefined): boolean {
  const head = git.headInfo(root);
  if (!head || !key || readCommitSeal(head.message) === undefined || settingsHidden(env)) return false;
  return ![key, ...otherKeys(env, id, key).map((o) => o.key)].some((k) => verifyCommitSeal(k, head.tree, head.message));
}

/** What is said of a tree of sealedElsewhere before the person takes it over again. */
export interface FromElsewhere {
  /** When this computer's key last signed an operation in it; undefined: none is there. */
  here?: string;
  /** Its operations of other computers, and when the last of them says it was. */
  others: number;
  last?: string;
}

/** The same of a tree in a package, before anything of it is put in place: undefined unless it is one of sealedElsewhere. Only read; a line no strom wrote is passed by (the check that follows the yes says it). */
export function fromElsewhere(root: string, env: Env, id: string): FromElsewhere | undefined {
  const key = loadKey(env, id);
  if (!key || !elsewhereOf(root, env, id, key)) return undefined;
  const fp = fingerprint(key);
  const out: FromElsewhere = { others: 0 };
  for (const file of opsLogs(path.join(root, "data")))
    for (const op of parseOps(fs.readFileSync(file, "utf8"), file, [])) {
      // another's file, its time shown in a terminal: nothing but a time
      if (typeof op?.at !== "string" || !/^\d{4}-\d\d-\d\dT[\d:.]+Z$/u.test(op.at)) continue;
      if (op.k === fp && verifyOp(op as unknown as Record<string, unknown>, key)) {
        if (!out.here || op.at > out.here) out.here = op.at;
      } else {
        out.others++;
        if (!out.last || op.at > out.last) out.last = op.at;
      }
    }
  return out;
}

/**
 * iCloud's placeholder of a file it keeps only in the cloud ("optimise storage"): `.<name>.icloud` where the file was —
 * the name of the file it stands for, else undefined.
 */
export function placeholderOf(name: string): string | undefined {
  return /^\.(.+)\.icloud$/su.exec(name)?.[1];
}

/** Is a file not there only because iCloud keeps it in the cloud (its placeholder beside where it was)? */
export function inCloudOnly(abs: string): boolean {
  return !fs.existsSync(abs) && fs.existsSync(path.join(path.dirname(abs), `.${path.basename(abs)}.icloud`));
}

/** What notDownloaded saw in a folder: its stamp then, its folders and the names iCloud's placeholders there stand for. */
interface FolderSeen {
  key: string;
  dirs: string[];
  names: string[];
}
/**
 * The folders of the researches as last read, each while its stamp is the same (a name put in or taken away changes it):
 * the bridge asks at every /status and before every write of the app's, and a long research has tens of thousands of
 * names there — read anew each time half a second, seconds on a busy computer (1225).
 */
const foldersSeen = ofFolder(new Map<string, FolderSeen>());
/** A folder changed this recently may change again within the same tick of its clock: read again, not kept. */
const FOLDER_STABLE_MS = 2000;
/** How many folders were read (tests). */
export const foldersRead = { count: 0 };

function folderSeen(dir: string): FolderSeen | undefined {
  let st: fs.BigIntStats;
  try {
    st = fs.statSync(dir, { bigint: true });
  } catch {
    foldersSeen.delete(dir);
    return undefined;
  }
  const key = `${st.ino}:${st.mtimeNs}:${st.ctimeNs}`;
  const had = foldersSeen.get(dir);
  if (had?.key === key) return had;
  foldersSeen.delete(dir);
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return undefined;
  }
  foldersRead.count++;
  const seen: FolderSeen = { key, dirs: [], names: [] };
  for (const e of entries) {
    if (e.isDirectory()) seen.dirs.push(e.name);
    else {
      const name = placeholderOf(e.name);
      if (name) seen.names.push(name);
    }
  }
  // (kept by its stamp before it was read: changed meanwhile, it has another the next time)
  if (Date.now() - Number(st.mtimeNs / 1_000_000n) >= FOLDER_STABLE_MS) foldersSeen.set(dir, seen);
  return seen;
}

/**
 * The files of a research iCloud has not downloaded (only their placeholders here: the research's folder in iCloud
 * Drive, its storage optimised), tree-relative with "/" — its records and history (data/) and strom.json. Reads the
 * folders' names only, never a file — and only those of the folders that changed since.
 */
export function notDownloaded(root: string): string[] {
  const out: string[] = [];
  const walk = (dir: string, rel: string) => {
    const seen = folderSeen(dir);
    if (!seen) return;
    for (const d of seen.dirs) walk(path.join(dir, d), `${rel}${d}/`);
    for (const name of seen.names) if (!fs.existsSync(path.join(dir, name))) out.push(`${rel}${name}`);
  };
  walk(path.join(root, "data"), "data/");
  if (inCloudOnly(path.join(root, "strom.json"))) out.push("strom.json");
  return out.sort();
}

export const NOT_DOWNLOADED = "not-downloaded";

/**
 * Files only in iCloud, as one finding (never "deleted outside strom → strom repair": repair would write the sealed
 * version over the one in the cloud, and remove its placeholder): how many, the first, and the way — download them.
 */
function notDownloadedFinding(files: string[]): Finding {
  const first = files[0]!;
  const id = isRecordPath(first) ? path.basename(first, ".json") : undefined;
  return {
    level: "error",
    code: NOT_DOWNLOADED,
    ...(id ? { id } : {}),
    file: first,
    count: files.length,
    message: files.length === 1 ? "not downloaded from iCloud yet — only its placeholder is here" : `${files.length} files not downloaded from iCloud yet (the first: ${first}) — only their placeholders are here`,
    hint: "open the research's folder in Finder and download it (or take the folder out of iCloud Drive), then check again — never strom repair",
  };
}

function checkRecordFile(tree: Tree, rel: string, expected: string | undefined, untracked: boolean, findings: Finding[], tampered: Set<string>, cloud?: Set<string>): void {
  const id = path.basename(rel, ".json");
  const abs = path.join(tree.root, rel);
  // only in iCloud: not downloaded yet, no change of anybody's (said once for all of them)
  if (cloud && inCloudOnly(abs)) {
    cloud.add(rel);
    return;
  }
  if (!fs.existsSync(abs)) {
    tampered.add(rel);
    findings.push({ level: "error", code: "manual-delete", id, file: rel, message: "record was deleted outside strom", hint: "strom repair" });
    return;
  }
  if (expected === undefined) {
    // No operation wrote this content: a new file is unsealed, a changed one was edited by hand.
    tampered.add(rel);
    findings.push(
      untracked
        ? { level: "error", code: "unsealed", id, file: rel, message: "record was created outside strom", hint: "strom repair" }
        : { level: "error", code: "manual-edit", id, file: rel, message: "record was edited outside strom", hint: "strom repair" },
    );
    return;
  }
  if (fileSha(abs) !== expected) {
    tampered.add(rel);
    findings.push({ level: "error", code: "manual-edit", id, file: rel, message: "record was edited outside strom", hint: "strom repair" });
  }
}

/** A file of history/ or quality/ not as strom sealed it. */
function historyFinding(rel: string, how: "edited" | "deleted" | "unsealed"): Finding {
  return {
    level: "error",
    code: how === "unsealed" ? "unsealed" : how === "deleted" ? "manual-delete" : rel.startsWith("quality/") ? "quality-edited" : "history-edited",
    file: rel,
    message: how === "unsealed" ? `${rel} was created outside strom` : how === "deleted" ? `${rel} was deleted outside strom` : `${rel} was changed outside strom`,
    hint: "strom repair",
  };
}

/** The files under history/ and quality/ of a tree (tree-relative, "/"), a placeholder of iCloud and .DS_Store aside. */
function historyFiles(root: string): string[] {
  const out: string[] = [];
  const walk = (dir: string, rel: string) => {
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (e.name === ".DS_Store" || placeholderOf(e.name) !== undefined) continue;
      if (e.isDirectory()) walk(path.join(dir, e.name), `${rel}${e.name}/`);
      else if (e.isFile()) out.push(`${rel}${e.name}`);
    }
  };
  for (const d of WHOLE_DIRS) walk(path.join(root, d), `${d}/`);
  return out;
}

/** Fast check: HEAD seal + everything changed since HEAD. */
export function verifyFast(tree: Tree, snap: Snapshot = snapshot(tree)): Integrity {
  const findings: Finding[] = [];
  const tampered = new Set<string>();
  if (!git.hasHead(tree.root)) return { findings, tampered: [] };
  const keys = keysOf(tree);
  headSeal(tree, findings, keys);
  const { changes, head: committed } = snap;
  if (changes.length === 0) return { findings: united(findings, keys), tampered: [] };

  const opsChanged = changes.filter((c) => c.path.startsWith("data/ops/") && c.path.endsWith(".jsonl"));
  const latest = new Map<string, string>();
  const cloud = new Set<string>();
  // what every changed log added, ordered by time across them as verifyFull orders them — never by the order git names
  // the logs in (found on Windows, 1.31: a session's start woke its task in the agent's log and took it up in the
  // session's own, "N0442.…" named before "agent-…": the older operation had the last word, the task said edited outside
  // strom, the start not committed and every write after it refused)
  const addedAll: Op[] = [];
  const logOf = new Map<Op, string>();
  for (const c of opsChanged) {
    const before = committed.get(c.path) ?? "";
    const abs = path.join(tree.root, c.path);
    if (inCloudOnly(abs)) {
      cloud.add(c.path);
      continue;
    }
    if (!fs.existsSync(abs)) {
      findings.push({ level: "error", code: "ops-deleted", file: c.path, message: "operation log was deleted" });
      continue;
    }
    const now = fs.readFileSync(abs, "utf8");
    if (!now.startsWith(before)) {
      findings.push({ level: "error", code: "ops-rewritten", file: c.path, message: "operation log was rewritten (it is append-only)" });
      continue;
    }
    const prior = parseOps(before, c.path, findings);
    const added = parseOps(now.slice(before.length), c.path, findings, prior.length);
    checkOps(tree, added, prior.at(-1)?.sig ?? "", c.path, findings, keys);
    for (const op of added) logOf.set(op, c.path);
    addAll(addedAll, added);
  }
  addedAll.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
  const lastLog = new Map<string, string>();
  for (const op of addedAll)
    for (const f of op.files ?? []) {
      latest.set(f.path, f.sha);
      lastLog.set(f.path, logOf.get(op)!);
    }
  // A file changed since the last commit that no operation added since sealed: its last word is the newest operation of
  // every log, as strom verify judges it — an operation the last commit holds while its file stayed out of that commit
  // (found on Windows, 1.31: every write refused, "the history is older", while strom verify was content) is strom's own
  // work, not a change outside strom. Read only when such a file is there: the logs of the whole research, once.
  // Only where git's index holds nothing else than the folder: an edit taken back after its git add ("MM") would go
  // into the next commit from the index, never sealed — still said.
  let everyLog: Map<string, string> | undefined;
  const sealedBefore = new Set<string>();
  const indexOdd = new Set(changes.filter((c) => !asInFolder(c)).map((c) => c.path));
  const expectedOf = (p: string): string | undefined => {
    const own = latest.get(p);
    if (own !== undefined || indexOdd.has(p)) return own;
    everyLog ??= sealedByEveryLog(tree);
    const before = everyLog.get(p);
    if (before !== undefined) sealedBefore.add(p);
    return before;
  };

  for (const c of changes) {
    // iCloud's placeholder of a file: the file it stands for says it (a record, a log of the history)
    const stands = placeholderOf(path.posix.basename(c.path));
    if (stands !== undefined) {
      const rel = path.posix.join(path.posix.dirname(c.path), stands);
      if (inCloudOnly(path.join(tree.root, rel))) cloud.add(rel);
      continue;
    }
    if (c.path.startsWith("data/ops/") || c.path === "data/_counters.json") continue;
    if (c.path === "strom.json") {
      // strom changes its config through a logged operation (strom config set --for-tree).
      const sealed = expectedOf(c.path);
      if (sealed !== undefined && sealed === fileSha(path.join(tree.root, c.path))) continue;
      sealedBefore.delete(c.path);
      findings.push({ level: "error", code: "config-edited", file: c.path, message: "strom.json was changed outside strom", hint: "strom repair" });
      tampered.add(c.path);
      continue;
    }
    if (isHistoryPath(c.path)) {
      // written whole by strom through a sealed operation (strom history …), as a record
      const abs = path.join(tree.root, c.path);
      const sealed = expectedOf(c.path);
      if (sealed !== undefined && fs.existsSync(abs) && sealed === fileSha(abs)) continue;
      sealedBefore.delete(c.path);
      findings.push(historyFinding(c.path, fs.existsSync(abs) ? (c.code === "??" && sealed === undefined ? "unsealed" : "edited") : "deleted"));
      tampered.add(c.path);
      continue;
    }
    if (!isRecordPath(c.path)) {
      findings.push({ level: "error", code: "unsealed", file: c.path, message: "unknown file in data/ (created outside strom)", hint: "strom repair" });
      tampered.add(c.path);
      continue;
    }
    checkRecordFile(tree, c.path, expectedOf(c.path), c.code === "??", findings, tampered, cloud);
    if (tampered.has(c.path) || cloud.has(c.path)) sealedBefore.delete(c.path);
  }
  if (cloud.size) findings.unshift(notDownloadedFinding([...cloud].sort()));
  const left = leftBehindOf(tree, opsChanged, lastLog, findings, indexOdd);
  const fast = { findings: united(findings, keys), tampered: [...tampered], ...(sealedBefore.size ? { sealedBefore: [...sealedBefore].sort() } : {}), ...(left.length ? { leftBehind: left } : {}) };
  return agreeWithFull(tree, fast, indexOdd);
}

/**
 * The logs added since the last commit untouched for LEFT_BEHIND_MS, and the files whose last word is theirs (Integrity
 * leftBehind) — only in a tree with nothing else to say: what is wrong is never taken into a commit.
 */
function leftBehindOf(tree: Tree, opsChanged: git.Change[], lastLog: Map<string, string>, findings: Finding[], indexOdd: Set<string>): string[] {
  if (findings.some((f) => f.level === "error")) return [];
  const old = Date.now() - LEFT_BEHIND_MS;
  const stale = new Set<string>();
  for (const c of opsChanged) {
    if (indexOdd.has(c.path)) continue;
    if (tree.endedLogs.has(c.path)) stale.add(c.path);
    try {
      if (fs.statSync(path.join(tree.root, c.path)).mtimeMs < old) stale.add(c.path);
    } catch {
      // gone or only in the cloud: said otherwise
    }
  }
  if (!stale.size) return [];
  const files = [...lastLog].filter(([p, log]) => stale.has(log) && !indexOdd.has(p)).map(([p]) => p);
  return [...stale, ...files].sort();
}

/** A change whose file in git's index is the last commit's or the folder's: a commit of it takes what is in the folder. */
function asInFolder(c: git.Change): boolean {
  return c.code[0] === " " || c.code[0] === "?" || c.code[1] === " ";
}

/** What the fast check may say of a file that the full one judges otherwise: a record or a file of the history. */
const FILE_FINDINGS = new Set(["unsealed", "manual-edit", "history-edited", "quality-edited"]);

/**
 * The fast check never refuses what strom verify finds in order (a write refused while strom verify and strom seal
 * accept had nothing to say left the person no way on, 1.31): files the fast check alone says changed outside strom,
 * the full check content with every one of them and git's index holding nothing else than the folder (indexOdd), are
 * strom's own work — taken by the next commit (sealedBefore).
 * Only then is the full check run: a tree in order never pays for it.
 */
function agreeWithFull(tree: Tree, fast: Integrity, indexOdd: Set<string>): Integrity {
  const errors = fast.findings.filter((f) => f.level === "error");
  if (!errors.length || !errors.every((f) => FILE_FINDINGS.has(f.code) && f.file && !indexOdd.has(f.file))) return fast;
  let full: Integrity;
  try {
    full = verifyFull(tree);
  } catch {
    return fast;
  }
  if (full.findings.some((f) => f.level === "error")) return fast;
  const files = new Set([...(fast.sealedBefore ?? []), ...errors.map((f) => f.file!)]);
  return { findings: fast.findings.filter((f) => f.level !== "error"), tampered: [], sealedBefore: [...files].sort() };
}

/**
 * What the newest operation of every log of the research sealed of each file (path → sha), as verifyFull orders them:
 * by their time across all logs. A log only in iCloud is left out (its file is said not downloaded on its own).
 */
function sealedByEveryLog(tree: Tree): Map<string, string> {
  const all: Op[] = [];
  const ignored: Finding[] = [];
  for (const file of opsLogs(tree.dataDir)) {
    if (inCloudOnly(file)) continue;
    let text: string;
    try {
      text = fs.readFileSync(file, "utf8");
    } catch {
      continue;
    }
    addAll(all, parseOps(text, file, ignored));
  }
  all.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
  const out = new Map<string, string>();
  for (const op of all) for (const f of op.files ?? []) out.set(f.path, f.sha);
  return out;
}

/** Another key of this computer among the findings: one way with what strom repair undoes (oneWay). */
function united(findings: Finding[], keys: Keys): Finding[] {
  return findings.some((f) => f.code === OTHER_KEY) ? oneWay(findings, keys.hidden) : findings;
}

/**
 * The other keys of this computer a seal.unite of the tree's own key took, each with when (its operations until then
 * are the person's).
 */
function unitedKeys(tree: Tree, logs: { ops: Op[] }[]): Map<string, string> {
  const united = new Map<string, string>();
  const key = tree.key;
  if (!key) return united;
  const fp = fingerprint(key);
  for (const { ops } of logs)
    for (const op of ops)
      if (op.op === "seal.unite" && op.k === fp && verifyOp(op as unknown as Record<string, unknown>, key))
        for (const k of op.keys ?? []) if ((united.get(k) ?? "") < op.at) united.set(k, op.at);
  return united;
}

/**
 * Full check: every operation and every record. `trust`: other keys of this computer whose operations and commits are
 * checked with them as the tree's own (strom seal adopt, before it unites them). `elsewhere`: a tree of sealedElsewhere
 * about to be taken over again — its chain, its records and what this computer signed checked, as strom does without a key.
 */
export function verifyFull(tree: Tree, o: { trust?: Buffer[]; elsewhere?: boolean } = {}): Integrity {
  const findings: Finding[] = [];
  const tampered = new Set<string>();
  const latest = new Map<string, string>();
  const all: Op[] = [];
  const logs = readLogs(tree, findings);
  const keys = keysOf(tree, o.trust, unitedKeys(tree, logs), takenOver(tree, logs), o.elsewhere);
  // the last commit said first, as ever
  const headFindings: Finding[] = [];
  headSeal(tree, headFindings, keys);
  findings.unshift(...headFindings);
  for (const { rel, ops } of logs) {
    checkOps(tree, ops, "", rel, findings, keys);
    addAll(all, ops);
  }
  // Logs are per session: the last word on a file is the newest operation across all of them.
  all.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
  for (const op of all)
    for (const sf of op.files ?? []) {
      // notes that came with the result of a task (core/taskaccept.ts): the person's own files from then on, written on as any other
      if (op.op === "task.accept" && sf.path.startsWith("notes/")) continue;
      latest.set(sf.path, sf.sha);
    }
  const present = new Set<string>();
  // what iCloud keeps in the cloud only (records, logs of the history): said once, first — what it holds cannot be judged
  const cloud = new Set(notDownloaded(tree.root));
  for (const def of Object.values(RECORD_TYPES)) {
    const dir = path.join(tree.dataDir, def.dir);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) {
      if (!f.endsWith(".json")) continue;
      const rel = `data/${def.dir}/${f}`;
      present.add(rel);
      checkRecordFile(tree, rel, latest.get(rel), true, findings, tampered, cloud);
    }
  }
  for (const rel of latest.keys()) if (!present.has(rel) && rel !== "strom.json" && !isHistoryPath(rel)) checkRecordFile(tree, rel, latest.get(rel), false, findings, tampered, cloud);
  // the history at the places of the tree: each file as its last operation sealed it, none that no operation wrote
  const history = new Set([...latest.keys()].filter(isHistoryPath));
  for (const rel of historyFiles(tree.root)) history.add(rel);
  for (const rel of [...history].sort()) {
    const abs = path.join(tree.root, ...rel.split("/"));
    if (inCloudOnly(abs)) {
      cloud.add(rel);
      continue;
    }
    const sealed = latest.get(rel);
    const there = fs.existsSync(abs);
    if (sealed !== undefined && there && fileSha(abs) === sealed) continue;
    tampered.add(rel);
    findings.push(historyFinding(rel, !there ? "deleted" : sealed === undefined ? "unsealed" : "edited"));
  }
  if (cloud.size) findings.unshift(notDownloadedFinding([...cloud].sort()));
  // a log of the history only in the cloud: what it sealed cannot be told here — no record said edited for it
  if ([...cloud].some((p) => p.startsWith("data/ops/"))) {
    const unjudged = new Set(findings.filter((f) => (f.code === "unsealed" || f.code === "manual-edit") && f.file));
    for (const f of unjudged) tampered.delete(f.file!);
    keepOnly(findings, (f) => !unjudged.has(f));
  }
  const cfg = latest.get("strom.json");
  if (cfg && fileSha(path.join(tree.root, "strom.json")) !== cfg) {
    tampered.add("strom.json");
    findings.push({ level: "error", code: "config-edited", file: "strom.json", message: "strom.json was changed outside strom", hint: "strom repair" });
  }
  return { findings: united(findings, keys), tampered: [...tampered] };
}

/**
 * Whether strom may write here unasked (a settle: nobody asked, nobody to ask): the tree sealed on this computer (not
 * another computer's seal waiting for the person's adoption) and nothing changed outside strom. Never throws: no is
 * "next time".
 */
export function writableUnasked(tree: Tree): boolean {
  if (!tree.key) return false;
  // a large write that ended on the way and could not be taken back yet waits there unsaved: never saved unasked
  if (fs.existsSync(unfinishedFile(tree.root))) return false;
  try {
    const snap = snapshot(tree);
    // what an interrupted write left in git's index: out of it first, or no write (its commit would hold it)
    if (settleLeftovers(tree, snap) !== undefined) return false;
    // a commit unasked takes what lies in the folder: never what the check of a write refuses (found: a write of 1.35.0
    // the check refused, its note lost by the commit of a fix of a newer strom at its first start — settleNotesBack first)
    return !verifyFast(tree, snap).findings.some((f) => f.level === "error") && !guard(tree, snap).some((f) => f.level === "error");
  } catch {
    return false;
  }
}

/**
 * A write ended by force between its files (Tree.finishCut) brought to its end and committed, a large one ended before
 * its commit (Tree.begin) taken back, before a command that only reads: nothing of it half done is ever read. What was
 * taken back: takenBackHere. Left to the next write while somebody holds the lock, where the
 * folder cannot be written, on another computer's seal. Never throws, also where the research does not open (a newer strom's:
 * the command itself says so, or goes on without it as the bridge does).
 */
export function settleCut(open: () => Tree): void {
  try {
    const tree = open();
    const cut = fs.existsSync(tree.cutFile);
    if (tree.dryRun || (!cut && !fs.existsSync(unfinishedFile(tree.root))) || !tree.key || liveHolder(tree.treeLockFile)) return;
    tree.withTreeLock(() => {
      if (cut && writableUnasked(tree)) tree.commit("A write that ended between its files, brought to its end");
    });
  } catch {
    // the next write brings it to its end
  }
}

/**
 * At the first start of a strom and at a bridge's start: the notes of the material a send of the Strom app took off with
 * no reason (core/guard.ts notesTakenOffByApp) given back and what waited with them committed — a research such a send
 * left refusing every write is whole again before anybody writes. Skipped as the fixes are (somebody at work, another
 * computer's seal, something else wrong, a dry run). How many records.
 */
export function settleNotesBack(tree: Tree, quiet: (t: Tree) => boolean): number {
  if (tree.dryRun || !tree.key || !quiet(tree)) return 0;
  let n = 0;
  tree.atomically(() => {
    if (!notesTakenOffByApp(tree, snapshot(tree)).length) return;
    const lost = giveNotesBack(tree, snapshot(tree));
    // something else wrong besides: given back no more (left as it was), said by strom check
    if (!writableUnasked(tree)) return void tree.rollback();
    tree.commit(`Notes of the material given back: a send of the Strom app had taken ${counted(lost, "note")} off`);
    n = lost;
  });
  return n;
}

/**
 * The newest commit any key of this computer sealed (strom of an app packaged for Windows and of a terminal each had
 * their own), and whether strom repair is the terminal's: started by such an app, a commit above it with strom's seal may
 * be the terminal's key out of its sight — never undone from here, the terminal's strom sees both keys.
 */
export function lastSealed(tree: Tree, key: Buffer): { sealed: string | undefined; inTerminal: boolean } {
  const keys = [key, ...otherKeys(tree.env, tree.config.id, key).map((o) => o.key)];
  const above: string[] = [];
  const sealed = git.findCommit(tree.root, (t, m) => keys.some((k) => verifyCommitSeal(k, t, m)) || (above.push(m), false));
  return { sealed, inTerminal: !!sealed && above.some((m) => readCommitSeal(m) !== undefined) && settingsHidden(tree.env) };
}

/** What strom repair started by an app packaged for Windows says instead (lastSealed inTerminal). */
export const REPAIR_IN_TERMINAL_HINT = "the user runs in their terminal: strom repair, then strom seal adopt   (it sees both keys and undoes only what was done outside strom)";

/** Refuse to write on top of data that was changed outside strom. */
export function assertIntact(tree: Tree): void {
  let snap: Snapshot;
  try {
    snap = snapshot(tree);
  } catch (e) {
    // git cannot read its own history (objects missing — a cloud drive took them): said so, with the person's way
    if (git.damaged(tree.root)) throw gitDamagedError();
    throw e;
  }
  const { findings } = verifyFast(tree, snap);
  const errors = findings.filter((f) => f.level === "error");
  if (errors.length === 0) {
    tree.requireKey();
    // what an interrupted write left in git's index (no change of anybody's): out of it before this write commits
    const said = settleLeftovers(tree, snap);
    if (said !== undefined) throw leftoversError(snap.leftovers, said);
    return;
  }
  // the last commit sealed with another key of this computer: the person unites them (never strom repair)
  if (errors.every((f) => f.code === OTHER_KEY)) throw otherKeyError(tree.config.name);
  // files only in iCloud: downloaded first — what else is wrong is judged then
  if (errors.some((f) => f.code === NOT_DOWNLOADED)) throw notDownloadedError(notDownloaded(tree.root));
  // with another key of this computer: the one way strom check says (oneWay); started by an app packaged for Windows
  // above the terminal's work, strom repair in the terminal — never first the app's own, which refuses (found 2026-10-30)
  const way = errors.some((f) => f.code === OTHER_KEY)
    ? errors.find((f) => f.code !== OTHER_KEY && f.hint?.endsWith("then strom seal adopt"))?.hint
    : tree.key && errors.some((f) => f.code === "foreign-commit") && lastSealed(tree, tree.key).inTerminal
      ? REPAIR_IN_TERMINAL_HINT
      : undefined;
  // the history (git) older than the research: strom repair would remove work — the way that loses nothing instead
  if (!way) {
    const lost = lostOnRepair(tree);
    if (lost) throw historyLostError(lost);
  }
  // a person reads it in the research's language (ui.error.tree.changed-outside), the way said as one of three hints
  const inTerminal = way !== undefined && (way === REPAIR_IN_TERMINAL_HINT || way.startsWith("the user runs in their terminal"));
  throw new StromError(`data was changed outside strom (${counted(errors.length, "problem")}) — refusing to write`, {
    hint: `strom verify   (details)\n${way ?? "strom repair   (restore the last sealed state)"}`,
    details: errors,
    code: "tree.changed-outside",
    params: { n: String(errors.length) },
    ...(way ? { hintCode: inTerminal ? "tree.changed-outside.terminal" : "tree.changed-outside.keys" } : {}),
  });
}

/**
 * Writing refused while the research's git history cannot be read (git.damaged): strom repair has nothing to put back;
 * the person, having looked the records over, accepts the research as it is (strom seal accept), in their terminal.
 */
export function gitDamagedError(): StromError {
  return new StromError("the history (git) of the research is damaged — nothing written", {
    hint: "strom verify   (details)\nonce the user looked the records over, the user runs in their terminal: strom seal accept   (an agent never runs it)",
    code: "tree.git-damaged",
  });
}

/**
 * Writing refused while files of the research are only in iCloud (a write would commit them as deleted): how many, the
 * first, and the way — never strom repair. Its code for a program (tree.not-downloaded), the person's words in their
 * language (ui.error.tree.not-downloaded).
 */
export function notDownloadedError(files: string[]): StromError {
  const first = files[0] ?? "data/";
  const n = String(Math.max(1, files.length));
  return new StromError(`${counted(Math.max(1, files.length), "file")} of the research not downloaded from iCloud yet (the first: ${first}) — nothing written`, {
    hint: "open the research's folder in Finder and download them (or take the folder out of iCloud Drive), then run it again — never strom repair",
    code: "tree.not-downloaded",
    params: { n, first },
    details: files.slice(0, 50),
  });
}

/**
 * Writing refused while the last commit carries the seal of another key of this computer: a consent of the person in
 * their terminal (strom seal adopt unites the keys), said in their language (ui.error.seal.other-key).
 */
export function otherKeyError(name: string): NeedsConsentError {
  return new NeedsConsentError(
    [{ key: "seal", kind: "consent", question: "This tree was sealed with two keys of strom on this computer. Unite them?", set: "strom seal adopt" }],
    undefined,
    undefined,
    { code: "seal.other-key", params: { name, set: "strom seal adopt" } },
  );
}
