// What a device of the home network asked to be written, and what it was answered (X-Strom-Ask, spec 157 K3.8): an
// answer lost on the way — the phone asleep, the network gone — never makes the write happen twice. The device gives
// each thing the person did a key of its own and sends the same key with the same request again; the gateway answers
// what it answered then. Kept for a day in the person's settings (<config>/device-asks/<device>/<hash of the key>.json,
// 0600), where no agent working in the research writes; gone with the device.
//
// A request is marked begun before it is carried on: one the gateway or the bridge ended under is neither done again nor
// said to be done — the device is told nobody knows (ask.unknown) and looks at the research as it is now. A refusal is
// not kept: nothing was written, next time it is judged anew.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { readJsonIfExists, writeJson } from "./json.ts";
import { configDir, type Env } from "./paths.ts";

/** The header a device names the key by, in the sealed request (a file: in its meta block). */
export const ASK_HEADER = "x-strom-ask";
/** Said with an answer given again. */
export const REPEATED_HEADER = "X-Strom-Repeated";
/** How long an answer is given again. */
export const ASK_KEEP_MS = 24 * 3600_000;
/** The most of them kept of one device (the oldest go first). */
const ASK_MOST = 500;
const ASK_KEY = /^[A-Za-z0-9_-]{16,64}$/;
const DEVICE_ID = /^dv_[a-z2-7]{16}$/;

/** An answer as the device is told it (its body base64; none: null). */
export interface KeptAnswer {
  status: number;
  headers: Record<string, string>;
  body: string | null;
}

interface Kept {
  /** The request, by its hash: another one under the same key is no repetition. */
  what: string;
  at: number;
  /** None: begun, and nobody knows how it ended. */
  answer?: KeptAnswer;
}

/** What was answered now: `unsure` — the request was carried on, and whether it was done nobody knows (the bridge did not answer). */
export type AskedAnswer = KeptAnswer & { unsure?: true };

/** What a request with a key comes to: done anew, answered as before, or refused by a code. */
export type AskOutcome = { again: KeptAnswer } | { code: "ask.body" | "ask.other" | "ask.unknown" } | { answer: KeptAnswer };

export const isAskKey = (v: unknown): v is string => typeof v === "string" && ASK_KEY.test(v);

/** What is asked, by its hash: its parts told apart (a length before each). */
export function askedHash(parts: readonly (string | Uint8Array)[]): string {
  const h = crypto.createHash("sha256");
  for (const p of parts) {
    const b = typeof p === "string" ? Buffer.from(p, "utf8") : p;
    h.update(`${b.length}:`).update(b);
  }
  return h.digest("hex");
}

export const deviceAsksRoot = (env: Env): string => path.join(configDir(env), "device-asks");

function folderOf(env: Env, device: string): string {
  if (!DEVICE_ID.test(device)) throw new Error("not a device's id");
  return path.join(deviceAsksRoot(env), device);
}

function readKept(file: string): Kept | undefined {
  try {
    const k = readJsonIfExists<Kept>(file);
    return k && typeof k.what === "string" && typeof k.at === "number" ? k : undefined;
  } catch {
    return undefined;
  }
}

/** Those past their day, and any past the last ASK_MOST, forgotten. */
function sweep(dir: string, now: number): void {
  let all: { file: string; at: number }[];
  try {
    all = fs.readdirSync(dir).map((n) => ({ file: path.join(dir, n), at: fs.statSync(path.join(dir, n), { throwIfNoEntry: false })?.mtimeMs ?? 0 }));
  } catch {
    return;
  }
  all.sort((a, b) => a.at - b.at);
  all.forEach((f, i) => (now - f.at > ASK_KEEP_MS || all.length - i > ASK_MOST) && fs.rmSync(f.file, { force: true }));
}

/** The keys of a device unpaired: forgotten. */
export function dropDeviceAsks(env: Env, device: string): void {
  if (DEVICE_ID.test(device)) fs.rmSync(path.join(deviceAsksRoot(env), device), { recursive: true, force: true });
}

/** Every hour or so: the keys of devices no longer paired, and those past their day, forgotten. */
export function sweepDeviceAsks(env: Env, paired: ReadonlySet<string>, now = Date.now()): void {
  let names: string[];
  try {
    names = fs.readdirSync(deviceAsksRoot(env));
  } catch {
    return;
  }
  for (const d of names.filter((n) => DEVICE_ID.test(n))) paired.has(d) ? sweep(path.join(deviceAsksRoot(env), d), now) : dropDeviceAsks(env, d);
}

/** The writes of the devices by their keys (one of it for a gateway: what is under way is known to it alone). */
export class DeviceAsks {
  readonly #env: Env;
  readonly #under = new Map<string, { what: string; done: Promise<KeptAnswer | undefined> }>();
  constructor(env: Env) {
    this.#env = env;
  }

  /**
   * `run` done once for this key of this device: the same request again is answered as the first was (waited for while
   * it is under way), another one under the same key refused. `run` unsure or throwing leaves the key at "nobody knows".
   */
  async once(device: string, key: string, what: string, run: () => Promise<AskedAnswer>, now = Date.now()): Promise<AskOutcome> {
    if (!isAskKey(key)) return { code: "ask.body" };
    const file = this.#file(device, key);
    const dir = path.dirname(file);
    for (;;) {
      const under = this.#under.get(file);
      if (!under) break;
      if (under.what !== what) return { code: "ask.other" };
      const said = await under.done;
      if (said) return { again: said };
      // refused, or ended under it: judged below by what is kept
    }
    const kept = readKept(file);
    if (kept && now - kept.at < ASK_KEEP_MS) {
      if (kept.what !== what) return { code: "ask.other" };
      return kept.answer ? { again: kept.answer } : { code: "ask.unknown" };
    }
    let end: (a: KeptAnswer | undefined) => void = () => undefined;
    this.#under.set(file, { what, done: new Promise((r) => (end = r)) });
    let told: KeptAnswer | undefined;
    try {
      fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
      sweep(dir, now);
      this.#write(file, { what, at: now });
      const { unsure, ...answer } = await run();
      if (unsure) return { answer };
      if (answer.status >= 200 && answer.status < 300) {
        told = answer;
        this.#write(file, { what, at: now, answer });
      } else fs.rmSync(file, { force: true });
      return { answer };
    } finally {
      this.#under.delete(file);
      end(told);
    }
  }

  /**
   * A file with a key (PUT /device/media): what it was answered before, or that the key was another request's. A file is
   * its own content — sent again after an end nobody knows, the bridge says what it has — so it is never marked begun.
   */
  before(device: string, key: string, what: string, now = Date.now()): { again: KeptAnswer } | { code: "ask.other" } | undefined {
    const kept = readKept(this.#file(device, key));
    if (!kept || now - kept.at >= ASK_KEEP_MS) return undefined;
    if (kept.what !== what) return { code: "ask.other" };
    return kept.answer ? { again: kept.answer } : undefined;
  }

  /** A file taken: its answer kept for its key. */
  keep(device: string, key: string, what: string, answer: KeptAnswer, now = Date.now()): void {
    const file = this.#file(device, key);
    fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
    sweep(path.dirname(file), now);
    this.#write(file, { what, at: now, answer });
  }

  #file(device: string, key: string): string {
    return path.join(folderOf(this.#env, device), `${askedHash([key]).slice(0, 32)}.json`);
  }

  #write(file: string, kept: Kept): void {
    writeJson(file, kept);
    try {
      fs.chmodSync(file, 0o600);
    } catch {
      // Windows: the user's folder is theirs
    }
  }
}
