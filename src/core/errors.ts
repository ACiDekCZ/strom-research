// Error types with stable exit codes. Every error carries an optional hint:
// the exact command the caller (usually an agent) should run next.

import path from "node:path";

export const EXIT = {
  ok: 0,
  error: 1,
  usage: 2,
  needsInput: 3,
  needsConsent: 4,
  locked: 5,
  /** A backup before another channel or an older version could not be made: nothing is switched (core/backup.ts). */
  noBackup: 6,
  /**
   * An archive's limit is used up (its hourly cap), or it is left alone for a while (it went silent, asked to slow
   * down): nothing more goes to it until the time said — other work meanwhile.
   */
  later: 7,
  /**
   * The same session asked again an archive it was told is left alone (exit 7 before), while that time off lasts:
   * refused at once — nothing estimated, nothing sent; other work until the time said (core/leftalone.ts).
   */
  askedAgain: 8,
  cancelled: 130,
} as const;

export type ExitCode = (typeof EXIT)[keyof typeof EXIT];

/**
 * What went wrong as a program reads it (the Strom app says it in its own language — its language need not be the
 * research's): a stable code and its parameters (IDs), beside the English message.
 */
export interface ErrorCode {
  code: string;
  params?: Record<string, string>;
}

export class StromError extends Error {
  readonly exitCode: ExitCode;
  readonly hint: string | undefined;
  readonly details: unknown;
  readonly code: string | undefined;
  readonly params: Record<string, string> | undefined;
  /** The person's hint of another case of the same code (ui.error.<hintCode>.hint); the code a program reads stays. */
  readonly hintCode: string | undefined;
  /** The person's text of another case of the same code (ui.error.<textCode>, its hint too); the code a program reads stays. */
  readonly textCode: string | undefined;
  /** The command's synopsis and options, said under a mistake in calling it (no strom help needed to try again). */
  usage: string | undefined;

  constructor(message: string, opts: { exitCode?: ExitCode; hint?: string; details?: unknown; hintCode?: string; textCode?: string; usage?: string } & Partial<ErrorCode> = {}) {
    super(message);
    this.name = "StromError";
    this.usage = opts.usage;
    this.exitCode = opts.exitCode ?? EXIT.error;
    this.hint = opts.hint;
    this.hintCode = opts.hintCode;
    this.textCode = opts.textCode;
    this.details = opts.details;
    this.code = opts.code;
    this.params = opts.params;
  }

  toJSON(): Record<string, unknown> {
    const out: Record<string, unknown> = { status: "error", message: this.message };
    if (this.hint) out.hint = this.hint;
    if (this.details !== undefined) out.details = this.details;
    if (this.code) out.code = this.code;
    if (this.params) out.params = this.params;
    if (this.usage) out.usage = this.usage;
    return out;
  }
}

/** Invalid arguments or an ambiguous reference. */
export class UsageError extends StromError {
  constructor(message: string, opts: { hint?: string; details?: unknown; hintCode?: string; textCode?: string; usage?: string } & Partial<ErrorCode> = {}) {
    super(message, { ...opts, exitCode: EXIT.usage });
    this.name = "UsageError";
  }
}

/**
 * A second line of the same person and kind (for a question also the same question) — one is there already, in any
 * state: code directions.exists, the line in `existing`.
 */
export class DirectionExists extends UsageError {
  readonly existing: { id: string; name: string; state: string };

  constructor(existing: { id: string; name: string; state: string }) {
    super(`a line of this person and kind is there already: ${existing.id} "${existing.name}" (${existing.state})`, {
      hint: existing.state === "active" ? `strom research show ${existing.id}` : `strom research resume ${existing.id}`,
      code: "directions.exists",
      params: { id: existing.id, name: existing.name, state: existing.state },
    });
    this.name = "DirectionExists";
    this.existing = existing;
  }

  override toJSON(): Record<string, unknown> {
    return { ...super.toJSON(), existing: this.existing };
  }
}

