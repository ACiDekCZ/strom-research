// A tree = one folder = one git repository holding the evidence of one
// family (it matches one tree in the Strom app). Researches live inside it.
//
// Layout:
//   strom.json            tree config (name, research language, schema)
//   data/<dir>/<ID>.json  one record per file (canonical JSON)
//   data/_counters.json   ID counters (never reused)
//   data/ops/*.jsonl      append-only operation log
//   output/               generated files (tree.ged, ...)
//   notes/ inputs/        free prose, material from the family
//   .strom/               local state: locks, cache (git-ignored)

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { refusedWrite } from "./transcriptguard.ts";
import { refusedHanded } from "./handover.ts";
import { takesAway, type AddOnly } from "./addonly.ts";
import { folderStamp, readJson, readJsonIfExists, writeJson, appendJsonLine, writeFileAtomic, renameRetrying, readFileRetrying, removeRetrying, type HeldError } from "./json.ts";
import { acquireLock, sleepSync } from "./lock.ts";
import { idOrder } from "./idorder.ts";

/** How long a writer waits for the tree while another one works (a long intake, a batch). */
const LOCK_WAIT_MS = 120_000;
import { RECORD_TYPES, ALL_PREFIXES, SCHEMA_VERSION, type AnyRecord, type AppClient, type Family, type RecordType, type TreeConfig } from "./model.ts";
import { factMarksAfter, settledRecord, validateRecord } from "./validate.ts";
import { imageRecordsOf } from "./mediaindex.ts";
import { NeedsConsentError, StromError, UsageError } from "./errors.ts";
import * as git from "./git.ts";
import { closedDays, opsLogs } from "./opslog.ts";
import { commitSeal, createKey, fingerprint, loadKey, settleKey, sha256, signOp, verifyCommitSeal, verifyOp, type SealedFile } from "./seal.ts";
import { stringifyCanonical } from "./json.ts";
import type { Env } from "./paths.ts";
import { lastBackup } from "./backup.ts";
import { diskVersion } from "./self.ts";
import { compareVersions } from "./semver.ts";
import { ofFolder } from "./remembered.ts";
import { isResearch, keepOwnFolders, writeInto } from "./inside.ts";
import { addAll } from "./longlists.ts";
import { beginUnfinished, heldError, noteUnfinished, takeBack, unfinishedFile, type Held } from "./unfinished.ts";

export const TREE_FILE = "strom.json";
/** The code of a write refused because the research is sealed on another computer (CLI, the bridge: 409). */
export const SEAL_FOREIGN = "seal.foreign";

// between releases the candidate being made (a bridge run from the sources says what it is: the Strom app goes by it);
// at a release the release's own (package.json)
export const VERSION = "1.49.0-beta.11";

/** .strom/cut-write.json: the files of a write under way, each with its content and the hash of what it was before (none: not there). */
interface CutWrite {
  files: { rel: string; content: string; was?: string }[];
}

/** What a new research is settled with from the start: nothing an older strom counted otherwise to set right in it. */
export const NEW_TREE_SETTLED: readonly string[] = ["readers-1", "proven-originals-1", "origins-1", "verify-originals-1", "origins-tree-1", "name-status-1", "app-edits-1"];

export interface Op {
  at: string;
  op: string;
  targets: string[];
  summary: string;
  by: string;
  /**
   * The device of the Strom app whose send it wrote (spec 094): its ID and name, beside `by` (the user's). Optional — an
   * older strom reads it as any field it signs over.
   */
  via?: AppClient;
  /**
   * Where the person wrote it (only the person's own write, `by` "user"): the Strom app (its bridge writing for it) or
   * their terminal. None: not known (a script, strom's own upkeep, an older strom). Optional — an older strom reads it as
   * any field it signs over.
   */
  from?: "app" | "terminal";
  reason?: string;
  /**
   * The items of the records' lists this operation wrote another value over by the person's yes (core/guard.ts keptItem):
   * a name, a partner, a note known by its words — no loss, and nothing else of the record is excused by it. Optional — an
   * older strom reads it as any field it signs over.
   */
  replaced?: string[];
  /** Files written by this operation with their SHA-256 (tamper evidence). */
  files: SealedFile[];
  /** Signature of the previous operation in the same log (hash chain). */
  prev: string;
  /** Fingerprint of the key that signed this operation. */
  k: string;
  /** HMAC signature with the tree's seal key. */
  sig: string;
  /** seal.unite: the fingerprints of the other keys of this computer whose operations until then were checked and taken. */
  keys?: string[];
  /**
   * seal.adopt: the print of every operation of other computers as the person took them over (core/integrity.ts
   * takenPrint). None: taken over by a strom before 1.49. Optional — an older strom reads it as any field it signs over.
   */
  taken?: string;
}

const GITIGNORE = `# Strom Research — local state and large files are not versioned
.strom/
/media/
/output/*-strom.ged
/output/*-images.ged
node_modules/
*.tmp
.DS_Store
`;

export function isTreeDir(dir: string): boolean {
  return fs.existsSync(path.join(dir, TREE_FILE));
}

/** A tree Strom knows on this computer. */
export interface KnownTree {
  name: string;
  root: string;
  lang: string;
  /** Its random id (strom.json). */
  id: string;
  /** Its mode: an archive, else none. */
  mode?: "archive";
}

/** All trees Strom knows about: folders in the trees dir plus remembered ones. */
export function knownTreesIn(treesDir: string | undefined, extra: readonly string[] = [], unread?: (root: string, error: unknown) => void): KnownTree[] {
  const roots = new Set<string>();
  if (treesDir && fs.existsSync(treesDir))
    for (const name of fs.readdirSync(treesDir)) {
      const root = path.join(treesDir, name);
      if (isTreeDir(root)) roots.add(root);
    }
  for (const e of extra) if (isTreeDir(e)) roots.add(e);
  const out: KnownTree[] = [];
  for (const root of [...roots].sort()) {
    let cfg: TreeConfig | undefined;
    try {
      cfg = readJsonIfExists<TreeConfig>(path.join(root, TREE_FILE));
    } catch (e) {
      if (!unread) throw e;
      unread(root, e);
    }
    if (cfg) out.push({ name: cfg.name, root, lang: cfg.lang, id: cfg.id, ...(cfg.mode === "archive" ? { mode: "archive" as const } : {}) });
  }
  return out;
}

/** Walk up from `start` to the first folder containing strom.json. */
export function findTreeUpwards(start: string): string | undefined {
  let dir = path.resolve(start);
  for (;;) {
    if (isTreeDir(dir)) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return undefined;
    dir = parent;
  }
}

export function now(): string {
  return new Date().toISOString();
}

export function formatId(prefix: string, n: number): string {
  return prefix + String(n).padStart(4, "0");
}

export function prefixOf(id: string): string | undefined {
  return /^([A-Z])\d+$/.exec(id)?.[1];
}

export function typeOfId(id: string): RecordType | undefined {
  const p = prefixOf(id);
  return p ? typeOfPrefix(p) : undefined;
}

/** The type of each prefix (asked for every ID a list goes through: a long research asks it millions of times). */
const TYPE_OF_PREFIX = new Map(Object.entries(RECORD_TYPES).map(([type, def]) => [def.prefix as string, type as RecordType]));

export function typeOfPrefix(prefix: string): RecordType | undefined {
  return TYPE_OF_PREFIX.get(prefix);
}

/**
 * A research a newer strom wrote (its data schema above this one's — a beta, then back on the releases): never opened,
 * nothing of it written. Why, for the person (ui.error.tree.newer…) and the agent: which strom wrote it, that this one
 * keeps it untouched, the way on (a beta's: back to the beta, or wait for its release; else strom update), the backup
 * made before the switch.
 */
export function newerTreeError(config: Pick<TreeConfig, "schema" | "createdWith" | "migratedWith">, env: Env): StromError {
  const by = config.migratedWith ?? config.createdWith ?? "?";
  // strom was updated while this process ran, and the new one brought the research to its format (an agent's call in
  // a session of a run): nothing to go back to, no backup of another switch — the next start runs on the new version
  const updated = updatedTo(by, env);
  if (updated)
    return new StromError(`strom was updated to ${updated} while this strom ${VERSION} ran, and the research is already in its format (data schema ${config.schema}): this strom stops here; the next start runs on the new version`, {
      hint: `run the same strom command again: it runs on strom ${updated}`,
      code: "tree.updated",
      params: { by, version: updated, was: VERSION, schema: String(config.schema) },
      details: { locked: true, by, schema: config.schema, updated, way: "start strom again" },
    });
  const beta = /^v?\d+\.\d+\.\d+-/.test(by);
  const release = by.replace(/^v/, "").replace(/-.*$/s, "");
  const backup = lastBackup(env)?.path;
  const way = beta ? `go back to the beta: strom update --channel beta — or wait for the release of ${release}` : "strom update";
  return new StromError(`this family tree was written by strom ${by} (data schema ${config.schema}), newer than this strom ${VERSION}: this strom keeps it untouched`, {
    hint: `${way}${backup ? `\nthe backup made before the switch: ${backup}` : ""}`,
    code: `tree.newer${beta ? ".beta" : ""}${backup ? ".backup" : ""}`,
    params: { by, version: VERSION, schema: String(config.schema), release, ...(backup ? { backup } : {}) },
    details: { locked: true, by, schema: config.schema, way: beta ? "strom update --channel beta" : "strom update", ...(backup ? { backup } : {}) },
  });
}

