// A large write under way (strom sync --apply, the app's tree taken in, a send of the Strom app): what it is, kept beside
// the research from before its first record until its commit. A strom ended by force has no rollback of its own (kill -9,
// the computer switched off): whoever takes the tree next puts back what it wrote, as its own rollback would have — half
// of its people left there would be written once more by the same file again (found: 38 169 people instead of 28 529).

import fs from "node:fs";
import path from "node:path";
import { StromError } from "./errors.ts";
import * as git from "./git.ts";
import { gitAtWork } from "./gitprocs.ts";
import { removeRetrying, renameRetrying, writeFileAtomic } from "./json.ts";
import { appendInto, writeInto } from "./inside.ts";
import { liveHolder, sleepSync } from "./lock.ts";
import { fingerprint, sha256, verifyOp } from "./seal.ts";
import { ofFolder } from "./remembered.ts";
import type { Op } from "./tree.ts";

/**
 * .strom/unfinished.jsonl: a line each, added to as the write goes on — what it is, its logs, what was unsaved before it,
 * the files it keeps beside the records (`file`, with what it wrote there), who took it back (`taker`). A line of
 * another shape is passed over (a later strom's may say more); what is written otherwise than that raises `v`.
 */
interface Head {
  v: 1;
  at: string;
  pid: number;
  /** The file it writes, as it was given. */
  file: string;
  /** The research's last commit before it. */
  head: string;
}
type Line = Head | { log: string } | { was: string; content: string | null } | { file: string; sha: string } | { taker: number } | { whole: true };

interface Unfinished extends Head {
  logs: string[];
  was: Map<string, string | null>;
  files: Map<string, string>;
  takers: number[];
  /** Every record of it written: only its commit was to come. */
  whole: boolean;
  /** Its last line is cut (the computer switched off): what it was to name is not known. */
  cut: boolean;
  /** Its lines as they are, without the cut one. */
  lines: string[];
}

/** A note no one can go by: damaged (`unread`), or of a strom newer than this one. */
interface Unusable {
  why: "unread" | "newer";
  file?: string;
}

/** What became of a write that ended on the way: taken back, or (`back` false) left as it is — later work stands on it. */
export interface TakenBack {
  /** None: its note could not be read. */
  file?: string;
  at?: string;
  back: boolean;
  /** Its note could not be read and nothing of it waits unsaved: the note put by, nothing else done. */
  unread?: true;
  /** The copy it kept in inputs/, changed by somebody since: left as it is. */
  left?: string[];
}

/**
 * Why what a write left cannot be taken back now — nothing is, and its note stays: git does not answer (`git`), git does
 * not give what some records were (`content`: which), the note is damaged (`unread`), or a newer strom's (`newer`).
 */
export interface Held {
  why: "git" | "content" | "unread" | "newer";
  file?: string;
  records?: string[];
}

/** What this process took back, by the research: whichever part of a command took its tree first, the command says it once. */
const tookBack = ofFolder(new Map<string, TakenBack>());

/** One research by whatever way its path is written (a link above it). */
const folder = (root: string): string => {
  try {
    return fs.realpathSync(root);
  } catch {
    return path.resolve(root);
  }
};

/** What was taken back in a research since this was asked last. */
export function takenBackHere(root: string): TakenBack | undefined {
  const was = tookBack.get(folder(root));
  tookBack.delete(folder(root));
  return was;
}

export const unfinishedFile = (root: string): string => path.join(root, ".strom", "unfinished.jsonl");

const at = (root: string, rel: string) => path.join(root, ...rel.split("/"));

export function beginUnfinished(root: string, file: string): void {
  const head: Head = { v: 1, at: new Date().toISOString(), pid: process.pid, file, head: git.head(root) ?? "" };
  fs.mkdirSync(path.join(root, ".strom"), { recursive: true });
  writeInto(unfinishedFile(root), `${JSON.stringify(head)}\n`);
}

/** Added to the note of the write under way (beginUnfinished). */
export function noteUnfinished(root: string, line: Exclude<Line, Head>): void {
  appendInto(unfinishedFile(root), `${JSON.stringify(line)}\n`);
}

