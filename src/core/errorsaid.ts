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

/** A quotation mark that ends nothing: the apostrophe of a name ("Jan's disk"). */
const APOSTROPHE = "(?<=[\\p{L}\\p{N}])'(?=[\\p{L}\\p{N}])";
/** A path of this computer inside quotes, as the system's errors say one (never a name: '/Lhoták/' or "/Lhoták/ ml."). */
const QUOTED = new RegExp(`(?:'(?=@)(?:[^'\n]|${APOSTROPHE})*'|"(?=@)[^"\n]*"|\`(?=@)[^\`\n]*\`)`.replaceAll("@", "(?:file:\\/\\/)?(?:\\/[^'\"`/\\n]+\\/[^\\s'\"`/]|[A-Za-z]:[\\\\/]|\\\\\\\\)"), "gu");

/**
 * Where a path of this computer begins in a sentence, out of quotes: one of its known folders (whole: what follows it is the
 * sentence's), else a path from a root — of a disk beside (/Volumes/…), of Windows (D:\…, \\server\…). Never an address
 * of the web or a link (read whole, left as it is), a path of the bridge ("GET /history/align"), a name ("/Lhoták/ ml."),
 * a stroke between words or numbers ("1750/51", "a/b").
 */
let begins: RegExp | undefined;
const beginning = () =>
  (begins ??= new RegExp(
    [
      "(?<web>(?<![\\p{L}\\p{N}])(?!file:)[A-Za-z][A-Za-z0-9+.-]{0,30}:\\/\\/\\S*)",
      `(?<folder>(?<![\\p{L}\\p{N}.])(?:file://)?(?:${folders().map((d) => d.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![\\p{L}\\p{M}\\p{N}_-]))`,
      "(?<root>(?<![\\p{L}\\p{M}\\p{N}_.~/\\\\%…-])(?<!\\b(?:GET|HEAD|PUT|POST|PATCH|DELETE) )(?:file:\\/\\/+(?=[^\\s/])|(?:\\\\\\\\[?.]\\\\)?[A-Za-z]:[\\\\/](?!/)|\\\\\\\\(?=[^\\s\\\\])|\\/(?=[^\\\\/\\s'\"`\\p{L}]*\\p{L}[^\\\\/\\s'\"`]*\\/(?:[\\p{L}\\p{N}_]|\\.[\\p{L}\\p{N}]))))",
    ].join("|"),
    process.platform === "win32" ? "giu" : "gu",
  ));

/** The name of a file at the end of a word ("strom.ged"; an ending is of plain letters in any language). */
const FILE_NAME = /\.(?:[a-z][a-z0-9]{0,6}|[A-Z][A-Z0-9]{1,4}|7z)(?=$|[\s,;:)\]}'"`’”“»])/u;
/** A folder on the way, its separator behind it: a space in it, a comma, a bracket. */
const STEP = new RegExp(`(?:[^\\\\/\n'"\`<>|:;”“„»«…]|${APOSTROPHE})*[\\\\/]+`, "yu");
/** The last name of a path, as far as the sentence may be it. */
const LAST = new RegExp(`(?:[^\\\\/\n'"\`<>|:;,”“„»«…—–]|${APOSTROPHE})*`, "yu");
/** Words a sentence goes on with behind a path ("… is there already"): hardly ever of a folder's name. */
const GOES_ON = / (?:is|are|was|were|has|have|had|holds|leads|cannot|could|does|did|not|here|there|already|because|which|while)(?![\p{L}\p{M}\p{N}_-])/u;

/** Where the run of `of` that ends at `from` (the text's end) begins. */
function backWhile(text: string, of: RegExp, from = text.length): number {
  let i = from;
  while (i > 0 && of.test(text[i - 1]!)) i--;
  return i;
}

