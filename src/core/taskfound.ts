// The small research of a task handed over (spec 201 U3): what core/taskopen.ts read and checked, put in place on this
// computer. All of it or nothing: the research is made aside, in a hidden folder among the trees no list of trees looks
// into, and moved under its name as the last step. What is written elsewhere before that (images into the shared
// folder, the seal's key, the word that proves a result) is noted first, so that a failure takes it back at once and a
// strom ended by force has it taken back by the next opening (clearHalfFound).
//
// What the package may say of it, and no more: the records, the notes, its number and the words of its task (the name
// of the folder, made one every system takes). An image already here is never written over nor taken away. The word of
// the hand-over (its token) goes to the person's settings alone: never into the research, its log, or an answer.
//
// The commit the records come in with is what the way back is compared with (foundCommit). A record as it is there may
// differ from the one that was sent: `handover.sent` keeps the hash of the one sent for each of these.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { EXIT, StromError, UsageError } from "./errors.ts";
import * as git from "./git.ts";
import { FROM_NAME_MAX } from "./handfile.ts";
import { verifyFull } from "./integrity.ts";
import { readJsonIfExists, removeRetrying, renameRetrying, stringifyCanonical, writeJson } from "./json.ts";
import { withLock } from "./lock.ts";
import { sharedMediaPath } from "./media.ts";
import { ALL_PREFIXES, RECORD_TYPES, type Task, type TreeConfig } from "./model.ts";
import { freeRoot, sharedFilesOf } from "./pack.ts";
import { configDir, type Env } from "./paths.ts";
import { removeKey } from "./seal.ts";
import { handedName } from "./smalltree.ts";
import { badPack, type OpenedPack } from "./taskopen.ts";
import { TASK_PACK_MANIFEST, type TaskPackManifest } from "./taskpack.ts";
import { clipText, oneLineName } from "./text.ts";
import { knownTreesIn, Tree, type KnownTree } from "./tree.ts";
import { settledRecord } from "./validate.ts";
import { writeInto } from "./inside.ts";

export type FoundHandover = NonNullable<TreeConfig["handover"]>;

export interface FoundTask {
  root: string;
  name: string;
  task: string;
  /** All of several (that one first); one alone: not said. */
  tasks?: string[];
  /** The package was opened here before: this is that research, nothing was written. */
  already: boolean;
  /** Images written into the shared folder, and those that were there. */
  images: number;
  imagesHad: number;
  notes: number;
  /** What this strom did not take (OpenedPack.leftOut). */
  leftOut: string[];
}

/** Where the founding is, told as it goes (tests end it there). */
export type FoundStep = "noted" | "image" | "created" | "written" | "committed" | "token" | "moved";

export interface FoundOptions {
  treesDir: string;
  shared: string;
  env: Env;
  /** The researches of this computer, those outside `treesDir` too. */
  known: () => KnownTree[];
  at?: (step: FoundStep) => void;
}

// ------------------------------------------------------------------------------------------------- the settings' folder

/** Kept from every agent with the rest of the settings (agents/files.ts SETTINGS_KEPT). */
const handoversDir = (env: Env): string => path.join(configDir(env), "handovers");
const tokenFile = (env: Env, id: string): string => path.join(handoversDir(env), `${id}.json`);
const HALF = ".half.json";
const halfFile = (env: Env, id: string): string => path.join(handoversDir(env), `${id}${HALF}`);

/** The word that proves a result is of this hand-over; none: the research was not opened on this computer. */
export function handoverToken(env: Env, id: string): string | undefined {
  const token = readJsonIfExists<{ token?: unknown }>(tokenFile(env, id))?.token;
  return typeof token === "string" ? token : undefined;
}

/** A file only the person's account reads, whole or not at all. */
function writePrivate(file: string, value: unknown): void {
  const tmp = `${file}.tmp`;
  try {
    writeInto(tmp, `${JSON.stringify(value)}\n`, { mode: 0o600 });
    renameRetrying(tmp, file);
  } catch (e) {
    fs.rmSync(tmp, { force: true });
    throw e;
  }
}

// --------------------------------------------------------------------------------------------- what is there half done

/** What a founding writes outside its hidden folder, noted before the first of it. */
interface Half {
  /** The hidden folder the research is made in, and the research's id (its seal's key). */
  stage: string;
  tree: string;
  shared: string;
  /** The images that were not in the shared folder, as they lie in it. */
  images: string[];
  /** The word of the hand-over was not in the settings. */
  token: boolean;
}

const STAGE = ".strom-task-";
const IMAGE = /^media\/([0-9a-f]{2})\/([0-9a-f]{2})\/\1\2[0-9a-f]{60}(?:\.[a-z0-9]{1,5})?$/u;
const inShared = (shared: string, rel: string): string => path.join(shared, ...rel.split("/"));
/** An image on its way into the shared folder. */
const coming = (file: string, id: string): string => `${file}.${id.slice(0, 8)}.tmp`;

