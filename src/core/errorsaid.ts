// An error as an answer of the bridge says it: a sentence alone. Where it happened (the stack) and the folders of this
// computer are for the bridge's log (errorText) — the app shows what it is told, a device outside the computer too.

import fs from "node:fs";
import os from "node:os";
import { StromError } from "./errors.ts";

/** The folders a sentence must not name, as they are written and as they really are (macOS: /var → /private/var). */
function folders(): string[] {
  const out = new Set<string>();
  for (const where of [() => process.cwd(), () => os.homedir(), () => process.env.HOME, () => process.env.USERPROFILE, () => os.tmpdir()]) {
    try {
      const dir = where();
      if (!dir || dir.length < 3) continue;
      out.add(dir);
      out.add(fs.realpathSync.native(dir));
    } catch {
      // none such here (the folder went meanwhile)
    }
  }
  return [...out].map((d) => d.replace(/[\\/]+$/, "")).filter((d) => d.length > 2).sort((a, b) => b.length - a.length);
}

let known: RegExp | undefined;

/** A path of this computer inside quotes, as the system's errors say one (never a name: '/Lhoták/' or "/Lhoták/ ml."). */
const QUOTED = /(['"`])(?:file:\/\/)?(?:\/[^'"`/\n]+\/(?=[^\s'"`/])|[A-Za-z]:[\\/]|\\\\)[^'"`\n]*\1/gu;

/** A sentence without the paths of this computer: each said as …, the rest as it was. */
export function pathless(text: string): string {
  if (!/[\\/]/.test(text)) return text;
  known ??= new RegExp(`(?<![\\p{L}\\p{N}.])(?:file://)?(?:${folders().map((d) => d.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![\\p{L}\\p{M}\\p{N}_-])(?:[\\\\/][^\\s'"\`,;)]*)?`, process.platform === "win32" ? "giu" : "gu");
  return text.replace(QUOTED, "$1…$1").replace(known, "…");
}

/** What went wrong as an answer says it: the error's own sentence, no stack and no path of this computer. */
export function errorSaid(e: unknown): string {
  if (!(e instanceof Error)) return pathless(String(e));
  if (e instanceof StromError) return pathless(e.message);
  const { code, syscall } = e as NodeJS.ErrnoException;
  // a program not started (spawn /usr/local/bin/node ENOENT): which one is the log's
  if (syscall?.startsWith("spawn")) return `a program of this computer did not start (${code ?? "no code"})`;
  // (a message that took a stack or a command's output with it: its first line)
  return pathless(e.message.split(/\r?\n/)[0]!.trim() || e.name);
}
