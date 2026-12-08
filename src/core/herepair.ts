// The Strom app on this computer paired with the bridge to decide what is the person's own (spec 174 U3, V1 A): the
// app's page asks (POST <token>/device/here) and gets a pairId and a secret — K from them as a phone's; a window of
// the system shows a code of six digits the person types into the app; the app proves K and says the code (POST
// <token>/device/here/pair) and gets its answer sealed with K. The code lives in the bridge's memory alone: never in a
// file, a log or an answer — an agent with the bridge's token starts a pairing of its own and never learns its code;
// one pairing at a time (another asked meanwhile: pair.asking, the code in the window kept), five tries of the code,
// PAIR_MS. Without a window (STROM_NO_DIALOG, a Linux with no display): pair.no-window — the link to the terminal stays.
// A window that ended before it was shown (Windows: its PowerShell gone without saying it was closed, W142-N1): the
// pairing gone at once, its finish and the next GET saying pair.no-window — never ten minutes of asking with no code.
// A window shown and closed (B079: Windows' mark NOTICE_CLOSED after its button; osascript and zenity ending 0 after
// theirs) keeps its pairing — its code may be typed still — until the app asks again: then that pairing is gone (its
// code refused as any other expired one) and a new one starts with a new code in a new window, never pair.asking with
// no window left to read the code in. GET says it (windowClosed). A window still open: pair.asking as before.

import crypto from "node:crypto";
import fs from "node:fs";
import { spawn, type ChildProcess } from "node:child_process";
import type { Env } from "./paths.ts";
import { noticeByInput } from "./dialog.ts";
import { b64url, deviceKey, hereTest, PAIR_MS, proofHolds, type Clock } from "./devices.ts";

/** How many times the code of one pairing may be typed wrong before it is gone. */
export const HERE_TRIES = 5;

/** The words of the window: its title, its message (with the code), its button — in the research's language. */
export interface HereWindowText {
  title: string;
  message: (code: string) => string;
  ok: string;
}

interface Pending {
  pairId: string;
  key: Buffer;
  code: string;
  expiresAt: number;
  tries: number;
  name?: string;
  /** Its code written to a test's file (testCodeFile): the app paired is a test's. */
  test?: true;
  window?: ChildProcess;
  timer?: NodeJS.Timeout;
  /** Its window shown and closed by the person (B079): the next pairing asked takes its place. */
  closed?: true;
}

/** A refusal of a pairing (its HTTP status, its code, what it says in the research's language — the caller's words). */
export type HereRefused = { ok: false; status: number; code: "pair.asking" | "pair.no-window" | "pair.expired" | "pair.code" | "device.bad"; left?: number };

/**
 * A test's stand-in of the window (STROM_HERE_TEST_CODE=<file>): the code written there instead — only in a test of
 * pairing the app here (hereTest: the loopback, strom's sources, a settings folder of the test's own — never the
 * person's), and the app paired so is a test's alone (Device `test`).
 */
function testCodeFile(env: Env): string | undefined {
  return env.STROM_HERE_TEST_CODE && hereTest(env) ? env.STROM_HERE_TEST_CODE : undefined;
}

/** The six digits as the window says them: two groups of three. */
export function codeShown(code: string): string {
  return `${code.slice(0, 3)} ${code.slice(3)}`;
}

/** One pairing of the app here at a time, its code in memory alone. */
export class HerePairing {
  private pending: Pending | undefined;
  /** The pairing whose window was never shown (its pairId), until another one starts. */
  private noWindow: string | undefined;
  private readonly env: Env;
  private readonly onNoWindow: (() => void) | undefined;
  private readonly notice: typeof noticeByInput;
  private readonly clock: Clock;

  /** `notice`: the window's command (a test's stand-in; noticeByInput otherwise). */
  constructor(env: Env, clock: Clock = Date.now, o: { onNoWindow?: () => void; notice?: typeof noticeByInput } = {}) {
    this.env = env;
    this.clock = clock;
    this.onNoWindow = o.onNoWindow;
    this.notice = o.notice ?? noticeByInput;
  }

  /** Did the window of the last pairing never show (its PowerShell ended without it)? */
  windowLost(): boolean {
    return !this.pending && this.noWindow !== undefined;
  }

  /** The window of this pairing ended without being shown: the pairing gone, the app told so. */
  private lost(p: Pending): void {
    if (this.pending !== p) return;
    this.drop();
    this.noWindow = p.pairId;
    this.onNoWindow?.();
  }

  /** Is the window of the pairing waiting now shown and closed (its code still holds until the app asks again)? */
  windowClosed(): boolean {
    this.expire();
    return !!this.pending?.closed;
  }

  /** Is a pairing waiting for its code now? */
  asking(): boolean {
    this.expire();
    return !!this.pending;
  }

  private expire(): void {
    if (this.pending && this.pending.expiresAt <= this.clock()) this.drop();
  }

  /** The pairing gone: its window closed, its code forgotten. */
  drop(): void {
    const p = this.pending;
    this.pending = undefined;
    if (!p) return;
    if (p.timer) clearTimeout(p.timer);
    if (p.window && p.window.exitCode === null && !p.window.killed) {
      try {
        p.window.kill();
      } catch {
        // gone already
      }
    }
  }