/**
 * A task another agent's session holds already: taken after the one who asked read the queue (a run beside it, a
 * conversation). strom run takes the next free task instead; the session in `session`.
 */
export class TaskTaken extends UsageError {
  readonly task: string;
  readonly session: string;

  /**
   * A task another session holds (spec 127 K1.5): who, since when, its last sign of life, free by when at the latest
   * (none: a live process on this computer holds it, free when it ends).
   */
  constructor(task: string, session: string, agent?: string, held?: { who: string; since: string; last: string; until?: string; hint?: string; hintCode?: string }) {
    const free = held ? (held.until ? `free by ${held.until} at the latest` : "free when it ends") : "";
    super(`${task} is being worked on in session ${session}${held ? ` (${held.who}, since ${held.since}, last sign ${held.last}, ${free})` : agent ? ` (${agent})` : ""}`, {
      hint: held?.hint ?? "take another task: strom session start (the next free one)",
      code: "task.held",
      ...(held ? { textCode: held.until ? "task.held" : "task.held.here", hintCode: held.hintCode ?? "task.held", params: { task, session, who: held.who, since: held.since, last: held.last, ...(held.until ? { until: held.until } : {}) } } : {}),
    });
    this.name = "TaskTaken";
    this.task = task;
    this.session = session;
  }
}

/**
 * A task whose archive (a site that restricts automated access) another session uses now (spec 127 K2.5): who, since
 * when, its last request and when it is free at the latest — one research at a time on such an archive.
 */
export class ArchiveHeld extends UsageError {
  readonly site: string;
  readonly task: string;

  constructor(task: string, site: string, held: { who: string; own?: string; since: string; last: string; until: string; hint?: string }) {
    super(`${task} needs ${site}, an archive that restricts automated access, and ${held.who} uses it now (since ${held.since}, last request ${held.last}, free by ${held.until} at the latest) — one session at a time on it`, {
      hint: held.hint ?? "take another task: strom task next",
      code: "archive.held",
      textCode: held.own ? "archive.held.own" : "archive.held",
      hintCode: "archive.held",
      params: { task, site, since: held.since, last: held.last, until: held.until, ...(held.own ? { session: held.own } : {}) },
    });
    this.name = "ArchiveHeld";
    this.site = site;
    this.task = task;
  }
}

/**
 * A file or folder that is not there, the same words wherever a path was given (a person's in their language: ui.error.fs.missing).
 */
export function notFound(where: string): UsageError {
  return new UsageError(`no such file or folder: ${where}`, { hint: "check the path (relative paths start in the current folder)", code: "fs.missing", params: { path: where } });
}

export interface Candidate {
  id: string;
  label: string;
}

/** Ctrl-C at a question: the person stopped it, nothing was changed — said calmly, never as an error. */
export class Cancelled extends StromError {
  constructor() {
    super("cancelled with Ctrl-C, nothing changed", { exitCode: EXIT.cancelled, code: "cancelled" });
    this.name = "Cancelled";
  }
}

/**
 * The input ended before an answer (stdin closed, a file or a pipe used up): nobody left to ask — said, never a
 * process that hangs on its question (found on Mac: the menu with stdin closed ended in Node's "unsettled top-level
 * await", exit 13).
 */
export class InputEnded extends StromError {
  constructor() {
    super("the input ended before an answer — nobody to ask here", { exitCode: EXIT.needsInput, code: "input.ended", hint: "run it at a terminal" });
    this.name = "InputEnded";
  }
}

/** A name matched more than one record. Never pick one silently. */
export class AmbiguousError extends StromError {
  readonly candidates: Candidate[];

  constructor(query: string, candidates: Candidate[]) {
    super(`"${query}" matches ${candidates.length} records`, {
      exitCode: EXIT.usage,
      hint: "use the ID instead of the name",
      details: { candidates },
    });
    this.name = "AmbiguousError";
    this.candidates = candidates;
  }

  override toJSON(): Record<string, unknown> {
    return { status: "ambiguous", message: this.message, hint: this.hint, candidates: this.candidates };
  }
}

