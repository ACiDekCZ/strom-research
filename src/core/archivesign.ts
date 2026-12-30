// The request to sign for an archive (spec 206 V4): the Strom app asks, the person answers in the research's own window.
//
//   archive-sign.json  { req, key, host, tree, terms, state, asked, at, opened?, requeued? } — one for this computer, beside
//                      archives.json and written under its lock
//
// A request is no consent: it opens nothing, and nobody is asked by it — the window the person opens from the app asks,
// and only while the request waits. Its states:
//
//   waiting     asked in the app; `opened` once a window showed the question
//   signed      the person's yes there — the signature written first, then this
//   declined    their no, the window closed, or an archive that cannot be signed for any more
//   cancelled   called off in the app, or another request came after it
//   timeout     nobody answered within ten minutes of being asked
//   not-opened  no window showed it within two minutes
//
// The two times are reckoned at each read (nobody writes them): the bridge and the window ask the same function. A state
// that ended never changes. THE ONE PLACE A SIGNATURE IS WRITTEN is writeSigned below: called by the window with the
// person's answer, refused to an agent, to anything the bridge runs and to a request that waits no more.

import crypto from "node:crypto";
import path from "node:path";
import { readJsonIfExists, writeJson } from "./json.ts";
import { REQ } from "./links.ts";
import { clearBlock, readHostState, REFUSED_FOREVER } from "./net.ts";
import { configDir, type Env } from "./paths.ts";
import { SIGN_COVERS, signBasis } from "./signed.ts";
import { dropPending, KeptChanged, keptOf, knownTerms, loadArchives, withArchives, type ArchivesStore } from "./terms.ts";
import { agentInAncestry, ancestryUnread, settingsTrust } from "./trust.ts";
import { isAgent } from "./which.ts";

export const SIGN_STATES = ["waiting", "signed", "declined", "cancelled", "timeout", "not-opened"] as const;
export type SignStep = (typeof SIGN_STATES)[number];

export interface SignAsk {
  req: string;
  /** The archive's key as the bridge gives it, and one of its hosts. */
  key: string;
  host: string;
  /** The research it was asked in. */
  tree: string;
  /** The print of what the archive says as the person read it (core/signed.ts termsPrint). */
  terms: string;
  state: SignStep;
  asked: string;
  /** When it came to its state. */
  at: string;
  opened?: string;
  /** Signed: how many tasks that waited for a person there went to the agent (core/signedwait.ts) — none yet: they follow just now. */
  requeued?: number;
}

/** How long a request waits for an answer, how long for a window to show it, and how long its end is said. */
export const SIGN_ANSWER_MS = 10 * 60_000;
export const SIGN_OPEN_MS = 2 * 60_000;
export const SIGN_SAID_MS = 60 * 60_000;
/** A request of a clock a little ahead still waits; one of later than that is over. */
const CLOCK_AHEAD_MS = 60_000;

export { REQ };

export const signFile = (env: Env): string => path.join(configDir(env), "archive-sign.json");

const text = (v: unknown): v is string => typeof v === "string" && !!v && v.length <= 300;
const day = (v: unknown): v is string => text(v) && Number.isFinite(Date.parse(v));
const iso = (ms: number): string => new Date(ms).toISOString();

/** The request as the file keeps it, whole — anything else is none. */
export function readAsk(env: Env): SignAsk | undefined {
  let v: Partial<SignAsk> | undefined;
  try {
    v = readJsonIfExists<Partial<SignAsk>>(signFile(env));
  } catch {
    return undefined;
  }
  if (!v || typeof v !== "object" || Array.isArray(v)) return undefined;
  if (!text(v.req) || !REQ.test(v.req) || !text(v.key) || !text(v.host) || !text(v.tree) || !text(v.terms) || !day(v.asked) || !day(v.at)) return undefined;
  if (!SIGN_STATES.includes(v.state as SignStep) || (v.opened !== undefined && !day(v.opened))) return undefined;
  if (v.requeued !== undefined && !(Number.isInteger(v.requeued) && v.requeued >= 0)) return undefined;
  return v as SignAsk;
}

/** The request a signature here answered, whichever host keeps it. */
const answered = (archives: ArchivesStore["archives"], req: string): string | undefined =>
  Object.values(archives).find((r) => r?.signed && typeof r.signed === "object" && r.signed.req === req)?.signed?.at;

