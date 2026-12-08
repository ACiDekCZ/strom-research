// strom --args-file <file|->: the command line read from a file (or stdin), never from the shell (B079). On Windows,
// strom.cmd runs through cmd.exe, which reads % ! ^ & | < > in its command line as its own: a text an agent passes as an
// argument (a note, a reason, a quote from a web page) could run another program. Written into a file — the agent's
// file tool writes it, no shell reads it — the same text reaches strom as it is. Any command, a reading one too; several
// writing commands at once: strom batch --file.

import fs from "node:fs";
import path from "node:path";
import { UsageError } from "../core/errors.ts";
import { tokenize } from "./words.ts";

export const ARGS_FILE = "args-file";

/** The words strom's own name is typed as at the start of the file (strom, strom-beta, strom.cmd …): left out. */
const OWN_NAME = /^strom(?:-[\p{L}\p{N}_.-]+?)?(?:\.cmd|\.exe|\.bat)?$/iu;

/** A file's text: UTF-8 (a BOM left out), or UTF-16 with its BOM (PowerShell 5.1's Out-File); anything else refused. */
export function argsText(bytes: Buffer, where: string): string {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return bytes.subarray(2).toString("utf16le");
  if (bytes[0] === 0xfe && bytes[1] === 0xff) {
    const le = Buffer.from(bytes.subarray(2));
    le.swap16();
    return le.toString("utf16le");
  }
  const body = bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf ? bytes.subarray(3) : bytes;
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(body);
  } catch {
    throw new UsageError(`${where} is not UTF-8 text — its letters would be misread`, { hint: "write it with your file tool (UTF-8), not with the shell's redirection" });
  }
}

/** The words of an --args-file's text: one command line, which may span lines (a text with line breaks in its quotes). */
export function argsWords(text: string, where: string): string[] {
  const t = text.replace(/\r\n?/gu, "\n").replace(/\\[ \t]*\n/gu, " ");
  let tokens;
  try {
    tokens = tokenize(t.trim());
  } catch (err) {
    throw new UsageError(`${where}: ${(err as Error).message}`, { hint: "one command line, as typed: texts in quotes (\"…\" or '…')" });
  }
  if (tokens[0] && !tokens[0].quoted && OWN_NAME.test(tokens[0].text)) tokens.shift();
  const words = tokens.map((x) => x.text);
  if (!words.length) throw new UsageError(`${where} holds no command`, { hint: "write the command line into it, e.g. note add P0001 \"…\"" });
  if (words.some((w) => w === `--${ARGS_FILE}` || w.startsWith(`--${ARGS_FILE}=`))) throw new UsageError(`--${ARGS_FILE} cannot be given inside ${where}`);
  return words;
}

/**
 * The command line with its --args-file put in its place: the words of the file (stdin for "-") where the option stood.
 * Unchanged without the option; after "--" it is a word like any other.
 */
export function withArgsFile(argv: string[], cwd: string, stdinText: (() => string) | undefined): string[] {
  const end = argv.indexOf("--");
  const upTo = end < 0 ? argv.length : end;
  const at = argv.slice(0, upTo).findIndex((a) => a === `--${ARGS_FILE}` || a.startsWith(`--${ARGS_FILE}=`));
  if (at < 0) return argv;
  const inline = argv[at]!.startsWith(`--${ARGS_FILE}=`) ? argv[at]!.slice(ARGS_FILE.length + 3) : undefined;
  const from = inline ?? argv[at + 1];
  if (from === undefined || from === "") throw new UsageError(`--${ARGS_FILE} needs a file (or - for stdin)`, { hint: `strom --${ARGS_FILE} notes/<file>.txt` });
  const rest = argv.slice(at + (inline === undefined ? 2 : 1));
  if (rest.slice(0, Math.max(0, upTo - at - (inline === undefined ? 2 : 1))).some((a) => a === `--${ARGS_FILE}` || a.startsWith(`--${ARGS_FILE}=`)))
    throw new UsageError(`--${ARGS_FILE} given twice`);
  let words: string[];
  if (from === "-") words = argsWords(stdinText?.() ?? "", "stdin");
  else {
    const file = path.resolve(cwd, from);
    let bytes: Buffer;
    try {
      bytes = fs.readFileSync(file);
    } catch {
      throw new UsageError(`${from}: no such file`, { hint: "write the command line into a file of notes/ first (your file tool), then strom --args-file notes/<file>.txt" });
    }
    words = argsWords(argsText(bytes, from), from);
  }
  return [...argv.slice(0, at), ...words, ...rest];
}
