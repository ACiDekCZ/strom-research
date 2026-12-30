// What strom keeps on this computer alone of the tasks handed over through the Strom app (spec 201 U1–U3): under
// .strom/handover/ of the research, outside its history, a backup and a package of it.
//
//   tickets/<nonce>.json  a request of the paired app the bridge opened, for the one strom that carries it out; one of a
//                         device of the home network the gateway opened, for the bridge
//   asks/<sha>.json       what an action was answered, by the app's `ask` (24 hours): asked again it is not done again
//   jobs/<job>.json       a file being made (core/handjobs.ts)
//   files/<handover>.json where the file of a hand-over was written, for "show the file"
//   read.json             the texts the person read through before a task went (a help, never a condition)
//
// Everything but read.json is signed with the research's seal key: an agent working in the research can write into
// .strom, but has no key — a ticket, a path or an answer it made up is none.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { EXIT, StromError } from "./errors.ts";
import { canonicalize, readJsonIfExists, writeJson } from "./json.ts";
import { configDir, type Env } from "./paths.ts";
import { sha256, signRecord, verifyRecord } from "./seal.ts";
import { writeInto } from "./inside.ts";

/** What of a tree is needed: its folder and its key. */
export interface Keyed {
  root: string;
  key: Buffer | undefined;
}

const HOUR = 3_600_000;
/** How long the one strom a ticket is for has to begin. */
export const TICKET_MS = 60_000;
/** How long an answer is given again to the same `ask`. */
export const ASK_MS = 24 * HOUR;

export const handoverDir = (root: string): string => path.join(root, ".strom", "handover");

/** A record as it was signed; one that is not there, cut off, or of another hand: none. */
export function readSigned<T>(tree: Keyed, kind: string, file: string): T | undefined {
  if (!tree.key) return undefined;
  try {
    const got = readJsonIfExists<{ kept?: T; sig?: unknown }>(file);
    return got?.kept && verifyRecord(tree.key, kind, got.kept, got.sig) ? got.kept : undefined;
  } catch {
    return undefined;
  }
}

export function writeSigned(tree: Keyed, kind: string, file: string, kept: object): void {
  if (!tree.key) throw new StromError("the research has no seal key on this computer: nothing of it is handed over from here", { hint: "strom doctor", code: "handover.no-key" });
  fs.mkdirSync(path.dirname(file), { recursive: true });
  writeJson(file, { kept, sig: signRecord(tree.key, kind, kept) });
}

/** The files of a folder there, oldest first. */
function agedIn(dir: string): { file: string; at: number }[] {
  try {
    return fs
      .readdirSync(dir)
      .map((n) => ({ file: path.join(dir, n), at: fs.statSync(path.join(dir, n), { throwIfNoEntry: false })?.mtimeMs ?? 0 }))
      .sort((a, b) => a.at - b.at);
  } catch {
    return [];
  }
}

export function forget(file: string): void {
  try {
    fs.rmSync(file, { force: true });
  } catch {
    // forgotten next time
  }
}

/** Files of a folder older than `ms`, and any past the last `most`, forgotten. */
export function forgetOld(dir: string, ms: number, nowMs = Date.now(), most = 500): void {
  const all = agedIn(dir);
  all.forEach((f, i) => (nowMs - f.at > ms || all.length - i > most) && forget(f.file));
}

// ---------------------------------------------------------------------------------------------------- the ticket

interface Ticket {
  nonce: string;
  act: string;
  until: number;
  request: Record<string, unknown>;
}
const TICKET = "handover-ticket";
const NONCE = /^[0-9a-f]{32}$/;
/** What a ticket of the gateway's is for: a person's action on a device of the home network, whole in the ticket. */
export const DEVICE_TICKET = "device";
/** The header the gateway names it to the bridge by. */
export const TICKET_HEADER = "x-strom-ticket";
/** The variable a ticket goes to its strom by. */
export const TICKET_ENV = "STROM_HANDOVER_TICKET";

const ticketFile = (root: string, nonce: string) => path.join(handoverDir(root), "tickets", `${nonce}.json`);
/** Tickets taken, in the person's settings: where no agent working in the research writes. */
const usedDir = (env: Env) => path.join(configDir(env), "handovers", "used");

/** A request of the person in the paired app, for one strom, one action, once, within a minute. Issued by whoever opened the sealed request: the bridge (the app paired here), or the gateway for a device of the home network, which hands it to the bridge (core/live-here.ts). */
export function issueTicket(tree: Keyed, act: string, request: Record<string, unknown>, nowMs = Date.now()): string {
  const nonce = crypto.randomBytes(16).toString("hex");
  forgetOld(path.dirname(ticketFile(tree.root, nonce)), 10 * TICKET_MS, nowMs);
  writeSigned(tree, TICKET, ticketFile(tree.root, nonce), { nonce, act, until: nowMs + TICKET_MS, request } satisfies Ticket);
  return nonce;
}