/** A request as it stands now: a signature written of it counts first, then its times. */
export function askAt(a: SignAsk, archives: ArchivesStore["archives"], now: number): SignAsk {
  if (a.state !== "waiting") return a;
  const signed = answered(archives, a.req);
  if (signed) return { ...a, state: "signed", at: day(signed) ? signed : iso(now) };
  const asked = Date.parse(a.asked);
  if (asked > now + CLOCK_AHEAD_MS) return { ...a, state: "timeout", at: iso(now) };
  if (!a.opened && now - asked >= SIGN_OPEN_MS) return { ...a, state: "not-opened", at: iso(asked + SIGN_OPEN_MS) };
  if (now - asked >= SIGN_ANSWER_MS) return { ...a, state: "timeout", at: iso(asked + SIGN_ANSWER_MS) };
  return a;
}

/** This computer's last request as it stands now. */
export function askNow(env: Env, now: number = Date.now()): SignAsk | undefined {
  const a = readAsk(env);
  return a && (a.state === "waiting" ? askAt(a, loadArchives(env).archives, now) : a);
}

/** How long a signature waits for its tasks to follow before the app hears of it all the same. */
export const FOLLOW_MS = 60_000;

/**
 * What /status says of it (never to a device): until an hour after it ended. Signed is said once the tasks followed
 * (`requeued`: how many went to the agent) — until then, a minute at most, the window is still at it.
 */
export function askSaid(env: Env, now: number = Date.now()): { req: string; key: string; state: SignStep; at: string; opened?: true; requeued?: number } | undefined {
  const a = askNow(env, now);
  if (!a || (a.state !== "waiting" && Math.abs(now - Date.parse(a.at)) >= SIGN_SAID_MS)) return undefined;
  if (a.state === "signed" && a.requeued === undefined && Math.abs(now - Date.parse(a.at)) < FOLLOW_MS) return { req: a.req, key: a.key, state: "waiting", at: a.opened ?? a.asked, opened: true };
  return { req: a.req, key: a.key, state: a.state, at: a.at, ...(a.opened ? { opened: true as const } : {}), ...(a.state === "signed" && a.requeued !== undefined ? { requeued: a.requeued } : {}) };
}

/** Undefined: the settings cannot be written here. */
type Written<T> = T | undefined;

/**
 * A new request: the one before it is over (the app's other window sees another `req`, its terminal says so). `seen`:
 * what was kept of the archive's hosts when it was found to be one that may be signed for — another by now, KeptChanged.
 */
export function startAsk(env: Env, o: { key: string; host: string; tree: string; terms: string; hosts: string[]; seen: string }, now: number = Date.now()): Written<SignAsk> {
  return withArchives(env, (s) => {
    if (keptOf(s, o.hosts) !== o.seen) throw new KeptChanged();
    const at = iso(now);
    const a: SignAsk = { req: crypto.randomUUID(), key: o.key, host: o.host, tree: o.tree, terms: o.terms, state: "waiting", asked: at, at };
    writeJson(signFile(env), a);
    return a;
  })?.did;
}

/** One step of the request under the lock: `to` of the state it is in, or none to leave it. */
function step(env: Env, req: string, now: number, to: (a: SignAsk) => Partial<SignAsk> | undefined): Written<SignStep> {
  return withArchives(env, (s) => {
    const kept = readAsk(env);
    // (one never heard of, or one another took the place of: over — unless it was signed before)
    if (!kept || kept.req !== req) return answered(s.archives, req) ? "signed" : "cancelled";
    const a = askAt(kept, s.archives, now);
    const next = a.state === "waiting" ? to(a) : undefined;
    if (next) writeJson(signFile(env), { ...a, ...next });
    return next?.state ?? a.state;
  })?.did;
}

/** Called off in the app: the state it is in from now on — one that ended before stays as it ended. */
export const cancelAsk = (env: Env, key: string, req: string, now: number = Date.now()): Written<SignStep> =>
  step(env, req, now, (a) => (a.key === key ? { state: "cancelled", at: iso(now) } : undefined));

/** A window shows its question. */
export const openAsk = (env: Env, req: string, now: number = Date.now()): Written<SignStep> => step(env, req, now, (a) => (a.opened ? undefined : { opened: iso(now) }));

