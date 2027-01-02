// A file of somebody else's put aside for the Strom app (spec 201 U1: PUT and GET handover/files/<sha256>): a task to
// open, or the result of one handed over. It lies beside the shared images (handover-in/), for the person's account
// alone, never in git nor in a backup; one nobody used for a day goes. Nothing of it is written into a research here:
// it is read whole and checked by the same code that takes it in, and said in the app's words.

import crypto from "node:crypto";
import fs from "node:fs";
import type http from "node:http";
import path from "node:path";
import { StromError } from "./errors.ts";
import { fileSha256 } from "./media.ts";
import { freeBytes, ORIGINAL_RESERVE } from "./originals.ts";
import { readJsonIfExists, renameRetrying, writeJson } from "./json.ts";
import type { Person, Task } from "./model.ts";
import { readEntry, readZip } from "./zip.ts";
import { namedOnly } from "./taskcut.ts";
import { openedBefore } from "./taskfound.ts";
import { asRefusal, badPack, readTaskPack } from "./taskopen.ts";
import { TASK_PACK_LIMITS, TASK_PACK_MANIFEST, TASK_PACK_ZIP, TASK_RESULT_KIND } from "./taskpack.ts";
import { handedOver, openResult } from "./taskresultin.ts";
import { oneLineName } from "./text.ts";
import type { KnownTree, Tree } from "./tree.ts";
import { streamInto, writeInto } from "./inside.ts";

export const HAND_IN = "handover-in";
export const FILE_SHA = /^[0-9a-f]{64}$/;
/** The package's own limit is of what is in it; the ZIP around it is a little larger. */
export const handInMax = (): number => TASK_PACK_LIMITS.total + 16 * 1024 * 1024;
const KEEP_MS = 24 * 3_600_000;

export const handInFile = (shared: string, sha: string): string => path.join(shared, HAND_IN, `${sha}.zip`);
const nameFile = (shared: string, sha: string): string => path.join(shared, HAND_IN, `${sha}.json`);

/** A file put aside, as long as it is there; asked about, it stays another day. */
export function putAside(shared: string, sha: string): string | undefined {
  const file = handInFile(shared, sha);
  if (!FILE_SHA.test(sha) || !fs.lstatSync(file, { throwIfNoEntry: false })?.isFile()) return undefined;
  try {
    fs.utimesSync(file, new Date(), new Date());
  } catch {
    // its day counts from before
  }
  return file;
}

/** What lies beside a file: its name as it came, and till when a research needs it (by its id, core/handleft.ts). */
interface Beside {
  name?: unknown;
  keep?: Record<string, number>;
}
const besideOf = (shared: string, sha: string): Beside => {
  try {
    const b = readJsonIfExists<Beside>(nameFile(shared, sha));
    return b && typeof b === "object" ? b : {};
  } catch {
    return {};
  }
};

/** The files one research needs longer than a day, each till its time; what it needed before and does not now is as any other. */
export function keepHandIn(shared: string, tree: string, needs: ReadonlyMap<string, number>): void {
  let names: string[];
  try {
    names = fs.readdirSync(path.join(shared, HAND_IN));
  } catch {
    return;
  }
  for (const n of names) {
    const sha = n.slice(0, 64);
    if (n !== `${sha}.zip` || !FILE_SHA.test(sha)) continue;
    const beside = besideOf(shared, sha);
    const till = needs.get(sha);
    if (beside.keep?.[tree] === till) continue;
    const { [tree]: _was, ...others } = beside.keep ?? {};
    const keep = till === undefined ? others : { ...others, [tree]: till };
    const { keep: _k, ...rest } = beside;
    try {
      writeJson(nameFile(shared, sha), { ...rest, ...(Object.keys(keep).length ? { keep } : {}) });
    } catch {
      // held by another program: the next time (once an hour)
    }
  }
}

/** What nobody used for a day and no research needs, and what came only in part: gone. How many. */
export function cleanHandIn(shared: string, nowMs = Date.now()): number {
  const dir = path.join(shared, HAND_IN);
  let names: string[];
  try {
    names = fs.readdirSync(dir);
  } catch {
    return 0;
  }
  let gone = 0;
  for (const n of names) {
    if (!/^[0-9a-f]{64}(?:\.zip|-[0-9a-f]{8}\.part)$/.test(n)) continue;
    try {
      const s = fs.lstatSync(path.join(dir, n));
      if (!s.isFile() || nowMs - s.mtimeMs < KEEP_MS) continue;
      if (n.endsWith(".zip") && Object.values(besideOf(shared, n.slice(0, 64)).keep ?? {}).some((till) => till > nowMs)) continue;
      fs.rmSync(path.join(dir, n), { force: true });
      if (n.endsWith(".zip")) fs.rmSync(nameFile(shared, n.slice(0, 64)), { force: true });
      gone++;
    } catch {
      // gone meanwhile, or held by another program: the next time
    }
  }
  return gone;
}