const object = (l: string): Record<string, unknown> | undefined => {
  try {
    const v = JSON.parse(l) as unknown;
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : undefined;
  } catch {
    return undefined;
  }
};

/** The note as it stands. Its last line cut is the one its strom (or the computer) ended in; any other that cannot be read is damage. */
function readUnfinished(root: string): Unfinished | Unusable | undefined {
  let text: string;
  try {
    text = fs.readFileSync(unfinishedFile(root), "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw e;
  }
  const lines = text.split("\n");
  const tail = lines.pop()!; // whole, the note ends with a line break
  const first = object(lines[0] ?? "");
  const file = typeof first?.file === "string" ? { file: first.file } : {};
  if (typeof first?.v === "number" && first.v > 1) return { why: "newer", ...file };
  const rest = lines.slice(1).map(object);
  if (!first || first.v !== 1 || typeof first.file !== "string" || rest.includes(undefined)) return { why: "unread", ...file };
  const out: Unfinished = {
    v: 1, at: String(first.at), pid: Number(first.pid), file: first.file, head: String(first.head ?? ""),
    logs: [], was: new Map(), files: new Map(), takers: [], whole: false, cut: tail !== "", lines,
  };
  for (const line of rest as Record<string, unknown>[]) {
    if (typeof line.log === "string") out.logs.push(line.log);
    else if (typeof line.was === "string" && (line.content === null || typeof line.content === "string")) out.was.set(line.was, line.content);
    else if (typeof line.file === "string" && typeof line.sha === "string") out.files.set(line.file, line.sha);
    else if (typeof line.taker === "number") out.takers.push(line.taker);
    else if (line.whole === true) out.whole = true;
  }
  return out;
}

/**
 * The write under way in a research, for strom status and strom doctor: at work, or ended before its commit and not
 * taken back yet — and why it cannot be (`held`), looked at with the research's key, nothing changed.
 */
export function unfinishedState(root: string, keyOf?: () => Buffer | undefined): { state: "writing" | "ended"; file?: string; at?: string; held?: Held } | undefined {
  try {
    const u = readUnfinished(root);
    if (!u) return undefined;
    const holder = liveHolder(path.join(root, ".strom", "tree.lock"));
    const what = { ...(u.file !== undefined ? { file: u.file } : {}), ...("at" in u ? { at: u.at } : {}) };
    if ("pid" in u && holder?.pid === u.pid) return { state: "writing", ...what };
    // (somebody else at work: a note just being begun is read half written)
    if (holder && holder.pid !== process.pid) return "why" in u ? undefined : { state: "ended", ...what };
    const key = keyOf?.();
    const j = key ? judge(root, key) : undefined;
    return { state: "ended", ...what, ...(j?.do === "hold" ? { held: j.held } : {}) };
  } catch {
    return undefined;
  }
}

/** A git its ended strom started goes on by itself: its commit may yet be made, so it is waited for before anything is judged. */
function waitForGit(root: string): void {
  const from = Date.now();
  while (Date.now() - from < 60_000 && gitAtWork(root) !== false) {
    // (at work on something else — the history's packing holds no index)
    if (Date.now() - from > 1500 && !fs.existsSync(git.indexLock(root))) return;
    sleepSync(100);
  }
}

const read = (file: string): string | null => {
  try {
    return fs.readFileSync(file, "utf8");
  } catch (e) {
    if (["ENOENT", "ENOTDIR"].includes((e as NodeJS.ErrnoException).code ?? "")) return null;
    throw e;
  }
};

const opsIn = (text: string): Op[] =>
  text.split("\n").flatMap((l) => {
    try {
      return l.trim() ? [JSON.parse(l) as Op] : [];
    } catch {
      return []; // the line its strom ended in: its file was not written yet
    }
  });

const COUNTERS = "data/_counters.json";
const LOG = /^data\/ops\/(?:[^/\\]+\/)*[^/\\]+\.jsonl$/u;

/** A large write refused while what one before it left cannot be taken back: why, and the way on (the same words as strom status: cli/takenback.ts). */
export function heldError(held: Held): StromError {
  const hint = {
    git: "strom doctor   (git of the research cannot be read now: once it can, the next command takes the write back; if it never can, strom repair keeps the records as they are)",
    content: `git does not give what these were before: ${(held.records ?? []).slice(0, 10).join(", ")}\nthe research's .git folder back from a backup (the next command then takes the write back), or the records kept as they are: strom repair`,
    unread: "strom repair   (its note is damaged, what of it is in the research cannot be told: the records stay as they are — look them over with strom check)",
    newer: "strom update   (a newer strom wrote its note and takes it back), or the records kept as they are: strom repair",
  }[held.why];
  return new StromError("a large write before this one ended on the way and could not be taken back: nothing written", { hint, code: "sync.unfinished", hintCode: `sync.unfinished.${held.why}`, params: { why: held.why, ...heldParams(held) } });
}

/** What its sentences name: how many records, and the first of them. */
export const heldParams = (held: Held): Record<string, string> => ({
  n: String(held.records?.length ?? 0),
  records: `${(held.records ?? []).slice(0, 10).join(", ")}${(held.records?.length ?? 0) > 10 ? ", …" : ""}`,
});

/** A path a commit has, by either way its letters may be composed. */
const among = (listed: ReadonlyMap<string, string>, rel: string): boolean => listed.has(rel) || listed.has(rel.normalize("NFC")) || listed.has(rel.normalize("NFD"));

/** What is to become of a write that ended on the way. */
type Judged =
  /** Nothing of it is left, or all of it is saved: the note goes. */
  | { do: "over"; files: string[]; pids: number[] }
  /** It stays as it is, said once; `aside`: a note nobody can go by, put by. */
  | { do: "leave"; files: string[]; pids: number[]; file?: string; at?: string; aside?: true }
  | { do: "hold"; held: Held }
  | { do: "back"; u: Unfinished; files: string[]; pids: number[]; logs: string[]; plan: Map<string, string | null>; left: string[] };

/**
 * What is to become of it, by what can be known for sure; nothing is changed. .strom is no sealed place: of the note
 * only the names of its logs are gone by, what is put back is what the operations in them signed — a log not in the
 * history yet, a file holding exactly the content it signed — and what it is put back to is the last commit's, or what
 * another sealed operation signed. A file anybody changed since stays as they left it; work of theirs that names a
 * record of the write keeps the whole write (never a record taken from under somebody's work). A file goes only where
 * git lists both commits whole — the last one, and the one before the write — and it is in neither; what git does not
 * give, or gives damaged, is never taken for "not there": nothing at all is put back then.
 */
function judge(root: string, key: Buffer): Judged {
  const u = readUnfinished(root);
  if (!u) return { do: "over", files: [], pids: [] };
  const hold = (why: Held["why"], records?: string[]): Judged => ({ do: "hold", held: { why, ...(u.file !== undefined ? { file: u.file } : {}), ...(records ? { records } : {}) } });
  const git1 = <T>(ask: () => T): T | undefined => {
    try {
      return ask();
    } catch {
      return undefined; // git is not there, does not answer, was stopped
    }
  };
  const dirty = git1(() => (git.hasOwnRepo(root) ? git.changes(root, ["data/", "strom.json", "history/", "quality/"]).map((c) => c.path) : undefined));
  const isLog = (rel: string) => LOG.test(rel) && !rel.includes("/../") && !!fs.lstatSync(at(root, rel), { throwIfNoEntry: false })?.isFile();
  if ("why" in u) {
    if (!dirty) return hold("git");
    // nothing logged waits unsaved: whatever it was, it is saved, or nothing of it is left
    return dirty.some(isLog) ? hold(u.why) : { do: "leave", files: [], pids: [], ...(u.file !== undefined ? { file: u.file } : {}), aside: true };
  }
  const logs = [...new Set(u.logs)].filter(isLog);
  const sealed = (op: Op) => op.k === fingerprint(key) && verifyOp(op as unknown as Record<string, unknown>, key);
  const mine = logs.flatMap((l) => opsIn(read(at(root, l)) ?? ""));
  const wrote = new Map<string, Set<string>>();
  for (const op of mine.filter(sealed)) for (const f of op.files ?? []) (wrote.get(f.path) ?? wrote.set(f.path, new Set()).get(f.path)!).add(f.sha);
  const files = [...wrote.keys(), ...u.files.keys()];
  const pids = [u.pid, ...u.takers];
  const leave = (): Judged => ({ do: "leave", files, pids, file: u.file, at: u.at });
  // both commits by git's own word: the one before the write, and the last (another repository above knows neither)
  const folders = [...new Set(["data", "inputs", "strom.json", ...files.map((f) => f.split("/")[0]!)])];
  const then = git1(() => git.listedAt(root, u.head, folders));
  const last = git1(() => git.headCommit(root));
  const now = last === u.head ? then : last && git1(() => git.listedAt(root, last, folders));
  if (!dirty || !then || !now) return hold("git");
  // a log written since it began that the note does not name, its end cut or nothing named at all: its own, or somebody's
  const stray = dirty.filter((p) => !logs.includes(p) && isLog(p) && opsIn(read(at(root, p)) ?? "").some((op) => op.at >= u.at));
  if (stray.length && (u.cut || !logs.length)) return hold("unread");
  // nothing logged, nothing written — or all of it back already, but for this note
  if (!logs.length) return { do: "over", files, pids };
  // saved: whole, its strom ended just after — or what an older strom found left and saved as it was
  if (logs.some((l) => now.has(l))) return u.whole ? { do: "over", files, pids } : leave();
  if (!mine.every(sealed)) return leave();
  // the last word of anybody else's on each file, not saved yet: before the write, and since
  const before = new Map<string, string>();
  const since = new Map<string, string>();
  for (const op of dirty.filter((p) => LOG.test(p) && !logs.includes(p)).flatMap((p) => opsIn(read(at(root, p)) ?? "")).filter(sealed).sort((a, b) => (a.at < b.at ? -1 : 1)))
    for (const f of op.files ?? []) (op.at < u.at ? before : since).set(f.path, f.sha);
  const plan = new Map<string, string | null>();
  const ask = new Map<string, string>();
  for (const [rel, shas] of wrote) {
    const there = read(at(root, rel));
    const sha = there === null ? undefined : sha256(there);
    // not written yet, back already, or somebody's since
    if (sha === undefined || !shas.has(sha) || since.get(rel) === sha) continue;
    const was = u.was.get(rel) ?? undefined;
    if (before.get(rel) !== (was === undefined ? undefined : sha256(was))) return leave();
    const saved = now.get(rel);
    if (was !== undefined) plan.set(rel, was);
    // saved with somebody's commit, its log not: part of the history now
    else if (saved !== undefined && git.objectName(Buffer.from(there!), saved) === saved) return leave();
    else if (saved !== undefined) ask.set(rel, saved);
    // there before the write, no longer in the history: somebody's since
    else if (among(now, rel) || among(then, rel)) return leave();
    else plan.set(rel, null);
  }
  const made = new Set([...plan].filter(([, to]) => to === null).map(([rel]) => path.posix.basename(rel, ".json")));
  if (made.size) {
    const planned = (p: string) => plan.has(p) || ask.has(p);
    const others = new Set(dirty);
    if (now !== then) for (const p of new Set([...then.keys(), ...now.keys()])) if ((p.startsWith("data/") || p === "strom.json") && then.get(p) !== now.get(p)) others.add(p);
    for (const p of others) {
      if (!p.endsWith(".json") || p === COUNTERS || planned(p)) continue;
      for (const m of (read(at(root, p)) ?? "").matchAll(/"([A-Z]+\d+)"/gu)) if (made.has(m[1]!) && path.posix.basename(p, ".json") !== m[1]) return leave();
    }
  }
  const counters = now.get(COUNTERS);
  const texts = git1(() => git.textsOf(root, [...ask.values(), ...(counters ? [counters] : [])]));
  if (!texts) return hold("git");
  const silent = [...ask].filter(([, o]) => !texts.has(o)).map(([rel]) => (rel.startsWith("data/") ? path.posix.basename(rel, ".json") : rel));
  if (silent.length) return hold("content", silent.sort());
  for (const [rel, o] of ask) plan.set(rel, texts.get(o)!);
  // the files new inputs of it kept in inputs/, under those inputs' own numbers, as it wrote them: first, while their records say which
  const left: string[] = [];
  const copies = new Map<string, string | null>();
  for (const [rel, to] of plan) {
    if (to !== null || !rel.startsWith("data/inputs/")) continue;
    const kept = (object(read(at(root, rel)) ?? "") as { file?: unknown } | undefined)?.file;
    if (typeof kept !== "string" || path.posix.dirname(kept) !== "inputs" || !path.posix.basename(kept).startsWith(`${path.posix.basename(rel, ".json")}-`)) continue;
    if (among(now, kept) || among(then, kept) || !fs.lstatSync(at(root, kept), { throwIfNoEntry: false })?.isFile()) continue;
    if (u.files.get(kept) === sha256(fs.readFileSync(at(root, kept)))) copies.set(kept, null);
    else left.push(kept);
  }
  // its numbers were given to nobody: nobody wrote since, and nothing under one of them stays
  if (counters !== undefined && texts.has(counters) && last === u.head && !before.size && !since.size && !left.length) plan.set(COUNTERS, texts.get(counters)!);
  return { do: "back", u, files, pids, logs, plan: new Map([...copies, ...plan]), left };
}

/** The half written copies the ended strom (or one that ended taking it back) left beside the files of the write: only theirs, by their names. */
function takeHalfWritten(root: string, files: readonly string[], pids: readonly number[]): void {
  const names = new Map<string, Set<string>>();
  for (const rel of new Set([...files, COUNTERS, "strom.json"])) {
    const dir = path.posix.dirname(rel);
    (names.get(dir) ?? names.set(dir, new Set()).get(dir)!).add(path.posix.basename(rel));
  }
  for (const [dir, bases] of names) {
    let there: string[] = [];
    try {
      there = fs.readdirSync(at(root, dir));
    } catch {
      // not there: nothing in it
    }
    for (const n of there) {
      // (core/json.ts putInPlace; tree.ts rollback)
      const m = /^\.(.+)\.(\d+)\.[0-9a-f]{8}\.tmp$/su.exec(n) ?? /^(.+)\.(\d+)\.undo\.tmp$/su.exec(n);
      if (m && bases.has(m[1]!) && pids.includes(Number(m[2]))) removeRetrying(path.join(at(root, dir), n));
    }
  }
}

/**
 * Put back what a write that ended on the way left, as judge says (the caller holds the tree's lock and has the key).
 * What cannot be put back now comes back as Held: nothing touched, the note kept — the next strom tries it again.
 */
export function takeBack(root: string, key: Buffer): TakenBack | Held | undefined {
  waitForGit(root);
  git.resetCache(root);
  const j = judge(root, key);
  if (j.do === "hold") return j.held;
  const said = (was: TakenBack): TakenBack => {
    tookBack.set(folder(root), was);
    return was;
  };
  if (j.do !== "back") {
    takeHalfWritten(root, j.files, j.pids);
    if (j.do === "leave" && j.aside) {
      renameRetrying(unfinishedFile(root), path.join(root, ".strom", `unfinished-${new Date().toISOString().replace(/[:.]/gu, "-")}.jsonl`));
      return said({ ...(j.file !== undefined ? { file: j.file } : {}), back: false, unread: true });
    }
    removeRetrying(unfinishedFile(root));
    return j.do === "leave" ? said({ file: j.file!, at: j.at!, back: false }) : undefined;
  }
  // who takes it back, before anything: ended here too, the next one knows its half written files as well
  writeFileAtomic(unfinishedFile(root), [...j.u.lines, JSON.stringify({ taker: process.pid } satisfies Line), ""].join("\n"));
  for (const [rel, to] of j.plan) {
    if (to === null) removeRetrying(at(root, rel));
    else writeFileAtomic(at(root, rel), to);
  }
  takeHalfWritten(root, j.files, j.pids);
  if (git.hasStaged(root)) git.unstage(root, [...j.logs, ...j.plan.keys()]);
  // the logs last: a strom ended here too leaves the next one what to go by
  for (const l of j.logs) removeRetrying(at(root, l));
  removeRetrying(unfinishedFile(root));
  return said({ file: j.u.file, at: j.u.at, back: true, ...(j.left.length ? { left: j.left } : {}) });
}