/** Take back what a founding wrote, and its note last. What does not go now stays noted for the next time. */
function takeBack(env: Env, id: string, half: Half, known: KnownTree[]): void {
  let left = false;
  const go = (fn: () => void): void => {
    try {
      fn();
    } catch {
      left = true;
    }
  };
  go(() => removeKey(env, half.tree));
  if (half.token) for (const file of [tokenFile(env, id), `${tokenFile(env, id)}.tmp`]) go(() => removeRetrying(file));
  // an image another research took up meanwhile is its own by now
  const named = new Set(half.images.length ? known.flatMap((t) => [...sharedFilesOf(t.root).keys()]) : []);
  for (const rel of half.images) {
    if (!IMAGE.test(rel)) continue;
    const file = inShared(half.shared, rel);
    go(() => removeRetrying(coming(file, id)));
    if (named.has(rel)) continue;
    go(() => removeRetrying(file));
    for (const dir of [path.dirname(file), path.dirname(path.dirname(file))])
      try {
        fs.rmdirSync(dir);
      } catch {
        break; // something else is in it, or it was never made
      }
  }
  if (path.basename(half.stage).startsWith(STAGE)) go(() => fs.rmSync(half.stage, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }));
  if (!left) go(() => removeRetrying(halfFile(env, id)));
}

/** What a research keeps of the hand-over it is of; none: it is no small research, or cannot be read. */
function keptOf(root: string): FoundHandover | undefined {
  try {
    return (JSON.parse(fs.readFileSync(path.join(root, "strom.json"), "utf8")) as TreeConfig).handover;
  } catch {
    return undefined;
  }
}

/** The research of this hand-over among the known ones. */
function researchOf(id: string, known: KnownTree[]): KnownTree | undefined {
  return known.find((t) => keptOf(t.root)?.id === id);
}

/** Take back what openings ended by force left (no opening runs: under the lock of foundTask). */
function clearHalfFound(env: Env, known: KnownTree[]): void {
  for (const name of fs.readdirSync(handoversDir(env))) {
    if (!name.endsWith(HALF)) continue;
    const id = name.slice(0, -HALF.length);
    const half = readJsonIfExists<Half>(halfFile(env, id));
    if (!half) continue;
    // ended after its last step: the research is in place, only the note stayed
    const all = [...known, ...knownTreesIn(path.dirname(half.stage))];
    if (researchOf(id, all)) removeRetrying(halfFile(env, id));
    else takeBack(env, id, half, all);
  }
}

/**
 * After an opening ended by force: what it left is taken back, and the research of that hand-over given, where it was in
 * place by then. `later`: another opening runs now.
 */
export function settleFound(env: Env, known: () => KnownTree[], id: string): KnownTree | "none" | "later" {
  if (!fs.existsSync(handoversDir(env))) return "none";
  try {
    return withLock(path.join(handoversDir(env), "open.lock"), { owner: "strom unpack", waitMs: 0 }, () => {
      clearHalfFound(env, known());
      return researchOf(id, known()) ?? "none";
    });
  } catch (e) {
    if (e instanceof StromError && e.exitCode === EXIT.locked) return "later";
    throw e;
  }
}

// ------------------------------------------------------------------------------------------------------------ its names

/** Windows opens no path over 260 characters: the folder, a note's path in it and what git keeps there stay under. */
const NAME_MAX = 48;
const NOTE_MAX = 90;

/** What the small research is called: the number and the words of its task; of several the first one's, and how many more. */
export const foundName = (m: Pick<TaskPackManifest, "task" | "title" | "tasks">): string => clipText(oneLineName(`${handedName(m)} ${m.title}`, 500), NAME_MAX).text;

/** Files an agent reads as its instructions wherever they lie: a note of a package is never one. */
const INSTRUCTIONS = /^(?:agents|claude|gemini|grok|opencode|copilot-instructions|skill)(?:\.[^/]*)?\.(?:md|txt)$/iu;

/** Longer than a path or one name in it may be: Windows counts UTF-16 units of the whole, Linux 255 bytes of a name. */
const tooLong = (at: string): boolean => at.length > NOTE_MAX || at.split("/").some((p) => Buffer.byteLength(p) > 240);