export interface Need {
  key: string;
  kind: "config" | "consent";
  question: string;
  default?: string;
  scopes?: string[];
  /** Command that satisfies the need. */
  set: string;
}

/** A setting is missing and there is no TTY to ask. */
export class NeedsInputError extends StromError {
  readonly needs: Need[];

  constructor(needs: Need[]) {
    const keys = needs.map((n) => n.key).join(", ");
    super(`missing setting: ${keys}`, { exitCode: EXIT.needsInput, hint: needs.map((n) => n.set).join("\n"), code: "setting.missing", params: { keys } });
    this.name = "NeedsInputError";
    this.needs = needs;
  }

  override toJSON(): Record<string, unknown> {
    return { status: "needs-input", needs: this.needs };
  }
}

/** A human must grant consent on a terminal. Agents must never grant it. */
export class NeedsConsentError extends StromError {
  readonly needs: Need[];

  /**
   * `says`: the question as the person reads it (their language) — said so at a terminal (ui.error.consent). `more`:
   * what the agent does besides (a run nobody watches: the task for it). `own`: a consent with a sentence of its own for
   * the person (ui.error.<code>, ui.error.<code>.hint: the research sealed on another computer) in place of the question.
   */
  constructor(needs: Need[], says?: string, more?: string, own?: { code: string; params: Record<string, string> }) {
    super(`consent required — ${needs.map((n) => n.question).join(" · ")}`, {
      exitCode: EXIT.needsConsent,
      hint: `ask the user to run in their own terminal: ${needs.map((n) => n.set).join(" ; ")}${more ? ` — ${more}` : ""}`,
      ...(own ? { code: own.code, params: own.params } : says ? { code: "consent", params: { question: says, set: needs.map((n) => n.set).join(" ; ") } } : {}),
    });
    this.name = "NeedsConsentError";
    this.needs = needs;
  }

  override toJSON(): Record<string, unknown> {
    // a consent with a sentence of its own: its code for a program too (seal.foreign)
    return { status: "needs-consent", needs: this.needs, hint: this.hint, ...(this.code && this.code !== "consent" ? { code: this.code, params: this.params } : {}) };
  }
}

export class LockedError extends StromError {
  constructor(message: string, hint?: string) {
    super(message, { exitCode: EXIT.locked, ...(hint ? { hint } : {}) });
    this.name = "LockedError";
  }
}

/**
 * A disk with no room left (or a quota used up), as the system says it: ENOSPC, EDQUOT — also in the words of git or
 * of a strom of its own (its code disk.full), whatever wrote the file.
 */
export function isDiskFull(e: unknown): boolean {
  if (!e) return false;
  const code = (e as { code?: unknown }).code;
  if (code === "ENOSPC" || code === "EDQUOT" || code === DISK_FULL) return true;
  const text = e instanceof Error ? e.message : typeof e === "string" ? e : "";
  return /ENOSPC|EDQUOT|no space left on device|disk quota exceeded/i.test(text);
}

export const DISK_FULL = "disk.full";

/**
 * The folder a person knows, for a path strom met a full disk at: what lies above strom's own (.strom, .git, the
 * images' .incoming) — never a file of strom's inside.
 */
export function folderOf(p: string): string {
  const abs = path.resolve(p);
  const parts = abs.split(path.sep);
  const inner = parts.findIndex((x, i) => i > 0 && (x === ".strom" || x === ".git" || x === ".incoming"));
  return inner > 0 ? parts.slice(0, inner).join(path.sep) || path.sep : path.dirname(abs);
}

/**
 * No room on the disk, said one way wherever a write met it (the command line, the bridge's answers): the folder a
 * person knows, never strom's inner paths, and that nothing was lost — a write of strom's is whole or none.
 */
export function diskFull(where: string): StromError {
  return new StromError(`there is no room left on the disk of ${where} — make room there, then try again; nothing was lost`, { code: DISK_FULL, params: { where } });
}