/**
 * The version of strom on disk when it is newer than this running one and not older than the strom that wrote the
 * research `by`: strom was updated while this process ran, and the new one can open it. Else none (run from the
 * sources: never — core/self.ts diskVersion).
 */
export function updatedTo(by: string, env: Env): string | undefined {
  const disk = diskVersion(env)?.version;
  if (!disk || compareVersions(disk, VERSION) <= 0) return undefined;
  return by === "?" || compareVersions(disk, by) >= 0 ? disk : undefined;
}

/**
 * Whether the research's seal key is on this computer (writing works here), read without opening the research: false
 * for a folder copied from another computer, or strom's settings lost with their keys (strom seal adopt).
 */
export function sealedHere(root: string, env: Env): boolean {
  const id = readJsonIfExists<TreeConfig>(path.join(root, TREE_FILE))?.id;
  return !!id && loadKey(env, id) !== undefined;
}

/** The refusal of a research a newer strom wrote, without opening it (the menu's list, the bridge); none: it opens. */
export function newerTree(root: string, env: Env): StromError | undefined {
  const config = readJsonIfExists<TreeConfig>(path.join(root, TREE_FILE));
  return config && config.schema > SCHEMA_VERSION ? newerTreeError(config, env) : undefined;
}

/** Where a step of a command began (Tree.savepoint): what the tree had then. */
export interface Savepoint {
  written: number;
  counters: Record<string, number> | undefined;
  opsNow: Map<string, string>;
  cache?: Map<RecordType, Map<string, AnyRecord>>;
  single?: Map<string, AnyRecord | null>;
}

/** The last operation's time of this process (Tree.stamp). */
let lastStamp = 0;

/** The facts by number (Tree.facts): `of` each fact's records (one named twice holds it twice), `ids` each record's facts. */
interface FactIndex {
  of: Map<string, string[]>;
  ids: Map<string, string[]>;
  max: number;
}

/** The numbers of a record's facts (a person's or a family's; none of any other). */
export const factIds = (r: AnyRecord | undefined): string[] => (r?.type === "person" || r?.type === "family" ? ((r as { events?: { id: string }[] }).events ?? []).map((e) => e.id) : []);

const FACT_NUMBER = /^E(\d+)$/u;

/** Which content a record was read of: git's name of it (its blob), as long as the record is the one read. */
const readOf = new WeakMap<AnyRecord, string>();

/** The blob a record in memory was read of; none for one written, made or changed by this process. */
export function blobOf(rec: AnyRecord): string | undefined {
  return readOf.get(rec);
}

/** A record's file read, with the content it was read of (blobOf). */
function readRecord(file: string, folder?: string): AnyRecord {
  let blob = "";
  const rec = settledRecord(readJson<AnyRecord>(file, (bytes) => (blob = git.blobName(bytes)), folder));
  readOf.set(rec, blob);
  return rec;
}

export class Tree {
  readonly root: string;
  readonly config: TreeConfig;
  /** Who writes: a session ID, "agent" (an agent outside a session) or "user". */
  actor = "user";
  /** The device of the Strom app whose send this strom writes (spec 094): named on each operation (`via`). */
  via?: AppClient;
  /** Where the person writes (the app's bridge, their terminal): named on each operation of theirs (`from`). */
  from?: "app" | "terminal";
  /**
   * Whether this strom writes as the person (core/transcriptguard.ts writesAsPerson): only then may a transcript the
   * person read or confirmed change, or their decision on a proposed one be made. Set by the CLI's context for the
   * command it runs; anything else that opens a tree (a library, a fix of strom's, a migration) is not the person.
   */
  personWrites = false;
  /**
   * The session works the person's instruction (spec 173): every write only adds to what the research had before it
   * (core/addonly.ts). Set by the command's context; none: no such limit.
   */
  addOnly: AddOnly | undefined = undefined;
  dryRun = false;
  private cache = new Map<RecordType, Map<string, AnyRecord>>();
  /** Records read one by one before their whole type was loaded. */
  private single = new Map<string, AnyRecord | null>();
  /** Last signature per operation log, so appending does not re-read the log. */
  private lastSigs = new Map<string, string>();
  /** Operation logs this process appended to (to commit them). */
  private touchedOps = new Set<string>();
  /** The log each actor writes until the next commit: a file of its own, closed by the commit. */
  private opsNow = new Map<string, string>();
  /** Original content of every file this command changed (null = did not exist): the undo log. */
  private undo = new Map<string, Buffer | null>();
  /** Ops written during this process (for the automatic commit message). */
  readonly written: Op[] = [];
  /** What a command did otherwise than asked and says under its output (a long note kept as several: K3). */
  readonly notices: string[] = [];
  /** Of `written`, how many were told to onCommit already. */
  private told = 0;
  /** Of `written`, how many a commit of this process holds already (a long command commits in parts: strom fetch). */
  private committedTo = 0;
  /** Told of each commit with the operations it saved (the CLI tells the user's hooks: core/hooks.ts). */
  static onCommit: ((tree: Tree, ops: Op[], commit: string) => void) | undefined;
  /**
   * Told of each record written of the types it names, with what it was before (core/taskreview.ts: a change that
   * makes open tasks worth a second look; core/secondowed.ts: facts written from an image). Never told of a dry run's writes.
   */
  static readonly onPut: { types: ReadonlySet<string>; seen: (tree: Tree, prev: AnyRecord | undefined, next: AnyRecord) => void }[] = [];

  readonly env: Env;
  /** Bumped on every write; lets derived indexes know they are stale. */
  version = 0;
  /**
   * The families added one after another with nothing else changed between them: the first raised the version from
   * `from`, each next by one. What is built of every family (core/people.ts relatives) takes them in, never built anew
   * for each — a large tree sent brings nine thousand.
   */
  addedFamilies: { from: number; list: Family[] } | undefined = undefined;
  /**
   * Bumped whenever this process forgets what it read (the lock taken, a rollback, a savepoint put back): what is derived
   * from the files (core/shaindex.ts) is checked against them again.
   */
  epoch = 0;
  private keyCache: Buffer | null | undefined;

  private constructor(root: string, config: TreeConfig, env: Env) {
    this.root = root;
    this.config = config;
    this.env = env;
    isResearch(root);
  }

  static open(root: string, env: Env): Tree {
    const file = path.join(root, TREE_FILE);
    if (!fs.existsSync(file)) throw new StromError(`not a Strom tree: ${root}`, { hint: "strom trees" });
    const config = readJson<TreeConfig>(file);
    if (!config.id) throw new StromError(`tree config has no id: ${file}`);
    git.resetCache(root); // other processes (an agent) may have committed since
    if (config.schema > SCHEMA_VERSION) throw newerTreeError(config, env);
    return new Tree(root, config, env);
  }

  /** Create a new tree folder with a git repository and a first commit. */
  static create(root: string, name: string, lang: string, env: Env, o: { id?: string } = {}): Tree {
    if (fs.existsSync(root) && fs.readdirSync(root).length > 0)
      throw new UsageError(`folder is not empty: ${root}`, { hint: "choose a new folder name" });
    if (!git.gitVersion()) throw git.gitMissingError();
    fs.mkdirSync(root, { recursive: true });
    // a new research has nothing an older strom counted otherwise: the readers and proven facts are right from the start
    // (core/readers.ts READERS_SETTLED, core/provenfix.ts PROVEN_SETTLED — literal here, the same words a test checks)
    const config: TreeConfig = { schema: SCHEMA_VERSION, id: o.id ?? crypto.randomUUID(), name, lang, created: now(), createdWith: VERSION, settled: [...NEW_TREE_SETTLED] };
    writeJson(path.join(root, TREE_FILE), config);
    for (const d of ["data", "output", "notes", "inputs"]) fs.mkdirSync(path.join(root, d), { recursive: true });
    writeJson(path.join(root, "data", "_counters.json"), {});
    writeFileAtomic(path.join(root, ".gitignore"), GITIGNORE);
    for (const d of ["output", "notes", "inputs"]) writeFileAtomic(path.join(root, d, ".gitkeep"), "");
    git.initRepo(root);
    const tree = new Tree(root, config, env);
    createKey(env, config.id);
    tree.commit(`Create tree "${name}"`);
    // no older strom ever gave the app a file of it (core/eventwords.ts)
    writeJson(path.join(root, ".strom", "event-words.json"), { bridge: null });
    return tree;
  }