/** The notes under names this computer takes: short enough, no two one file to a disk that takes a for A. */
export function noteFiles(notes: readonly { name: string; text: string }[]): { name: string; text: string }[] {
  const taken = new Set<string>();
  const key = (s: string) => s.normalize("NFC").toLowerCase();
  /** Another note's file, or a folder of one. */
  const clash = (at: string) => {
    const k = key(at);
    return [...taken].some((t) => t === k || t.startsWith(`${k}/`) || k.startsWith(`${t}/`));
  };
  return notes.map(({ name, text }) => {
    const slash = name.lastIndexOf("/") + 1;
    const dir = slash <= NOTE_MAX / 2 ? name.slice(0, slash) : "";
    const file = INSTRUCTIONS.test(name.slice(slash)) ? `note ${name.slice(slash)}` : name.slice(slash);
    const ext = path.posix.extname(file);
    let at = name.slice(0, slash) + file;
    for (let n = 1; tooLong(at) || clash(at); n++) {
      const end = `${n > 1 ? ` (${n})` : ""}${ext}`;
      // its folder may be the file of another note: then without it
      const into = n > 20 ? "" : dir;
      let stem: string;
      let max = NOTE_MAX - into.length - end.length;
      do stem = oneLineName(file.slice(0, -ext.length), max--).replace(/[. ]+$/u, "");
      while (tooLong(into + stem + end));
      at = into + (stem || "note") + end;
    }
    taken.add(key(at));
    return { name: at, text };
  });
}

// ------------------------------------------------------------------------------------------------------------ the whole

/** The commit the records of the package came in with: what is sent back is what differs from it. */
export function foundCommit(tree: Tree): string | undefined {
  const task = tree.config.handover?.task;
  if (!task) return undefined;
  const r = git.runGit(tree.root, ["log", "--diff-filter=A", "--format=%H", "--", `data/${RECORD_TYPES.task.dir}/${task}.json`]);
  return r.status === 0 ? r.stdout.trim().split("\n").at(-1) || undefined : undefined;
}

/** A research this very task was handed over from. */
function handedFrom(id: string, task: string, known: KnownTree[]): KnownTree | undefined {
  return known.find((t) => {
    try {
      const r = JSON.parse(fs.readFileSync(path.join(t.root, "data", RECORD_TYPES.task.dir, `${task}.json`), "utf8")) as Task;
      return !!r.handovers?.some((h) => h.id === id);
    } catch {
      return false;
    }
  });
}

/**
 * The research a package was opened into before, on this computer; none: it was not. A package handed over from a
 * research of this computer is refused.
 */
export function openedBefore(pack: OpenedPack, known: KnownTree[]): KnownTree | undefined {
  const m = pack.manifest;
  const was = researchOf(m.handover.id, known);
  if (was) return was;
  const own = handedFrom(m.handover.id, m.task, known);
  if (own)
    throw new UsageError(`${m.task} is of this very research (${own.name}): it was handed over from here — nothing was opened`, {
      hint: `its result comes back into it; to go on with it here: strom task hand ${m.task} --back`,
      code: "taskpack.own",
      params: { task: m.task, name: own.name },
    });
  return undefined;
}

/** What is kept of the package in the research: nothing that proves a result, only what the way back and the brief need. */
function handoverKept(pack: OpenedPack): FoundHandover {
  const m = pack.manifest;
  // somebody else's word: one line, as long as a name may be
  const from = oneLineName(m.from ?? "", FROM_NAME_MAX);
  const sent: Record<string, string> = {};
  for (const r of pack.records) {
    const was = pack.sent.get(r.id);
    if (was && was !== crypto.createHash("sha256").update(stringifyCanonical(settledRecord(r))).digest("hex")) sent[r.id] = was;
  }
  return {
    id: m.handover.id, task: m.task, for: m.handover.for, protected: m.handover.protected, pack: m.records.sha256, accepts: m.accepts,
    stubs: m.stubs, hidden: m.hidden,
    ...(Object.keys(sent).length ? { sent } : {}),
    ...(pack.leftOut.length ? { leftOut: pack.leftOut } : {}),
    ...(pack.task.answers?.length ? { answers: pack.task.answers.length } : {}),
    ...(m.tasks ? { tasks: pack.tasks.map((t) => ({ id: t.id, ...(t.answers?.length ? { answers: t.answers.length } : {}) })) } : {}),
    ...(from ? { from } : {}), ...(Number.isNaN(Date.parse(m.created)) ? {} : { since: m.created }),
  };
}

/** Ctrl+C in the middle is heard once the step is over: strom ends with everything in place, or with nothing. */
function whileHeld<T>(fn: () => T): T {
  const signals: NodeJS.Signals[] = process.platform === "win32" ? ["SIGINT"] : ["SIGINT", "SIGTERM", "SIGHUP"];
  const later = () => undefined;
  for (const s of signals) process.on(s, later);
  try {
    return fn();
  } finally {
    for (const s of signals) process.off(s, later);
  }
}

/**
 * Put the research of a package in place (the person's own act; the caller asked). The one opened from it before is
 * given back as it is. A package handed over from a research of this computer is refused.
 */