/** Where the path whose root ends at `at` ends: every space in it its own, as far as a name can go. */
function pathEnd(text: string, at: number): number {
  for (;;) {
    STEP.lastIndex = at;
    const step = STEP.exec(text)?.[0];
    if (step === undefined) break;
    const name = step.replace(/[\\/]+$/, "");
    // a file's name ended before, another path begins here, or two numbers ("…, 1750/51"): not on the way
    if (/\s/u.test(name) && (/^\s|\s$/u.test(name) || FILE_NAME.test(name.replace(/\S*$/u, "")) || (/(?<!\p{N}|\p{L})\p{N}+$/u.test(name) && /^\p{N}+(?![\p{L}\p{N}_\\/]|\.\p{L})/u.test(text.slice(at + step.length, at + step.length + 40))))) break;
    at += step.length;
  }
  LAST.lastIndex = at;
  let last = LAST.exec(text)![0];
  if (/^\s/u.test(last)) return at;
  const file = FILE_NAME.exec(last);
  if (file) return at + file.index + file[0].length;
  // the next path of the sentence, or its stroke: the word before it is the sentence's ("… to /srv/x", "… 1750/51")
  if (/[\\/]/.test(text[at + last.length] ?? "")) last = last.slice(0, backWhile(last, /\S/u, last.trimEnd().length));
  last = last.slice(0, GOES_ON.exec(last)?.index);
  // (a copy's number is of its name: "Lhota (2)")
  last = last.slice(0, / \((?!\p{N}+\))/u.exec(last)?.index);
  const open = last.search(/(?<!\([^()]*)[)\]}]/u);
  if (open >= 0) last = last.slice(0, open);
  return at + backWhile(last, /[\s.!?]/u);
}

/** Folders at the root of a system, here or on another one: a name is never begun by them. */
const ROOTS = /^\/(?:applications|bin|boot|cores|data|dev|etc|home|lib\d*|library|media|mnt|net|network|nix|opt|private|proc|root|run|sbin|snap|srv|sys|system|tmp|users|usr|var|volumes|workspaces?)\//iu;

/**
 * Is the `name` of a refusal's params a person's, written with the strokes of its surname ("/Lhoták/Jan", "Marie
 * /Lhotáková/Lhotská/") — which reads as a path? Only for certain: letters alone, two or three strokes, no file's
 * ending, and no folder where a path of it would begin on this computer. Else it is taken for a path.
 */
function slashedName(name: unknown): name is string {
  if (typeof name !== "string" || name.length > 120 || !/^[\p{L}\p{M}'’.,() /-]+$/u.test(name) || FILE_NAME.test(name)) return false;
  const from = name.slice(name.indexOf("/"));
  const first = /^\/\p{L}[^/]*(?=\/)/u.exec(from)?.[0];
  return !!first && from.split("/").length <= 4 && !ROOTS.test(from) && !fs.existsSync(first);
}

/** What stands in a sentence for such a name while its paths are taken out: a letter behind it, so that no path begins there. */
const NAME_HERE = "\uE001x";

/** A sentence without the paths of this computer: each said as …, the rest as it was. `name`: what its refusal has as params.name — a person's with strokes in it is no path. */
export function pathless(text: string, name?: unknown): string {
  if (!/[\\/]/.test(text)) return text;
  if (slashedName(name) && text.includes(name) && !text.includes("\uE001")) {
    // (never a piece of a longer path)
    const whole = new RegExp(`(?<![\\p{L}\\p{M}\\p{N}/\\\\_~.:%-])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{M}\\p{N}/\\\\_~%-]|\\.[\\p{L}\\p{N}])`, "gu");
    return pathless(text.replace(whole, NAME_HERE)).replaceAll(NAME_HERE, () => name);
  }
  const said = text.replace(QUOTED, (q) => `${q[0]}…${q[0]}`);
  const at = beginning();
  let out = "";
  let from = 0;
  at.lastIndex = 0;
  for (let m = at.exec(said); m; m = at.exec(said)) {
    if (m.groups!.web) continue;
    const end = m.index + m[0].length;
    const to = m.groups!.folder && !/[\\/]/.test(said[end] ?? "") ? end : pathEnd(said, m.groups!.folder ? end + 1 : end);
    out += `${said.slice(from, m.index)}…`;
    at.lastIndex = from = to;
  }
  return out + said.slice(from);
}

/** What went wrong as an answer says it: the error's own sentence, no stack and no path of this computer. */
export function errorSaid(e: unknown): string {
  if (!(e instanceof Error)) return pathless(String(e));
  if (e instanceof StromError) return pathless(e.message, e.params?.name);
  const { code, syscall } = e as NodeJS.ErrnoException;
  // a program not started (spawn /usr/local/bin/node ENOENT): which one is the log's
  if (syscall?.startsWith("spawn")) return `a program of this computer did not start (${code ?? "no code"})`;
  // (a message that took a stack or a command's output with it: its first line)
  return pathless(e.message.split(/\r?\n/)[0]!.trim() || e.name);
}