  /**
   * A pairing started: its pairId and secret for the page that asked, the code shown in a window of the system. Refused
   * while another one waits with its window open (pair.asking: the code in the window kept), where no window can be
   * shown (pair.no-window). One waiting whose window was closed is gone and this one takes its place (`replaced`).
   */
  start(text: HereWindowText, name: string | undefined): { ok: true; pairId: string; secret: string; expiresAt: string; replaced?: true } | HereRefused {
    this.expire();
    if (this.pending && !this.pending.closed) return { ok: false, status: 409, code: "pair.asking" };
    const test = testCodeFile(this.env);
    const seconds = Math.ceil(PAIR_MS / 1000);
    const command = test ? undefined : this.notice(text.title, "", text.ok, this.env, process.platform, seconds);
    if (!test && !command) return { ok: false, status: 409, code: "pair.no-window" };
    const replaced = !!this.pending;
    // the one whose window was closed: gone, its code refused from now on
    this.drop();
    this.noWindow = undefined;
    const pairId = b64url(crypto.randomBytes(16));
    const secret = crypto.randomBytes(32);
    const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
    const expiresAt = this.clock() + PAIR_MS;
    const p: Pending = { pairId, key: deviceKey(secret, pairId), code, expiresAt, tries: 0, ...(name ? { name } : {}), ...(test ? { test: true as const } : {}) };
    if (test) {
      fs.writeFileSync(test, `${code}\n`, { mode: 0o600 });
    } else {
      // the message with the code by the window's input alone (a process's arguments anything of the person's may read)
      const c = this.notice(text.title, text.message(codeShown(code)), text.ok, this.env, process.platform, seconds)!;
      try {
        const child = spawn(c.cmd, c.args, { stdio: ["pipe", c.closed ? "pipe" : "ignore", "ignore"], windowsHide: false, env: this.env as NodeJS.ProcessEnv });
        child.on("error", () => {
          // no window after all: the pairing cannot be finished — gone
          this.lost(p);
        });
        if (c.closed) {
          // its end without saying it was closed (an error, a script not run): it was never shown; said: shown and closed
          let said = "";
          child.stdout?.setEncoding("utf8");
          child.stdout?.on("data", (d: string) => {
            said += d;
          });
          child.on("close", () => {
            if (!said.includes(c.closed!)) this.lost(p);
            else if (this.pending === p) p.closed = true;
          });
          (child.stdout as unknown as { unref?: () => void } | null)?.unref?.();
        } else if (c.closedAt0) {
          // ended 0: shown and closed by its button; any other end cannot be told from a window never shown — as before
          child.on("close", (status) => {
            if (status === 0 && this.pending === p) p.closed = true;
          });
        }
        child.stdin?.on("error", () => {});
        child.stdin?.end(c.input);
        child.unref();
        p.window = child;
      } catch {
        return { ok: false, status: 409, code: "pair.no-window" };
      }
    }
    p.timer = setTimeout(() => {
      if (this.pending === p) this.drop();
    }, PAIR_MS);
    p.timer.unref?.();
    this.pending = p;
    return { ok: true, pairId, secret: b64url(secret), expiresAt: new Date(expiresAt).toISOString(), ...(replaced ? { replaced: true as const } : {}) };
  }

  /**
   * The app's proof of K and the code the person typed: K and the name asked at the start — the pairing then gone. A
   * pairId whose window was never shown: pair.no-window; one not waiting (none, another, expired, five codes wrong): pair.expired; a proof that does not hold: device.bad
   * (the pairing holds); a code wrong: pair.code with the tries left (none left: gone, pair.expired).
   */
  finish(info: { pairId: unknown; proof: unknown; code: unknown }): { ok: true; key: Buffer; name?: string; test?: true } | HereRefused {
    this.expire();
    const p = this.pending;
    if (!p && typeof info.pairId === "string" && info.pairId === this.noWindow) return { ok: false, status: 409, code: "pair.no-window" };
    if (!p || typeof info.pairId !== "string" || info.pairId !== p.pairId) return { ok: false, status: 410, code: "pair.expired" };
    if (!proofHolds(p.key, p.pairId, info.proof)) return { ok: false, status: 403, code: "device.bad" };
    const said = typeof info.code === "string" ? info.code.normalize("NFKC").replace(/[\s -]/gu, "") : "";
    const holds = /^\d{6}$/u.test(said) && crypto.timingSafeEqual(Buffer.from(said, "utf8"), Buffer.from(p.code, "utf8"));
    if (!holds) {
      p.tries++;
      if (p.tries >= HERE_TRIES) {
        this.drop();
        return { ok: false, status: 410, code: "pair.expired" };
      }
      return { ok: false, status: 403, code: "pair.code", left: HERE_TRIES - p.tries };
    }
    this.drop();
    return { ok: true, key: p.key, ...(p.name ? { name: p.name } : {}), ...(p.test ? { test: true as const } : {}) };
  }
}