/** The tasks of a signature followed it: how many went to the agent, for the app that asked. */
export function requeuedAsk(env: Env, req: string, requeued: number, now: number = Date.now()): void {
  withArchives(env, (s) => {
    const kept = readAsk(env);
    const a = kept?.req === req ? askAt(kept, s.archives, now) : undefined;
    if (a?.state === "signed") writeJson(signFile(env), { ...a, requeued });
  });
}

/** The person said no, closed the window, or there is nothing to sign any more. */
export const declineAsk = (env: Env, req: string, now: number = Date.now()): Written<SignStep> => step(env, req, now, () => ({ state: "declined", at: iso(now) }));

/**
 * May this process put the question to the person at all: none of an agent, of a sandbox, of what the bridge or a script
 * runs, and only over settings that are the person's. The window asks it before it says a word, writeSigned again.
 */
export function mayAsk(env: Env): boolean {
  if (isAgent(env) || env.STROM_FOR_APP || env.STROM_NONINTERACTIVE) return false;
  if (agentInAncestry(env) || ancestryUnread(env)) return false;
  return settingsTrust(env).verified && !loadArchives(env).broken;
}

/**
 * The person's yes in the research's window: the signature at every host of the archive, with what stopped or ended one
 * before and a refusal of strom's client gone — then the request signed, all in one lock. Not theirs to write, or a
 * request that waits no more: nothing is written, the state it is in returned. What the archive says changed since the
 * app asked: declined. `seen`: as at startAsk.
 */
export function writeSigned(env: Env, o: { req: string; seen: string; hosts: string[]; nets: readonly string[] }, now: number = Date.now()): Written<SignStep> {
  if (!mayAsk(env)) return "declined";
  return withArchives(env, (s, save) => {
    const kept = readAsk(env);
    if (!kept || kept.req !== o.req) return answered(s.archives, o.req) ? "signed" : "cancelled";
    const a = askAt(kept, s.archives, now);
    // (a question nobody was shown has no answer)
    if (a.state !== "waiting" || !a.opened) return a.state === "waiting" ? "declined" : a.state;
    if (s.broken || keptOf(s, o.hosts) !== o.seen) throw new KeptChanged();
    const b = signBasis(knownTerms(env), a.host, o.nets);
    const at = iso(now);
    if (!b || b.basis.terms !== a.terms) {
      writeJson(signFile(env), { ...a, state: "declined", at });
      return "declined";
    }
    for (const h of b.hosts) {
      const r = (s.archives[h] ??= {});
      delete r.paused;
      delete r.lapsed;
      delete r.refused;
      delete r.left;
      r.signed = { at, ...b.basis, covers: [...SIGN_COVERS], tree: a.tree, req: a.req };
      dropPending(s, `permission:${h}`);
    }
    // (a refusal of strom's client the limiter still kept would stop it at the first look: the person signed knowing of it)
    for (const dir of o.nets) for (const h of b.hosts) if (refusedForGood(dir, h)) clearBlock(dir, h);
    save();
    try {
      writeJson(signFile(env), { ...a, state: "signed", at });
    } catch {
      // it is signed: the request says so by the signature (askAt)
    }
    return "signed";
  })?.did;
}

/** The limiter keeps the host shut to strom until the person lifts it — never a wait the host asked for. */
function refusedForGood(dir: string, host: string): boolean {
  try {
    const { state } = readHostState(dir, host);
    return state.refusedKind === "client" && (state.blockedUntil ?? 0) >= REFUSED_FOREVER;
  } catch {
    return false;
  }
}

/** The person takes the signature back (the app, the menu, the terminal): what it was and what became of it gone, a request of the archive that waits over. */
export function revokeSigned(env: Env, hosts: string[], key?: string, now: number = Date.now()): boolean {
  return !!withArchives(env, (s, save) => {
    const ask = readAsk(env);
    const a = ask && askAt(ask, s.archives, now);
    const had = hosts.filter((h) => s.archives[h]?.signed !== undefined || s.archives[h]?.paused !== undefined || s.archives[h]?.lapsed !== undefined);
    // (the request first: a signature gone would leave one signed a moment ago waiting)
    if (a && (a.key === key || hosts.includes(a.host)) && ask.state === "waiting") writeJson(signFile(env), a.state === "waiting" ? { ...a, state: "cancelled", at: iso(now) } : a);
    if (!had.length) return;
    for (const h of had) {
      const r = s.archives[h]!;
      delete r.signed;
      delete r.paused;
      delete r.lapsed;
    }
    save();
  });
}