export function foundTask(pack: OpenedPack, o: FoundOptions): FoundTask {
  const { env, shared, treesDir } = o;
  const m = pack.manifest;
  const id = m.handover.id;
  const at = o.at ?? (() => undefined);
  fs.mkdirSync(handoversDir(env), { recursive: true, mode: 0o700 });
  return withLock(path.join(handoversDir(env), "open.lock"), { owner: "strom unpack", waitMs: 60_000 }, () => whileHeld(() => {
    const known = o.known();
    clearHalfFound(env, known);
    const done = (root: string, name: string, more: Partial<FoundTask> = {}): FoundTask =>
      ({ root, name, task: m.task, ...(m.tasks ? { tasks: m.tasks.map((t) => t.id) } : {}), already: false, images: 0, imagesHad: 0, notes: 0, leftOut: pack.leftOut, ...more });
    const was = openedBefore(pack, known);
    const token = handoverToken(env, id);
    if (was) {
      // the research came here from another computer (strom pack): its package proves the results written here too
      if (token === undefined && keptOf(was.root)?.pack === m.records.sha256) writePrivate(tokenFile(env, id), { task: m.task, token: m.handover.token });
      return done(was.root, was.name, { already: true });
    }
    if (token !== undefined && token !== m.handover.token) throw badPack(TASK_PACK_MANIFEST, `${TASK_PACK_MANIFEST}: not the hand-over that was opened here before`);

    fs.mkdirSync(treesDir, { recursive: true });
    const files = [...new Map(pack.files.map((f) => [f.name, f])).values()].map((f) => {
      const file = sharedMediaPath(shared, f.sha, f.ext);
      return { f, file, rel: path.relative(shared, file).split(path.sep).join("/") };
    });
    const missing = files.filter((x) => !fs.existsSync(x.file));
    const half: Half = { stage: path.join(treesDir, `${STAGE}${id.slice(0, 8)}`), tree: crypto.randomUUID(), shared, images: missing.map((x) => x.rel), token: token === undefined };
    // the hooks of the person hear of what a research finds, not of its founding (and none starts in a folder that moves)
    const told = Tree.onCommit;
    Tree.onCommit = undefined;
    let moved: string | undefined;
    try {
      writeJson(halfFile(env, id), half);
      at("noted");
      for (const { f, file } of missing) {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        const tmp = coming(file, id);
        writeInto(tmp, pack.read(f));
        if (fs.existsSync(file)) fs.rmSync(tmp, { force: true });
        else renameRetrying(tmp, file);
        at("image");
      }
      // one folder deeper than a research among the trees
      fs.rmSync(half.stage, { recursive: true, force: true });
      const inside = path.join(half.stage, "r");
      const name = foundName(m);
      const tree = Tree.create(inside, name, m.lang, env, { id: half.tree });
      at("created");
      const notes = noteFiles(pack.notes);
      tree.withTreeLock(() => {
        // whatever is found here has a number of its own, above every one of the research it came from
        writeJson(path.join(tree.dataDir, "_counters.json"), Object.fromEntries(Object.values(ALL_PREFIXES).map((p) => [p, m.ids.from - 1])));
        tree.putMany(pack.records, [], { op: "task.open", targets: pack.tasks.map((t) => t.id), summary: `${handedName(m)} opened from the package of ${m.tasks ? "tasks" : "a task"} handed over` }, (c) => void (c.handover = handoverKept(pack)), { whole: true });
        for (const n of notes) {
          const file = path.join(inside, "notes", ...n.name.split("/"));
          fs.mkdirSync(path.dirname(file), { recursive: true });
          writeInto(file, n.text);
        }
        at("written");
        tree.commit(`${m.tasks ? "Tasks" : "Task"} ${handedName(m)} handed over: ${pack.records.length} records`);
      });
      const wrong = verifyFull(tree).findings.find((f) => f.level === "error");
      if (wrong) throw new StromError(`the research of ${m.task} did not come out whole (${wrong.message}) — nothing of it was kept`, { hint: "the same again; if it stays: strom doctor", code: "taskpack.broken", params: { task: m.task } });
      at("committed");
      if (half.token) writePrivate(tokenFile(env, id), { task: m.task, token: m.handover.token });
      at("token");
      const root = freeRoot(treesDir, name);
      renameRetrying(inside, root);
      moved = root;
      at("moved");
      return done(root, name, { images: missing.length, imagesHad: files.length - missing.length, notes: notes.length });
    } catch (e) {
      // in place already: what failed after it changes nothing of the research
      if (!moved) takeBack(env, id, half, o.known());
      throw e;
    } finally {
      Tree.onCommit = told;
      if (moved)
        try {
          fs.rmSync(half.stage, { recursive: true, force: true });
          removeRetrying(halfFile(env, id));
        } catch {
          // the next opening tidies it
        }
    }
  }));
}