  get dataDir(): string {
    return path.join(this.root, "data");
  }

  private lockFile(): string {
    return path.join(this.root, ".strom", "tree.lock");
  }

  private lockDepth = 0;
  /** The files this command changed so far (relative, with /): what it wrote, what it put back. */
  touchedFiles(): string[] {
    return [...this.undo.keys()].map((f) => this.relative(f));
  }

  /** The tree's lock file (.strom/tree.lock). */
  get treeLockFile(): string {
    return this.lockFile();
  }

  /** Whether this process holds the tree's lock now. */
  get holdsLock(): boolean {
    return this.lockDepth > 0;
  }
  private counters: Record<string, number> | undefined;
  /** What this process last wrote into the counters: another content there is another process's (countersSettled). */
  private countersWrote: Buffer | undefined;
  /**
   * Which person or family holds each fact, the facts of each, and the highest number of one: found once — with the
   * first fact numbered or written after the records were read afresh (the lock) — and kept up with each write.
   */
  private facts: FactIndex | undefined;

  /**
   * Run under the tree lock (re-entrant). ID counters are flushed on the way out.
   * Several strom processes write to one tree side by side (agents in their
   * conversations, a run on its own): whoever takes the lock reads the records
   * afresh, so nobody writes over what another one wrote meanwhile. `yields`: held by work that writes nothing of the
   * research and gives way to a writer waiting for it (the history's packing: core/history.ts, lock.ts wantedFile).
   */
  withTreeLock<T>(fn: () => T, opts: { yields?: boolean } = {}): T {
    if (this.lockDepth > 0) {
      this.lockDepth++;
      try {
        return fn();
      } finally {
        this.lockDepth--;
        if (this.lockDepth === 1 && this.kept && !this.begun) this.letGo();
      }
    }
    keepOwnFolders(this.root);
    const release = acquireLock(this.lockFile(), { owner: `strom ${this.actor}`, waitMs: this.lockWait(), staleMs: 60_000, ...(opts.yields ? { yields: true } : {}) });
    this.lockDepth = 1;
    try {
      this.finishCut();
      this.takeBackCut();
      this.fresh();
      return fn();
    } finally {
      this.kept = release;
      if (!this.begun) this.letGo();
    }
  }

  /** The tree's lock a write begun here holds on to after the part it locked for (begin), until it is saved or taken back. */
  private kept: (() => void) | undefined;
  /** The write begun here (begin): what was not saved before it. */
  private begun: { dirty: ReadonlySet<string> } | undefined;

  /**
   * A large write begins (strom sync --apply: thousands of records before one commit): noted in .strom before its first
   * record, until it is saved (settle) or taken back (rollback) — the tree is this strom's all the while. Ended by force
   * on the way, whoever takes the tree next puts back what it wrote (core/unfinished.ts). `file`: what it writes, as said
   * to the person. Inside withTreeLock.
   */
  begin(file: string, dirty: readonly git.Change[]): void {
    if (this.dryRun || this.begun) return;
    if (this.lockDepth === 0) throw new StromError("internal: begin() outside withTreeLock()");
    // one that ended before it waits still, with no way to put it back now: written over, its note would be lost and its people twice here
    if (this.cutHeld && fs.existsSync(unfinishedFile(this.root))) throw heldError(this.cutHeld.why);
    beginUnfinished(this.root, file);
    this.begun = { dirty: new Set(dirty.map((c) => c.path)) };
    // its operations in logs of its own: what was written before it stays when it is taken back
    this.opsNow.clear();
  }

  /** A file the write begun keeps beside the records (the document in inputs/), named before it is written: what it is to hold. */
  keeps(file: string, text: string): void {
    if (this.begun) noteUnfinished(this.root, { file: this.relative(file), sha: sha256(text) });
  }

  /** Every record of the write begun is written: only its commit is to come. */
  writtenWhole(): void {
    if (this.begun) noteUnfinished(this.root, { whole: true });
  }

  /** The write begun here is over, however it ended: its note gone, the lock it held let go. */
  letGo(): void {
    if (this.begun) removeRetrying(unfinishedFile(this.root));
    this.begun = undefined;
    const release = this.kept;
    if (!release || this.lockDepth > 1) return;
    this.kept = undefined;
    this.lockDepth = 0;
    try {
      this.flushCounters();
    } finally {
      release();
    }
  }

  /** A write ended on the way this command could not take back (its note's time then), and why. */
  private cutHeld: { at: number; why: Held } | undefined;

  /** What a write ended on the way left is put back before anything is read or written (begin) — the same way a cut one is brought to its end. */
  private takeBackCut(): void {
    if (this.dryRun) return;
    const note = fs.statSync(unfinishedFile(this.root), { throwIfNoEntry: false });
    if (!note) return void (this.cutHeld = undefined);
    // (a command that locks by parts: what it could not take back at its first lock is not looked at again at each)
    if (this.cutHeld?.at === note.mtimeMs) return;
    const key = this.key;
    if (!key) return; // another computer's seal: the person adopts it first
    const was = takeBack(this.root, key);
    this.cutHeld = was && "why" in was ? { at: note.mtimeMs, why: was } : undefined;
    if (!was || !("back" in was) || !was.back) return;
    for (const k of Object.keys(this.config)) delete (this.config as unknown as Record<string, unknown>)[k];
    Object.assign(this.config, readJson<TreeConfig>(path.join(this.root, TREE_FILE)));
  }

  /**
   * Hold the tree lock over a whole command — what it reads, what it writes and
   * its commit — so another process never slips in between (the usual way for
   * a writing command; long ones lock only while they write).
   */
  /** How long a writer waits for the tree (STROM_LOCK_WAIT_MS: a test, or a bridge that tries again later itself). */
  private lockWait(): number {
    const n = Number(this.env.STROM_LOCK_WAIT_MS);
    return Number.isFinite(n) && n >= 0 && this.env.STROM_LOCK_WAIT_MS !== undefined ? n : LOCK_WAIT_MS;
  }

  async holdTreeLock<T>(fn: () => Promise<T>): Promise<T> {
    if (this.lockDepth > 0) return fn();
    keepOwnFolders(this.root);
    const take = () => acquireLock(this.lockFile(), { owner: `strom ${this.actor}`, waitMs: this.lockWait(), staleMs: 60_000 });
    const enter = () => {
      this.lockDepth = 1;
      this.finishCut();
      this.takeBackCut();
      this.fresh();
    };
    let release = take();
    try {
      enter();
      this.stepAside = (ms) => {
        this.lockDepth = 0;
        this.flushCounters();
        release();
        release = () => {};
        sleepSync(ms);
        release = take();
        enter();
      };
      return await fn();
    } finally {
      this.stepAside = undefined;
      this.lockDepth = 0;
      this.flushCounters();
      release();
    }
  }

  /** Lets the lock a whole command holds go for a moment (holdTreeLock). */
  private stepAside: ((ms: number) => void) | undefined;

  /**
   * Let another strom at the tree for a moment, the lock of a whole command given up meanwhile and taken again, what is
   * read after it read afresh: a command that locks only while it writes has its commit to make yet, and nobody can
   * while this one holds the tree. Only for a command that wrote nothing so far. Whether it could (never under a lock
   * held for one step of the work).
   */
  giveWay(ms: number): boolean {
    if (this.lockDepth > 1 || (this.lockDepth === 1 && !this.stepAside) || this.uncommitted().length) return false;
    if (this.lockDepth === 0) sleepSync(ms);
    else this.stepAside!(ms);
    return true;
  }

  /** What a write done whole or not at all (putMany `whole`) is about to put into its files, until each is there. */
  get cutFile(): string {
    return path.join(this.root, ".strom", "cut-write.json");
  }