export type PutSaid = { status: 200 | 201; bytes: number } | { status: 400 | 413 | 500 | 507; code: string; why: string; params?: Record<string, unknown> };

/** Take a file in as it comes, its hash counted on the way; there only whole and only as the one its address names. */
export function putFile(req: http.IncomingMessage, shared: string, sha: string, name: string, done: (said: PutSaid) => void): void {
  let said = false;
  const say = (s: PutSaid) => {
    if (said) return;
    said = true;
    done(s);
  };
  const refuse = (s: PutSaid) => (req.resume(), say(s));
  const there = putAside(shared, sha);
  if (there) return refuse({ status: 200, bytes: fs.statSync(there).size });
  const over: PutSaid = { status: 400, code: "handover.over", why: `the file is larger than a package may be (${handInMax()} bytes)`, params: { max: handInMax() } };
  const length = Number(req.headers["content-length"] ?? NaN);
  if (length > handInMax()) return refuse(over);
  const dir = path.join(shared, HAND_IN);
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const free = freeBytes(dir);
  const need = (Number.isFinite(length) ? length : 0) + ORIGINAL_RESERVE;
  if (free !== undefined && free < need) return refuse({ status: 507, code: "disk.full", why: `no room on the disk: ${need} bytes needed, ${free} free`, params: { need, free } });
  const part = path.join(dir, `${sha}-${crypto.randomBytes(4).toString("hex")}.part`);
  const out = streamInto(part, { mode: 0o600 });
  const hash = crypto.createHash("sha256");
  let size = 0;
  let ended = false;
  const drop = () => {
    ended = true;
    // (a stream's file is taken away once it is closed: Windows holds it till then)
    out.once("close", () => fs.rm(part, { force: true }, () => {}));
    out.destroy();
  };
  req.on("data", (c: Buffer) => {
    if (ended) return;
    size += c.length;
    if (size > handInMax()) {
      drop();
      return refuse(over);
    }
    hash.update(c);
    if (!out.write(c)) {
      req.pause();
      out.once("drain", () => req.resume());
    }
  });
  const cut = () => {
    if (!ended) drop();
  };
  req.on("aborted", cut);
  req.on("error", cut);
  out.on("error", (e: NodeJS.ErrnoException) => {
    ended = true;
    fs.rm(part, { force: true }, () => {});
    refuse(e.code === "ENOSPC" ? { status: 507, code: "disk.full", why: e.message } : { status: 500, code: "handover.failed", why: e.message });
  });
  req.on("end", () => {
    if (ended) return;
    out.end(() => {
      try {
        if (hash.digest("hex") !== sha) {
          fs.rmSync(part, { force: true });
          return say({ status: 400, code: "handover.broken", why: "the file did not come whole: its SHA-256 is not the one of its address", params: { sha } });
        }
        writeInto(nameFile(shared, sha), JSON.stringify({ name }), { mode: 0o600 });
        renameRetrying(part, handInFile(shared, sha));
        say({ status: 201, bytes: size });
      } catch (e) {
        fs.rmSync(part, { force: true });
        say({ status: 500, code: "handover.failed", why: e instanceof Error ? e.message : String(e) });
      }
    });
  });
}

/** The name a file came under, as one line; a name of its own where none was said. */
export const cameAs = (raw: string | undefined, sha: string): string => oneLineName(raw ?? "", 200) || `${sha.slice(0, 8)}.zip`;

const SAID: Record<string, string> = {
  "taskpack.broken": "handover.broken", "taskpack.bad": "handover.broken", "task.accept-bad": "handover.broken", "task.accept-pack": "handover.broken",
  "taskpack.over": "handover.over", "task.accept-over": "handover.over",
  "taskpack.newer": "handover.newer", "task.accept-newer": "handover.newer",
  "taskpack.own": "handover.own", "task.accept-other": "handover.other-research", "task.accept-unknown": "handover.other-research", "task.accept-token": "handover.not-ours",
};

/** What the terminal refuses a file by, in the app's fewer codes. */
export function fileRefusal(e: unknown): unknown {
  const code = e instanceof StromError && e.code ? SAID[e.code] : undefined;
  if (!code) return e;
  const { message, hint, params, details } = e as StromError;
  // `needs`: the strom it is of (the app says which one opens it)
  const more = code === "handover.newer" && params?.strom ? { ...params, needs: params.strom } : params;
  return new StromError(message, { code, ...(hint ? { hint } : {}), ...(more ? { params: more } : {}), ...(details ? { details } : {}) });
}

/** `words`: the person's own instruction, else why the task is asked for (the file's own limits hold: 2000 characters at most). */
const taskSaid = (t: Task) => {
  const words = (t.instruction?.text ?? t.why).trim();
  return { id: t.id, what: t.what, ...(words ? { words } : {}) };
};