/** The request a ticket is of, the ticket used up; none is valid without it (exit code 4, as for an agent). */
export function takeTicket(tree: Keyed, env: Env, act: string, nowMs = Date.now()): Record<string, unknown> {
  const no = () => new StromError("this is done by the person in the Strom app paired on this computer, or in the terminal: strom task hand", { hint: "strom task hand", code: "handover.person", exitCode: EXIT.needsConsent });
  const nonce = env[TICKET_ENV] ?? "";
  if (!NONCE.test(nonce)) throw no();
  const file = ticketFile(tree.root, nonce);
  const t = readSigned<Ticket>(tree, TICKET, file);
  forget(file);
  if (!t || t.nonce !== nonce || t.act !== act || !(t.until >= nowMs && t.until <= nowMs + 2 * TICKET_MS)) throw no();
  const used = usedDir(env);
  forgetOld(used, HOUR, nowMs);
  try {
    fs.mkdirSync(used, { recursive: true, mode: 0o700 });
    writeInto(path.join(used, nonce), "", { flag: "wx", mode: 0o600 });
  } catch {
    throw no();
  }
  return t.request;
}

// ------------------------------------------------------------------------------------------------- asked again

export interface Answered {
  ask: string;
  /** The action and its request, by their hash: another one under the same `ask` is no repetition. */
  what: string;
  at: number;
  status: number;
  body: Record<string, unknown>;
}
const ASK = "handover-ask";
const askFile = (root: string, ask: string) => path.join(handoverDir(root), "asks", `${sha256(ask).slice(0, 32)}.json`);

/** What is asked, by its hash: the action and the request without its `ask`. */
export function askedWhat(act: string, request: Record<string, unknown>): string {
  const { ask: _a, ...rest } = request;
  return sha256(JSON.stringify([act, canonicalize(rest)]));
}

/** What was answered to this `ask` within the last day. */
export function answeredBefore(tree: Keyed, ask: string, nowMs = Date.now()): Answered | undefined {
  const a = readSigned<Answered>(tree, ASK, askFile(tree.root, ask));
  return a?.ask === ask && nowMs - a.at < ASK_MS && a.at <= nowMs + HOUR ? a : undefined;
}

/** An action done: its answer kept for the same `ask` again. A refusal is not: nothing happened, next time it is judged anew. */
export function keepAnswer(tree: Keyed, a: Answered): void {
  forgetOld(path.join(handoverDir(tree.root), "asks"), ASK_MS, a.at);
  writeSigned(tree, ASK, askFile(tree.root, a.ask), a);
}

// ------------------------------------------------------------------------------------------------- where a file is

const FILE = "handover-file";
const ID = /^[A-Za-z0-9][\w-]{0,63}$/;
const fileFile = (root: string, handover: string) => path.join(handoverDir(root), "files", `${handover}.json`);

/** Where the file of a hand-over was written on this computer. Without a key: not kept, nothing depends on it. */
export function keepFile(tree: Keyed, handover: string, file: string): void {
  if (tree.key) writeSigned(tree, FILE, fileFile(tree.root, handover), { handover, file });
}

/** The file of a hand-over where it was written; none: it is not there (moved, deleted, made on another computer). */
export function keptFile(tree: Keyed, handover: string): string | undefined {
  if (!ID.test(handover)) return undefined;
  const k = readSigned<{ handover: string; file: string }>(tree, FILE, fileFile(tree.root, handover));
  return k?.handover === handover && fs.statSync(k.file, { throwIfNoEntry: false })?.isFile() ? k.file : undefined;
}

// ------------------------------------------------------------------------------------------------- texts read

const READ_MOST = 20_000;
const readFile = (root: string) => path.join(handoverDir(root), "read.json");

/** The keys of the texts read (core/handapp.ts textKey). */
export function textsRead(root: string): Set<string> {
  try {
    const keys = readJsonIfExists<{ keys?: unknown }>(readFile(root))?.keys;
    return new Set(Array.isArray(keys) ? keys.filter((k): k is string => typeof k === "string") : []);
  } catch {
    return new Set();
  }
}

export function markRead(root: string, keys: readonly string[]): Set<string> {
  const all = textsRead(root);
  // the last read stay when there are too many
  for (const k of keys) all.delete(k), all.add(k);
  const kept = [...all].slice(-READ_MOST);
  fs.mkdirSync(handoverDir(root), { recursive: true });
  writeJson(readFile(root), { keys: kept });
  return new Set(kept);
}