  /**
   * A write whose process ended between its files (putMany `whole`) is brought to its end before anything else is read
   * or written under the lock (K079: a fact numbered in one record and not in the other; the next fact took the
   * number). Only what a sealed operation of this research says: each file with the content that operation signed, while
   * it is still the last word on it and the file is as it was before it — .strom is no sealed place, what it holds is
   * never believed by itself. An operation that was not logged yet: nothing was written, nothing is.
   */
  private finishCut(): void {
    if (this.dryRun || !fs.existsSync(this.cutFile)) return;
    const key = this.key;
    if (!key) return; // another computer's seal: the person adopts it first
    let files: CutWrite["files"] = [];
    try {
      const cut = readJson<CutWrite>(this.cutFile);
      if (Array.isArray(cut.files)) files = cut.files.filter((f) => typeof f?.rel === "string" && typeof f.content === "string");
    } catch (e) {
      if ((e as HeldError).heldFile) throw e;
      // unreadable: nothing to go by
    }
    const want = new Map(files.map((f) => [f.rel, sha256(f.content)]));
    const ops = want.size ? this.readOps().sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0)) : [];
    const op = ops.findLast((o) => o.files?.length === want.size && o.files.every((f) => want.get(f.path) === f.sha));
    if (op && op.k === fingerprint(key) && verifyOp(op as unknown as Record<string, unknown>, key)) {
      const after = new Set(ops.slice(ops.indexOf(op) + 1).flatMap((o) => (o.files ?? []).map((f) => f.path)));
      for (const f of files) {
        const file = path.join(this.root, ...f.rel.split("/"));
        dropHalfWritten(file);
        if (after.has(f.rel)) continue;
        const there = contentBefore(file);
        if ((there === null ? null : sha256(there)) !== (f.was ?? null)) continue; // there already, or changed since
        fs.mkdirSync(path.dirname(file), { recursive: true });
        writeFileAtomic(file, f.content);
        if (f.rel !== TREE_FILE) continue;
        for (const k of Object.keys(this.config)) delete (this.config as unknown as Record<string, unknown>)[k];
        Object.assign(this.config, JSON.parse(f.content));
      }
    }
    removeRetrying(this.cutFile);
  }

  /** Forget what was read before the lock: another process may have written since. */
  private fresh(): void {
    git.resetCache(this.root); // and what git said: another process may have committed while this one waited
    if (this.dryRun) return; // a dry run's own writes live only in memory
    this.cache.clear();
    this.single.clear();
    this.folders.clear();
    this.facts = undefined;
    this.lastSigs.clear();
    this.version++;
    this.epoch++;
  }

  private flushCounters(): void {
    // A dry run keeps its counters in memory, so later steps get fresh IDs too.
    if (this.dryRun) return;
    if (this.counters) {
      const file = this.countersFile();
      this.countersSettled();
      this.remember(file);
      writeJson(file, this.counters);
      this.countersWrote = contentBefore(file) ?? undefined;
    }
    this.counters = undefined;
  }

  /**
   * A command that lets the lock go between its parts (`lock: "sections"`) leaves the counters to other processes
   * meanwhile: once one of them wrote there, a failure of this command goes back to what that one left, never to before
   * it — its numbers are taken (K079).
   */
  private countersSettled(): void {
    const file = this.countersFile();
    if (!this.undo.has(file) || !this.countersWrote) return;
    const there = contentBefore(file);
    if (there && !there.equals(this.countersWrote)) this.undo.set(file, there);
  }

  /** Record a file's current content before this command changes it. */
  remember(file: string): void {
    // the content before the line of a batch at work (savepoint): what its failure puts back
    if (this.lineUndo && !this.lineUndo.has(file)) this.lineUndo.set(file, contentBefore(file));
    if (this.undo.has(file)) return;
    const was = contentBefore(file);
    // not in the history as it was: only the note of the write can say it
    if (this.begun?.dirty.has(this.relative(file))) noteUnfinished(this.root, { was: this.relative(file), content: was && was.toString("utf8") });
    this.undo.set(file, was);
  }

  /** What changed since the savepoint at work: the content of each file before it. */
  private lineUndo: Map<string, Buffer | null> | undefined;

  /**
   * A point to go back to when one step of a command fails while the steps before it stay (a line of strom batch: the
   * batch goes on to say what else is wrong). One at a time; release() or restore() ends it.
   */
  savepoint(): Savepoint {
    this.lineUndo = new Map();
    return {
      written: this.written.length,
      counters: this.counters ? { ...this.counters } : undefined,
      opsNow: new Map(this.opsNow),
      // a dry run keeps its changes in memory only: what it had then is what it goes back to
      ...(this.dryRun ? { cache: new Map([...this.cache].map(([t, m]) => [t, new Map(m)])), single: new Map(this.single) } : {}),
    };
  }

  /** The savepoint's step went well: what it changed stays (undone only with the whole command). */
  release(): void {
    this.lineUndo = undefined;
  }

  /** Undo what changed since the savepoint; what came before it stays. */
  restore(sp: Savepoint): void {
    for (const [file, content] of this.lineUndo ?? []) {
      if (content === null) fs.rmSync(file, { force: true });
      else writeInto(file, content);
    }
    this.lineUndo = undefined;
    if (sp.cache && sp.single) {
      this.cache = sp.cache;
      this.single = sp.single;
    } else {
      // the files are as they were: read again from them
      this.cache.clear();
      this.single.clear();
      this.folders.clear();
    }
    this.facts = undefined;
    this.lastSigs.clear();
    this.opsNow = sp.opsNow;
    this.counters = sp.counters ? { ...sp.counters } : undefined;
    this.written.length = sp.written;
    this.told = Math.min(this.told, sp.written);
    this.committedTo = Math.min(this.committedTo, sp.written);
    this.version++;
    this.epoch++;
  }

  /**
   * What `write` would write, with nothing written: the usual functions run in memory alone, each seeing what the one
   * before it did, and the records and files they put come back to be written by the caller as one whole (putMany
   * `whole`). The research is after it as it was before — in memory too, a record changed in place read again — but for
   * the numbers handed out, which stay handed out. Who writes (`actor`, `personWrites`) is the caller's to set.
   */
  worked(write: () => void): { records: AnyRecord[]; files: { rel: string; content: string }[] } {
    if (this.lockDepth === 0) throw new StromError("internal: worked() outside withTreeLock()");
    if (this.collected || this.lineUndo || (this.dryRun && this.written.length)) throw new StromError("internal: worked() within another work");
    const dry = this.dryRun;
    const notices = this.notices.length;
    const config = JSON.stringify(this.config);
    const out = (this.collected = { records: new Map<string, AnyRecord>(), files: new Map<string, string>() });
    const sp = this.savepoint();
    this.dryRun = true;
    try {
      write();
      if (JSON.stringify(this.config) !== config) throw new StromError("internal: worked() does not hold a change of the settings");
      return { records: [...out.records.values()], files: [...out.files].map(([rel, content]) => ({ rel, content })) };
    } finally {
      const counters = this.counters;
      this.collected = undefined;
      this.dryRun = dry;
      this.restore(sp);
      this.counters = counters;
      this.notices.length = notices;
      if (JSON.stringify(this.config) !== config) {
        for (const k of Object.keys(this.config)) delete (this.config as unknown as Record<string, unknown>)[k];
        Object.assign(this.config, JSON.parse(config));
      }
      // of a dry run too: what was changed in place is in no file
      this.cache.clear();
      this.single.clear();
      this.folders.clear();
    }
  }

  /** What the work in memory put so far (worked). */
  private collected: { records: Map<string, AnyRecord>; files: Map<string, string> } | undefined;

  /** Undo every change this command made — a failed command leaves nothing behind. */
  rollback(): string[] {
    const restored: string[] = [];
    // every file put back that can be, a held one waited for (Windows: an antivirus, a sync tool): the first that could
    // not be is thrown once the others are back
    let failed: unknown;
    this.countersSettled();
    // (the last first: a log is there until what it says is back — ended by force here, the next strom goes on by it)
    for (const [file, content] of [...this.undo].reverse()) {
      try {
        if (content === null) removeRetrying(file);
        // a file the command never got to change (found on Windows: _counters.json held by another program, its write
        // failed — writing it back would fail the same way and leave the rest behind)
        else if (sameContent(file, content)) continue;
        // renamed into place like every write: a folder's stamp (core/mediaindex.ts) sees the change
        else {
          const tmp = `${file}.${process.pid}.undo.tmp`;
          writeInto(tmp, content);
          try {
            renameRetrying(tmp, file);
          } catch (e) {
            fs.rmSync(tmp, { force: true });
            throw e;
          }
        }
        restored.push(this.relative(file));
      } catch (e) {
        failed ??= e;
      }
    }
    // what a commit that did not happen staged (its git add done): back to HEAD, nothing seen as changed outside strom —
    // what git could not take out now (its index held, the process ending) the next write or strom repair takes out
    if (restored.length && !this.dryRun) git.unstage(this.root, restored);
    this.undo.clear();
    this.lineUndo = undefined;
    this.cache.clear();
    this.single.clear();
    this.folders.clear();
    this.facts = undefined;
    this.lastSigs.clear();
    this.touchedOps.clear();
    this.opsNow.clear();
    this.counters = undefined;
    this.written.length = 0;
    this.told = 0;
    this.committedTo = 0;
    this.version++;
    this.epoch++;
    // (what could not be put back waits with the note: the next strom at the tree tries it)
    if (failed) this.begun = undefined;
    this.letGo();
    if (failed) throw failed;
    return restored;
  }

  /**
   * Write under the lock as one whole, for what strom writes unasked outside a command (a settle at a bridge's start or
   * the first run of a newer strom — no command's rollback around it): a failure puts back everything it wrote, the ID
   * counters too, and goes on to the caller.
   */
  atomically<T>(fn: () => T): T {
    return this.withTreeLock(() => {
      try {
        return fn();
      } catch (e) {
        this.rollback();
        throw e;
      }
    });
  }

  /** Forget the undo log once the changes are committed. */
  settle(): void {
    this.undo.clear();
    this.letGo();
  }

  /**
   * Forget the undo log of the files a commit on the way holds (a command that commits as it goes: strom read with a
   * session, clips, transcripts, fetch): put back after it, they would differ from the history — changed outside strom.
   * What lies outside its pathspec, or what git ignores there, stays to be taken back.
   */
  private settleCommitted(pathspec: string[]): void {
    const specs = new Set(pathspec.map((p) => p.replace(/\\/g, "/").replace(/^\.\//, "").replace(/\/+$/, "")));
    const all = specs.has(".") || specs.has("");
    // itself, or a folder it lies in (looked up, never each of the pathspec for each file: a large tree names tens of thousands)
    const held = (rel: string) => {
      if (all || specs.has(rel)) return true;
      for (let i = rel.indexOf("/"); i >= 0; i = rel.indexOf("/", i + 1)) if (specs.has(rel.slice(0, i))) return true;
      return false;
    };
    const files = [...new Set([...this.undo.keys(), ...(this.lineUndo?.keys() ?? [])])].filter((f) => held(this.relative(f)));
    if (!files.length) return;
    // a file there named itself (not by its folder) was taken by git add, which refuses one git ignores: only the rest is asked about
    const ignored = git.ignoredOf(this.root, files.filter((f) => !specs.has(this.relative(f)) || !fs.existsSync(f)).map((f) => this.relative(f)));
    for (const f of files) {
      if (ignored.has(this.relative(f))) continue;
      this.undo.delete(f);
      this.lineUndo?.delete(f);
    }
  }

  recordPath(type: RecordType, id: string): string {
    return path.join(this.dataDir, RECORD_TYPES[type].dir, `${id}.json`);
  }

  relative(p: string): string {
    return path.relative(this.root, p).split(path.sep).join("/");
  }

  // ── reading ────────────────────────────────────────────────────────────

  list<T extends AnyRecord>(type: RecordType): T[] {
    let map = this.cache.get(type);
    if (!map) {
      map = new Map();
      const dir = path.join(this.dataDir, RECORD_TYPES[type].dir);
      // the images: tens of thousands on a long research, from their kept copy, those changed since read again (K071)
      if (type === "media" && !this.dryRun) {
        for (const rec of imageRecordsOf(this.root, dir, false)) map.set(rec.id, rec);
      } else if (fs.existsSync(dir)) {
        const stamp = this.folderOf(type);
        for (const f of fs.readdirSync(dir).sort(idOrder)) {
          if (!f.endsWith(".json")) continue;
          // one this process holds already wins below: its file is not read again
          const held = this.single.get(f.slice(0, -5));
          if (held && held.type === type) {
            map.set(held.id, held);
            continue;
          }
          let rec: AnyRecord;
          try {
            rec = readRecord(path.join(dir, f), stamp);
          } catch (e) {
            // one another program holds past the waits (Windows): no list without it — said as that, the command stopped
            if ((e as HeldError).heldFile) throw e;
            continue; // unreadable record: reported by `strom check`
          }
          map.set(rec.id, rec);
        }
      }
      // Records this process already holds win: after a dry-run write they exist only here.
      for (const [id, rec] of this.single) if (rec && rec.type === type) map.set(id, rec);
      this.cache.set(type, map);
    }
    return [...map.values()] as T[];
  }

  /** Every record of a type as this tree has it, by its ID (the tree's own, whatever a view of it says: list). */
  records(type: RecordType): ReadonlyMap<string, AnyRecord> {
    if (!this.cache.has(type)) Tree.prototype.list.call(this, type);
    return this.cache.get(type)!;
  }

  /**
   * Whether every record this process read (the images apart) is the one a commit has, and none of the commit's is
   * missing: told by the content each was read of, whenever that was — not by where the history stands now, which
   * another process moves while this one reads. A record written, or read of a file changed since: no.
   */
  readAsOf(commit: string): boolean {
    const types = (Object.keys(RECORD_TYPES) as RecordType[]).filter((t) => t !== "media" && (this.cache.has(t) || this.heldRecords(t).length));
    if (!types.length) return true;
    const blobs = git.blobsAt(this.root, commit, types.map((t) => `data/${RECORD_TYPES[t].dir}`));
    if (!blobs) return false;
    const same = (rec: AnyRecord) => blobs.get(this.relative(this.recordPath(rec.type, rec.id))) === blobOf(rec);
    return types.every((t) => {
      const held = this.cache.get(t);
      if (!held) return this.heldRecords(t).every(same);
      const dir = `data/${RECORD_TYPES[t].dir}/`;
      return [...blobs.keys()].filter((f) => f.startsWith(dir) && f.endsWith(".json")).length === held.size && [...held.values()].every(same);
    });
  }

  /** The records of a type given instead of read (a state of the history made in memory: core/sync.ts rebuiltAt). */
  hold(type: RecordType, records: readonly AnyRecord[]): void {
    this.cache.set(type, new Map(records.map((r) => [r.id, r])));
    this.version++;
  }

  /** The records of a type this process holds one by one (read or written before the whole type was loaded). */
  heldRecords<T extends AnyRecord>(type: RecordType): T[] {
    const out: T[] = [];
    for (const rec of this.single.values()) if (rec && rec.type === type) out.push(rec as T);
    return out;
  }

  /** Whether this process holds every record of a type in memory already. */
  loaded(type: RecordType): boolean {
    return this.cache.has(type);
  }

  /** The stamps of the records' folders as this look first asked (core/json.ts folderStamp), let go with what was read. */
  private readonly folders = new Map<RecordType, string | undefined>();
  private folderOf(type: RecordType): string | undefined {
    if (!this.folders.has(type)) this.folders.set(type, folderStamp(path.join(this.dataDir, RECORD_TYPES[type].dir)));
    return this.folders.get(type);
  }

  /** One record. Reads just its file unless the whole type is already loaded. */
  get<T extends AnyRecord>(id: string): T | undefined {
    const type = typeOfId(id);
    if (!type) return undefined;
    const loaded = this.cache.get(type);
    if (loaded) return loaded.get(id) as T | undefined;
    let one = this.single.get(id);
    if (one === undefined) {
      try {
        one = readRecord(this.recordPath(type, id), this.folderOf(type));
      } catch {
        one = null;
      }
      this.single.set(id, one);
    }
    return (one ?? undefined) as T | undefined;
  }

  /** Number of records of a type without reading them. */
  /** The records of a type that stand: not withdrawn, not merged into another — what a person is told there are. */
  countLive(type: RecordType): number {
    return this.list<AnyRecord>(type).filter((r) => {
      const x = r as { retracted?: unknown; mergedInto?: string };
      return !x.retracted && !x.mergedInto;
    }).length;
  }

  count(type: RecordType): number {
    const loaded = this.cache.get(type);
    if (loaded) return loaded.size;
    const dir = path.join(this.dataDir, RECORD_TYPES[type].dir);
    if (!fs.existsSync(dir)) return 0;
    let n = 0;
    for (const f of fs.readdirSync(dir)) if (f.endsWith(".json")) n++;
    return n;
  }

  // ── IDs ────────────────────────────────────────────────────────────────

  private countersFile(): string {
    return path.join(this.dataDir, "_counters.json");
  }

  /** Highest ID number present on disk for a record type (guards counter drift). */
  private maxOnDisk(prefix: string): number {
    const type = Object.entries(RECORD_TYPES).find(([, d]) => d.prefix === prefix)?.[0] as RecordType | undefined;
    if (prefix === "E") return this.factIndex().max;
    let max = 0;
    for (const { id } of type ? this.list(type) : []) {
      const n = Number(id.slice(1));
      if (id.startsWith(prefix) && n > max) max = n;
    }
    return max;
  }

  /** The facts of every person and family (retracted ones too): read once, then kept up by each write. */
  private factIndex(): FactIndex {
    if (this.facts) return this.facts;
    const index: FactIndex = { of: new Map(), ids: new Map(), max: 0 };
    for (const t of ["person", "family"] as const) for (const r of this.list(t)) this.factsOf(index, r);
    return (this.facts = index);
  }

  /** A record's facts put into the index in place of those it had there. */
  private factsOf(index: FactIndex, r: AnyRecord): void {
    if (r.type !== "person" && r.type !== "family") return;
    const was = index.ids.get(r.id);
    const ids = factIds(r);
    if (was && was.length === ids.length && was.every((id, i) => id === ids[i])) return;
    for (const id of new Set(was ?? [])) {
      const left = (index.of.get(id) ?? []).filter((o) => o !== r.id);
      if (left.length) index.of.set(id, left);
      else index.of.delete(id);
    }
    for (const id of ids) {
      const held = index.of.get(id);
      if (held) held.push(r.id);
      else index.of.set(id, [r.id]);
      const n = Number(FACT_NUMBER.exec(id)?.[1] ?? 0);
      if (n > index.max) index.max = n;
    }
    index.ids.set(r.id, ids);
  }

  /**
   * The people and families that hold a fact of this number: one — more only where an older strom gave two facts one
   * number (strom fixes show fact-numbers); one that holds two of it is named twice.
   */
  factOwners(id: string): string[] {
    return [...(this.factIndex().of.get(id) ?? [])];
  }

  /** The numbers two facts have (factOwners more than one). */
  sharedFacts(): string[] {
    return [...this.factIndex().of].filter(([, owners]) => owners.length > 1).map(([id]) => id);
  }

  /**
   * A write after which two facts would have one number is refused (K079): what cites the one or changes it would reach
   * the other. Only a number the write brings in: a record that shares one already is written as before — the research
   * goes on until it is set right. `from`: a record whose facts this one takes over (a merge), written after it.
   */
  private refuseSecondFact(records: { record: AnyRecord; before: () => AnyRecord | undefined }[], from?: string): void {
    const known = this.facts;
    const brought: string[] = [];
    for (const { record, before } of records) {
      const ids = factIds(record);
      // the usual write: each fact its own already
      if (known && ids.every((id) => known.of.get(id)?.length === 1 && known.of.get(id)![0] === record.id) && new Set(ids).size === ids.length) continue;
      const left = factIds(before());
      for (const id of ids) {
        const at = left.indexOf(id);
        if (at < 0) brought.push(id);
        else left.splice(at, 1);
      }
    }
    if (!brought.length) return;
    const { of } = this.factIndex();
    const writing = new Set(records.map(({ record }) => record.id));
    for (const id of brought) {
      const others = (of.get(id) ?? []).filter((o) => o !== from && !writing.has(o));
      const owners = [...others, ...records.flatMap(({ record }) => factIds(record).filter((x) => x === id).map(() => record.id))];
      if (owners.length < 2) continue;
      throw new StromError(`two facts would have the number ${id} (${owners.join(", ")}) — nothing written`, {
        hint: "strom fixes show fact-numbers   (facts that share a number already are set right there first)",
        code: "event.number-taken",
        params: { event: id, owners: owners.join(", ") },
      });
    }
  }

  /** Allocate the next ID for a prefix. Call inside withTreeLock. */
  allocate(prefix: string): string {
    if (!Object.values(ALL_PREFIXES).includes(prefix)) throw new StromError(`unknown ID prefix ${prefix}`);
    if (this.lockDepth === 0) throw new StromError("internal: allocate() outside withTreeLock()");
    // Read once per lock, kept in memory, written when the lock is released.
    this.counters ??= readJsonIfExists<Record<string, number>>(this.countersFile()) ?? {};
    // Counters are authoritative; the disk is scanned only when one is missing (the facts once per lock: factIndex).
    let next = (this.counters[prefix] ?? this.maxOnDisk(prefix)) + 1;
    // A fact has no file of its own that says its number is taken: always above the highest one there (K079: the
    // counter left behind by a strom ended while it wrote it).
    if (prefix === "E") next = Math.max(next, this.factIndex().max + 1);
    // A counter edited by hand must never hand out an ID that is taken.
    const type = typeOfPrefix(prefix);
    if (type) while (fs.existsSync(this.recordPath(type, formatId(prefix, next)))) next++;
    this.counters[prefix] = next;
    return formatId(prefix, next);
  }

  /** The numbers given under this lock are used by nothing: as if they were never given. Only where nothing was written. */
  unallocate(): void {
    this.counters = undefined;
  }

  /** Preview the next ID without allocating it. */
  peekId(prefix: string): string {
    const counters = this.counters ?? readJsonIfExists<Record<string, number>>(this.countersFile()) ?? {};
    return formatId(prefix, Math.max(counters[prefix] ?? this.maxOnDisk(prefix), prefix === "E" ? this.factIndex().max : 0) + 1);
  }

  // ── writing ────────────────────────────────────────────────────────────

  /**
   * The operation log of this commit: a small file of its own in the folder of its day
   * (ops/<yyyy-mm>/<dd>/<actor or session>.<time>-<random>.jsonl), never written again once committed — git stores
   * what changed, not a growing log again at each commit (found on Mac: a month's log of 3.4 MB stored again by every
   * send of the Strom app), and no folder of them grows past a day's. The logs of older strom versions (one per month
   * or session, ops/<name>.jsonl) stay as they are and are read as before (opsLogs, opsLogsOf).
   */
  private opsFile(): string {
    const at = now();
    const month = at.slice(0, 7);
    const name = this.actor === "user" || this.actor === "agent" ? `${this.actor}-${month}` : this.actor;
    const known = this.opsNow.get(name);
    if (known) return known;
    const when = at.slice(11).replace(/[-:.]/g, "");
    const file = path.join(this.dataDir, "ops", month, at.slice(8, 10), `${name}.${when}-${crypto.randomBytes(3).toString("hex")}.jsonl`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    if (this.begun) noteUnfinished(this.root, { log: this.relative(file) });
    this.opsNow.set(name, file);
    return file;
  }

  private lastSig(file: string): string {
    const known = this.lastSigs.get(file);
    if (known !== undefined) return known;
    if (!fs.existsSync(file)) return "";
    const text = fs.readFileSync(file, "utf8").trimEnd();
    const last = text.slice(text.lastIndexOf("\n") + 1);
    if (!last) return "";
    try {
      return (JSON.parse(last) as Op).sig ?? "";
    } catch {
      return "";
    }
  }

  /** The tree's seal key on this computer, or undefined (tree moved here). */
  get key(): Buffer | undefined {
    if (this.keyCache === undefined) this.keyCache = settleKey(this.env, this.config.id, (key) => this.headSealedWith(key)) ?? null;
    return this.keyCache ?? undefined;
  }

  /**
   * Strictly increasing timestamps: operations are ordered by time across logs — across every Tree of this process too
   * (two opened on one research write two logs; the same millisecond in both left the order to their names' random part,
   * the older operation's file taken as the last word: "changed outside strom", seen on Linux).
   */
  private stamp(): string {
    lastStamp = Math.max(Date.now(), lastStamp + 1);
    return new Date(lastStamp).toISOString();
  }

  /** The operation log this process writes to now (tree-relative). */
  get opsLog(): string {
    return this.relative(this.opsFile());
  }

  /**
   * Logs of a write known to have ended before its commit (tree-relative; strom input save brought to its end by the
   * same write sent again): the next commit takes them with their files at once, not only once they lie untouched long
   * enough to be nobody's (core/integrity.ts leftBehind).
   */
  readonly endedLogs = new Set<string>();

  /** Operation logs appended to by this process (tree-relative). */
  opsFilesTouched(): string[] {
    return [...this.touchedOps].map((f) => this.relative(f));
  }

  /** Whether the last commit carries the seal of this key. */
  headSealedWith(key: Buffer): boolean {
    const head = git.headInfo(this.root);
    return !!head && verifyCommitSeal(key, head.tree, head.message);
  }

  /** Forget the cached key (after one was created on this computer). */
  reloadKey(): void {
    this.keyCache = undefined;
  }

  /**
   * The seal key, else the research is another computer's (copied here, or strom's settings lost with their keys): a
   * consent the person gives in their own terminal (strom seal adopt, or the menu), never an agent. Said to the person
   * in the research's language with that step (ui.error.seal.foreign); an agent reads the English, a program the code.
   */
  requireKey(): Buffer {
    const key = this.key;
    if (key) return key;
    throw new NeedsConsentError(
      [
        {
          key: "seal",
          kind: "consent",
          question: "This tree was sealed on another computer. Take it over on this one?",
          set: "strom seal adopt",
        },
      ],
      undefined,
      undefined,
      { code: SEAL_FOREIGN, params: { name: this.config.name, set: "strom seal adopt" } },
    );
  }

  /** Sealed commit of everything under pathspec. */
  /** `always`: a commit even when nothing changed (strom repair sealing again what was committed outside strom). */
  commit(message: string, pathspec: string[] = ["."], always = false): string | undefined {
    const key = this.requireKey();
    // its IDs on disk before it commits (written once here, not after every record: a sync of 2 200 people wrote the
    // counters thousands of times)
    this.flushCounters();
    // another process may have committed since this one last looked — under the lock it read HEAD afresh already
    if (this.lockDepth === 0) git.resetCache(this.root);
    const hash = git.commitAll(this.root, message, pathspec, (treeHash) => commitSeal(key, treeHash), always);
    // the logs this commit holds are closed: what comes next goes into new ones
    this.opsNow.clear();
    if (hash) {
      // what it holds is in the history now: a failure later in the command takes back only what came after it
      this.settleCommitted(pathspec);
      const ops = this.written.slice(this.told);
      this.told = this.written.length;
      try {
        if (ops.length) Tree.onCommit?.(this, ops, hash);
      } catch {
        // whoever listens never undoes a commit
      }
    }
    return hash;
  }

  /** The operations of this process no automatic commit holds yet (cli/commit.ts autoCommit). */
  uncommitted(): Op[] {
    return this.written.slice(this.committedTo);
  }

  /** Every operation written so far is in a commit (autoCommit, its pathspec covering all they wrote). */
  markCommitted(): void {
    this.committedTo = this.written.length;
  }

  /** Read the records afresh at the next look (outside the lock): what another process wrote since is seen. */
  reread(): void {
    if (this.lockDepth === 0) this.fresh();
  }

  /** Append a signed operation to the current log (inside withTreeLock). */
  appendOp(op: Omit<Op, "at" | "by" | "prev" | "sig" | "k">): Op {
    const key = this.requireKey();
    const opsFile = this.opsFile();
    const entry: Op = { at: this.stamp(), by: this.actor, ...(this.via ? { via: this.via } : {}), ...(this.from && this.actor === "user" ? { from: this.from } : {}), ...op, prev: this.lastSig(opsFile), k: fingerprint(key), sig: "" };
    entry.sig = signOp(entry as unknown as Record<string, unknown>, key);
    this.written.push(entry);
    if (!this.dryRun) {
      this.remember(opsFile);
      appendJsonLine(opsFile, entry);
      this.lastSigs.set(opsFile, entry.sig);
      this.touchedOps.add(opsFile);
    }
    return entry;
  }

  /**
   * What is the person's stays theirs, whatever writes it (core/transcriptguard.ts): a transcript they read or
   * confirmed, and their decision on a proposed one, change only when this strom writes as the person.
   */
  private guard(record: AnyRecord, input: AnyRecord): void {
    // the work of the person's instruction only adds (core/addonly.ts) — whoever's terminal it runs in
    if (this.addOnly) {
      const taken = takesAway(this.before(record, input), record, this.addOnly);
      // what the instruction's sessions made of a record of before is theirs: held to the record before their first write of it
      if (taken) {
        const original = this.addOnly.original?.(record);
        if (!original || takesAway(original, record, this.addOnly)) throw taken;
      }
    }
    // a task handed over: nobody moves it, the person neither — only its taking back does (core/handover.ts)
    if (record.type === "task") {
      const handed = refusedHanded(this.before(record, input), record);
      if (handed) throw handed;
    }
    if (this.personWrites || (record.type !== "source" && record.type !== "task")) return;
    const refused = refusedWrite(this.before(record, input), record, false);
    if (refused) throw refused;
  }

  /** A record as it is before its write: the record read changed in place before it is written — what it was is in its file. */
  private before(record: AnyRecord, input: AnyRecord): AnyRecord | undefined {
    const before = this.get(record.id);
    if (before !== input && before !== record) return before;
    try {
      return settledRecord(readJson<AnyRecord>(this.recordPath(record.type, record.id)));
    } catch {
      return undefined;
    }
  }

  /** A record to write as it is settled: a stale husb dropped, a fact whose value changed without its marks of before (spec 065). */
  private settled(input: AnyRecord): AnyRecord {
    // changed in place, maybe: no longer what a file was read as
    readOf.delete(input);
    const record = settledRecord(composed(input) as AnyRecord);
    readOf.delete(record);
    return record.type === "person" || record.type === "family" ? factMarksAfter(this.before(record, input), record, this.personWrites) : record;
  }

  /**
   * Validate and write a record, then log the sealed operation. Call inside withTreeLock. `takes`: the record whose facts
   * this one takes over (a merge) — written without them right after.
   */
  put(input: AnyRecord, op: { op: string; targets: string[]; summary: string; reason?: string }, takes?: string): void {
    // a family's husb that names none of its two partners is dropped, never written (B5-a)
    const record = this.settled(input);
    const problems = validateRecord(record);
    if (problems.length > 0) {
      throw new UsageError(`invalid ${record.type} ${record.id}: ${problems.map((p) => `${p.path} ${p.message}`).join("; ")}`, {
        details: problems,
      });
    }
    this.guard(record, input);
    const facts = record.type === "person" || record.type === "family";
    if (facts) this.refuseSecondFact([{ record, before: () => this.before(record, input) }], takes);
    const watch = this.dryRun ? [] : Tree.onPut.filter((w) => w.types.has(record.type));
    const prev = watch.length ? this.before(record, input) : undefined;
    const file = this.recordPath(record.type, record.id);
    const content = stringifyCanonical(record);
    this.appendOp({ ...op, summary: op.summary.normalize("NFC"), ...(op.reason ? { reason: op.reason.normalize("NFC") } : {}), files: [{ path: this.relative(file), sha: sha256(content) }] });
    // A dry run keeps the change in memory only, so the next step of the same
    // command (a research on a person it just created) still sees it.
    if (!this.dryRun) {
      this.remember(file);
      writeFileAtomic(file, content);
    }
    if (record.type === "family" && this.cache.has("family") && !this.cache.get("family")!.has(record.id)) {
      const run = this.addedFamilies;
      if (run && run.from + run.list.length === this.version) run.list.push(record as Family);
      else this.addedFamilies = { from: this.version, list: [record as Family] };
    }
    this.version++;
    this.collected?.records.set(record.id, record);
    this.single.set(record.id, record);
    this.cache.get(record.type)?.set(record.id, record);
    if (facts && this.facts) this.factsOf(this.facts, record);
    for (const w of watch) w.seen(this, prev, record);
  }

  /**
   * Write a file of the research outside data/ that strom alone writes (history/: core/pastevents.ts), as a logged,
   * sealed operation: a change of it without one is an edit outside strom (core/integrity.ts). Call inside withTreeLock.
   */
  putFile(rel: string, content: string, op: { op: string; targets: string[]; summary: string }): void {
    const file = path.join(this.root, ...rel.split("/"));
    this.appendOp({ ...op, summary: op.summary.normalize("NFC"), files: [{ path: rel, sha: sha256(content) }] });
    this.version++;
    this.collected?.files.set(rel, content);
    if (this.dryRun) return;
    this.remember(file);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    writeFileAtomic(file, content);
  }

  /** Files taken off notes/ by this command (removeFile): for its commit to hold. */
  readonly removedFiles = new Set<string>();

  /** Take a file outside data/ off the research: the history keeps it, a command that fails puts it back. Call inside withTreeLock. */
  removeFile(rel: string): void {
    if (this.dryRun) return;
    const file = path.join(this.root, ...rel.split("/"));
    this.remember(file);
    removeRetrying(file);
    this.removedFiles.add(rel);
  }

  /**
   * Several records, files strom alone writes (quality/) and strom.json changed together as one logged, sealed
   * operation (a fix of strom's that sets many facts right at once, and its undo: one step of the history). The
   * records are validated all before anything is written. Call inside withTreeLock. `whole`: ended by force between its
   * files, it is brought to its end by whoever takes the lock next (finishCut).
   */
  putMany(
    inputs: AnyRecord[],
    files: { rel: string; content: string }[],
    op: { op: string; targets: string[]; summary: string; reason?: string; replaced?: string[] },
    config?: (c: TreeConfig) => void,
    opts: { whole?: boolean } = {},
  ): void {
    const records = inputs.map((input) => {
      const record = this.settled(input);
      const problems = validateRecord(record);
      if (problems.length > 0)
        throw new UsageError(`invalid ${record.type} ${record.id}: ${problems.map((p) => `${p.path} ${p.message}`).join("; ")}`, { details: problems });
      this.guard(record, input);
      const prev = !this.dryRun && Tree.onPut.some((w) => w.types.has(record.type)) ? this.before(record, input) : undefined;
      return { record, input, prev, file: this.recordPath(record.type, record.id), content: stringifyCanonical(record) };
    });
    const facts = records.filter((r) => r.record.type === "person" || r.record.type === "family");
    if (facts.length) this.refuseSecondFact(facts.map(({ record, input }) => ({ record, before: () => this.before(record, input) })));
    if (config) config(this.config);
    const cfg = config ? stringifyCanonical(this.config) : undefined;
    const whole = !!opts.whole && !this.dryRun;
    if (whole) {
      const each = [...records.map((r) => ({ rel: this.relative(r.file), content: r.content })), ...files, ...(cfg !== undefined ? [{ rel: TREE_FILE, content: cfg }] : [])];
      const cut: CutWrite = {
        files: each.map((f) => {
          const was = contentBefore(path.join(this.root, ...f.rel.split("/")));
          return { ...f, ...(was ? { was: sha256(was) } : {}) };
        }),
      };
      fs.mkdirSync(path.dirname(this.cutFile), { recursive: true });
      writeFileAtomic(this.cutFile, JSON.stringify(cut));
    }
    this.appendOp({
      ...op,
      summary: op.summary.normalize("NFC"),
      ...(op.reason ? { reason: op.reason.normalize("NFC") } : {}),
      files: [
        ...records.map((r) => ({ path: this.relative(r.file), sha: sha256(r.content) })),
        ...files.map((f) => ({ path: f.rel, sha: sha256(f.content) })),
        ...(cfg !== undefined ? [{ path: TREE_FILE, sha: sha256(cfg) }] : []),
      ],
    });
    this.version++;
    for (const f of files) this.collected?.files.set(f.rel, f.content);
    for (const r of records) {
      this.collected?.records.set(r.record.id, r.record);
      this.single.set(r.record.id, r.record);
      this.cache.get(r.record.type)?.set(r.record.id, r.record);
      if (this.facts) this.factsOf(this.facts, r.record);
    }
    if (this.dryRun) return;
    for (const r of records) {
      this.remember(r.file);
      writeFileAtomic(r.file, r.content);
    }
    for (const f of files) {
      const file = path.join(this.root, ...f.rel.split("/"));
      this.remember(file);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      writeFileAtomic(file, f.content);
    }
    if (cfg !== undefined) {
      const file = path.join(this.root, TREE_FILE);
      this.remember(file);
      writeFileAtomic(file, cfg);
    }
    if (whole) removeRetrying(this.cutFile);
    for (const r of records) for (const w of Tree.onPut) if (w.types.has(r.record.type)) w.seen(this, r.prev, r.record);
  }

  readOps(): Op[] {
    const out: Op[] = [];
    for (const f of opsLogs(this.dataDir)) for (const op of opsOfFile(f)) out.push(op);
    return out;
  }

  /**
   * The operations `keep` keeps, as readOps in its order — each log's from a file of their own (.strom/cache/ops-<name>.json)
   * while the log is as it was then (its size and modification time; a log only grows), the others read: a long
   * research's history is a hundred megabytes and more, read whole for a few hundred of its operations the first time a
   * process asks (the bridge's thread after it started: 12 s of its tree for the app, K071). `name` names the filter and
   * its version: another filter, another name.
   */
  opsKept(name: string, keep: (op: Op) => boolean): Op[] {
    return this.opsPicked(name, (log) => log.filter(keep));
  }

  /** opsKept where one operation alone does not tell (a run of many in its log): `pick` takes a whole log's, in its order. */
  opsPicked(name: string, pick: (log: Op[]) => Op[]): Op[] {
    const file = path.join(this.root, ".strom", "cache", `ops-${name}.json`);
    let stored: Record<string, { size: number; mtimeNs: string; ops: Op[] }> = {};
    try {
      const kept = readJsonIfExists<{ v: number; logs: typeof stored }>(file);
      if (kept && kept.v === 1 && kept.logs && typeof kept.logs === "object") stored = kept.logs;
    } catch {
      // unreadable: the logs read
    }
    const logs: typeof stored = {};
    const out: Op[] = [];
    let changed = false;
    const closed = closedDays();
    const seen = opsSeen.get(file) ?? opsSeen.set(file, new Map()).get(file)!;
    for (const f of opsLogs(this.dataDir)) {
      const rel = f.slice(this.dataDir.length + 1).split(path.sep).join("/");
      const day = closed(f);
      const before = stored[rel];
      const was = seen.get(rel);
      // a log of a closed day looked at already: as it was then
      if (day && before && was?.day === day && was.size === before.size && was.mtimeNs === before.mtimeNs && Array.isArray(before.ops)) {
        logs[rel] = before;
        addAll(out, before.ops);
        continue;
      }
      opsLooked.count++;
      let st: fs.BigIntStats;
      try {
        st = fs.statSync(f, { bigint: true });
      } catch {
        changed = true;
        continue;
      }
      const held = stored[rel];
      if (held && held.size === Number(st.size) && held.mtimeNs === String(st.mtimeNs) && Array.isArray(held.ops)) {
        logs[rel] = held;
        if (day) seen.set(rel, { day, size: held.size, mtimeNs: held.mtimeNs });
        addAll(out, held.ops);
        continue;
      }
      const ops = pick(opsOfFile(f));
      addAll(out, ops);
      changed = true;
      // kept only as read whole (opsOfFile keeps it only when it did not change while it was read)
      const after = opsRead.get(f);
      if (after && after.size === Number(st.size) && after.mtimeNs === st.mtimeNs) logs[rel] = { size: after.size, mtimeNs: String(after.mtimeNs), ops };
    }
    // (a dry run, a command that only reads: none written)
    if (!this.dryRun && (changed || Object.keys(stored).length !== Object.keys(logs).length)) {
      try {
        writeFileAtomic(file, JSON.stringify({ v: 1, logs }));
      } catch {
        // a read-only folder: the file is only a help
      }
    }
    return out;
  }

  /** The operations log by log (one commit's own, or an older strom's of a month or a session), oldest first. */
  readOpLogs(): Op[][] {
    return opsLogs(this.dataDir).map((f) => opsOfFile(f));
  }

  /** Research language for this invocation: an override from outside (--lang, STROM_LANG) or the tree's own. */
  langOverride: string | undefined;

  get lang(): string {
    return this.langOverride ?? this.config.lang;
  }

  /** Change strom.json as a logged, sealed operation. */
  updateConfig(change: (c: TreeConfig) => void, op: { op: string; summary: string }): void {
    this.withTreeLock(() => {
      change(this.config);
      const file = path.join(this.root, TREE_FILE);
      const content = stringifyCanonical(this.config);
      this.appendOp({ op: op.op, targets: [], summary: op.summary, files: [{ path: TREE_FILE, sha: sha256(content) }] });
      if (this.dryRun) return;
      this.remember(file);
      writeFileAtomic(file, content);
    });
  }
}

/**
 * Every write of the sources, from their own file (opsKept: a long research's history is hundreds of megabytes) — who
 * read a source (core/review.ts), whether an agent edited the app's own (core/sync.ts).
 */
export function sourceWrites(tree: Tree): Op[] {
  return tree.opsKept("source-writes-1", (o) => o.op === "source.add" || o.op === "source.edit");
}

/** The logs of closed days as opsKept last looked at them, by its file and the log: which day's look, what it was then. */
const opsSeen = ofFolder(new Map<string, Map<string, { day: string; size: number; mtimeNs: string }>>());
/** How many logs opsKept looked at one by one (tests). */
export const opsLooked = { count: 0 };

/**
 * The operations of one log, kept while the file stays as it was (its size and modification time): a log is never
 * written again once committed, so a process that reads the history again and again (the bridge, after every commit)
 * reads only the logs that are new or grew.
 */
const opsRead = ofFolder(new Map<string, { size: number; mtimeNs: bigint; ops: Op[] }>());

export function opsOfFile(file: string): Op[] {
  let st: fs.BigIntStats;
  try {
    st = fs.statSync(file, { bigint: true });
  } catch {
    return [];
  }
  const held = opsRead.get(file);
  if (held && held.size === Number(st.size) && held.mtimeNs === st.mtimeNs) return held.ops;
  const ops: Op[] = [];
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    if (!line.trim()) continue;
    try {
      ops.push(JSON.parse(line) as Op);
    } catch {
      // a damaged line is reported by `strom verify`
    }
  }
  // a file read whole only when it did not change while it was read
  try {
    const after = fs.statSync(file, { bigint: true });
    if (after.size === st.size && after.mtimeNs === st.mtimeNs) opsRead.set(file, { size: Number(st.size), mtimeNs: st.mtimeNs, ops });
  } catch {
    // gone meanwhile
  }
  return ops;
}

/**
 * Every text of a record in composed form (NFC): "č" is one letter whether it
 * came typed, copied or from a macOS file name. File paths stay as they are —
 * on Linux a decomposed name is another file.
 */
function composed(value: unknown, key = ""): unknown {
  if (typeof value === "string") return key === "file" ? value : value.normalize("NFC");
  if (Array.isArray(value)) return value.map((v) => composed(v));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, composed(v, k)]));
  return value;
}

/** What writeFileAtomic left beside a file when its process ended before the rename (its own name's pattern alone). */
function dropHalfWritten(file: string): void {
  const [head, name] = [`.${path.basename(file)}.`, /^\d+\.[0-9a-f]{8}\.tmp$/];
  const dir = path.dirname(file);
  if (!fs.existsSync(dir)) return;
  for (const n of fs.readdirSync(dir)) if (n.startsWith(head) && name.test(n.slice(head.length))) removeRetrying(path.join(dir, n));
}

/** A file's content before a command changes it, null when there is none — a file that cannot be read stops the command. */
function contentBefore(file: string): Buffer | null {
  try {
    return readFileRetrying(file);
  } catch (e) {
    // never taken for a file that is not there: undoing would remove it (Windows: one another program holds)
    if ((e as NodeJS.ErrnoException).code === "ENOENT" || (e as NodeJS.ErrnoException).code === "ENOTDIR") return null;
    throw e;
  }
}

/** The file holds this content now (read as it can be; a file that cannot be read is not the same). */
function sameContent(file: string, content: Buffer): boolean {
  try {
    return fs.readFileSync(file).equals(content);
  } catch {
    return false;
  }
}
