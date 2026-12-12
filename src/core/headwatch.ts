// The commit a research is at, as its bridge (strom live) follows it: looked at by the files git keeps it in — HEAD, the
// branch it names, packed-refs (a gc packs the branch there and takes its own file away), a reftable's list — never
// by git while none of them changed; git asked only once one did, or once in a while all the same (CHECK_MS: what a
// stat cannot tell), and never on the bridge's thread (execFile, one ask at a time). Found 2026-12-02 (K063): a bridge
// in a quiet research asked git every two seconds while the app followed it, a process each time (two on Windows).

import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { gitEnv, gitProgram, unsafeGitSettings } from "./git.ts";

/** How long the commit is taken as the files say it without asking git (a change a stat cannot see: at most so late). */
export const HEAD_CHECK_MS = 30_000;

export interface Tip {
  head: string;
  /** When the commit was made (ISO). */
  at?: string;
}

/** A file's stamp: its time, size and inode (git writes each ref whole: a new file renamed over it). */
function stampOf(file: string): string {
  try {
    const st = fs.statSync(file);
    return `${st.mtimeMs}:${st.size}:${st.ino}`;
  } catch {
    return "-";
  }
}

/** The folder git keeps the research's refs in (a worktree's `.git` file names its own; its refs in the common one). */
function gitDirs(root: string): { own: string; common: string } {
  const dot = path.join(root, ".git");
  let own = dot;
  try {
    if (fs.statSync(dot).isFile()) {
      const m = /^gitdir:\s*(.+?)\s*$/m.exec(fs.readFileSync(dot, "utf8"));
      if (m) own = path.resolve(root, m[1]!);
    }
  } catch {
    // no git yet: the stamps say none
  }
  let common = own;
  try {
    const c = fs.readFileSync(path.join(own, "commondir"), "utf8").trim();
    if (c) common = path.resolve(own, c);
  } catch {
    // its own refs
  }
  return { own, common };
}

export interface HeadWatchOptions {
  git?: string;
  clock?: () => number;
  /** How long the files are believed alone (HEAD_CHECK_MS; a test's less). */
  checkMs?: number;
}

/** The commit of one research, followed by its files' stamps. */
export class HeadWatch {
  private readonly root: string;
  private readonly git: string;
  private readonly clock: () => number;
  private readonly checkMs: number;
  private dirs: { own: string; common: string } | undefined;
  /** HEAD's stamp when its branch was read, and the branch (refs/heads/…; none: a detached HEAD). */
  private headSeen: { stamp: string; ref?: string } | undefined;
  private known: { marks: string; at: number; tip: Tip } | undefined;
  private asking: Promise<Tip> | undefined;
  /** How many times git was asked (the bridge's log, tests). */
  gits = 0;

  constructor(root: string, o: HeadWatchOptions = {}) {
    this.root = root;
    this.git = o.git ?? gitProgram() ?? "git";
    this.clock = o.clock ?? Date.now;
    this.checkMs = o.checkMs ?? HEAD_CHECK_MS;
  }

  /** What the files say now: one line of stamps (HEAD, its branch, packed-refs, a reftable's list). */
  marks(): string {
    this.dirs ??= gitDirs(this.root);
    const { own, common } = this.dirs;
    const headFile = path.join(own, "HEAD");
    const hs = stampOf(headFile);
    if (this.headSeen?.stamp !== hs) {
      let ref: string | undefined;
      try {
        ref = /^ref:\s*(\S+)/.exec(fs.readFileSync(headFile, "utf8"))?.[1];
      } catch {
        ref = undefined;
      }
      this.headSeen = { stamp: hs, ...(ref ? { ref } : {}) };
    }
    const ref = this.headSeen.ref;
    return [hs, ref ? `${ref}=${stampOf(path.join(common, ...ref.split("/")))}` : "detached", stampOf(path.join(common, "packed-refs")), stampOf(path.join(common, "reftable", "tables.list"))].join("|");
  }

  /** The last commit known (none before the first ask). */
  peek(): Tip | undefined {
    return this.known?.tip;
  }

  /**
   * The commit now: what was known while the files say nothing changed and git was asked less than CHECK_MS ago, else
   * asked of git (asks meanwhile wait for the same answer).
   */
  now(): Promise<Tip> {
    const marks = this.marks();
    const k = this.known;
    if (k && k.marks === marks && this.clock() - k.at < this.checkMs) return Promise.resolve(k.tip);
    if (this.asking) return this.asking;
    const at = this.clock();
    this.gits++;
    const asking = new Promise<Tip>((resolve) => {
      if (unsafeGitSettings(this.root)) return resolve({ head: "" });
      execFile(this.git, ["log", "-1", "--format=%H%x1f%cI"], { cwd: this.root, encoding: "utf8", env: gitEnv(), windowsHide: true, timeout: 10_000 }, (err, out) => {
        const [head = "", when = ""] = err ? [] : String(out).trim().split("\x1f");
        resolve({ head, ...(when ? { at: when } : {}) });
      });
    }).then((tip) => {
      // the stamps taken before git was asked: a commit made while it answered changes them, and is asked again
      this.known = { marks, at, tip };
      this.asking = undefined;
      return tip;
    });
    this.asking = asking;
    return asking;
  }

  /** The files changed since git was last asked (a commit came): the next `now` asks it. */
  changed(): boolean {
    return !this.known || this.known.marks !== this.marks();
  }
}