/** Known by a name, a sex, a birth and a death alone. */
const byNameOnly = (p: Person): boolean => {
  const { created: _c, updated: _u, ...was } = p;
  const { created: _d, updated: _v, ...bare } = namedOnly(p);
  const told = (x: object) => JSON.stringify(Object.entries(x).filter(([k]) => k !== "events").sort(([a], [b]) => (a < b ? -1 : 1)));
  return told(was) === told(bare) && p.events.length === bare.events.length && p.events.every((e) => !e.citations.length && !e.participants?.length);
};

export const fileGone = (): StromError => new StromError("the file is not here any more", { code: "handover.file-gone", hint: "choose it again" });

/**
 * A file put aside, still the one that was: the folder is the person's account's, an agent's too, and what is not what
 * was put aside is nobody's file, to be sent anew.
 */
export function wholeAside(shared: string, sha: string): string | undefined {
  const file = putAside(shared, sha);
  if (!file || fileSha256(file) === sha) return file;
  fs.rmSync(file, { force: true });
  return undefined;
}

/** GET handover/files/<sha256>: what is in the file, checked whole; nothing written. */
export function fileSaid(tree: Tree, known: KnownTree[], shared: string, sha: string): Record<string, unknown> {
  const file = wholeAside(shared, sha);
  if (!file) throw fileGone();
  const { name } = besideOf(shared, sha);
  const base = { file: sha, name: cameAs(typeof name === "string" ? name : undefined, sha), bytes: fs.statSync(file).size };
  try {
    return kindOf(file) === TASK_RESULT_KIND ? { ...base, ...resultSaid(tree, known, file) } : { ...base, ...packSaid(known, file) };
  } catch (e) {
    throw fileRefusal(e);
  }
}

/** Which of the two it says it is; what is wrong with it is said by who reads it. */
function kindOf(file: string): unknown {
  try {
    const e = readZip(file, TASK_PACK_ZIP).find((x) => x.name === TASK_PACK_MANIFEST);
    if (!e) throw badPack(TASK_PACK_MANIFEST, "no manifest");
    if (e.size > TASK_PACK_LIMITS.manifest) return undefined;
    return (JSON.parse(readEntry(file, e).toString("utf8")) as { kind?: unknown } | null)?.kind;
  } catch (e) {
    throw asRefusal(e, path.basename(file));
  }
}

function packSaid(known: KnownTree[], file: string): Record<string, unknown> {
  const pack = readTaskPack(file);
  const m = pack.manifest;
  const opened = openedBefore(pack, known);
  const hidden = new Set(m.hidden);
  // whole went whom the tasks are about and their nearest (core/taskcut.ts), even one the research there knows little of
  const about = new Set(pack.tasks.flatMap((t) => t.subject));
  const near = new Set(about);
  for (const f of pack.records) {
    if (f.type !== "family") continue;
    const all = [...f.partners, ...f.children.map((c) => c.person)];
    if (all.some((id) => about.has(id))) all.forEach((id) => near.add(id));
  }
  const stubs = new Set(m.stubs);
  const people = pack.records.filter((r): r is Person => r.type === "person" && !hidden.has(r.id));
  const named = people.filter((p) => stubs.has(p.id) || (!near.has(p.id) && byNameOnly(p))).length;
  return {
    kind: "task", ...(m.from ? { from: m.from } : {}), since: m.created.slice(0, 10), tasks: pack.tasks.map(taskSaid),
    counts: { full: people.length - named, named, sources: pack.records.filter((r) => r.type === "source").length, scans: pack.files.length },
    leftOut: pack.leftOut.length, ...(opened ? { opened: { id: opened.id, name: opened.name } } : {}),
  };
}

function resultSaid(tree: Tree, known: KnownTree[], file: string): Record<string, unknown> {
  const { manifest: m } = openResult(file);
  const said = { kind: "result", since: m.created.slice(0, 10), leftOut: m.leftOut?.length ?? 0 };
  try {
    const { task, tasks } = handedOver(tree, m, known);
    return { ...said, tasks: (tasks ?? [task]).map(taskSaid), research: { id: tree.config.id, name: tree.config.name, here: true } };
  } catch (e) {
    // of another research on this computer: which, so that the app can go there
    const other = e instanceof StromError && e.code === "task.accept-other" ? known.find((k) => k.root !== tree.root && k.name === e.params?.name) : undefined;
    if (!other) throw e;
    const tasks = (m.tasks?.map((t) => t.id) ?? [m.task]).map((id) => {
      const task = readJsonIfExists<Task>(path.join(other.root, "data", "tasks", `${id}.json`));
      return task ? taskSaid(task) : { id, what: id };
    });
    return { ...said, tasks, research: { id: other.id, name: other.name, here: false } };
  }
}
