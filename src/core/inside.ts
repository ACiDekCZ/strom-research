// What strom writes into a research stays in it (N5). The research's folder is one an agent writes — inside its sandbox —
// while the strom that saves there may run outside that sandbox (strom run after a session, the bridge, a command the
// agent's rules let out). A link put in place of a folder of the research (data/persons → elsewhere) or of a file strom
// adds to would lead that writing anywhere the person may write. So every writing of strom's own goes through here:
//
//   - a folder on the way from the research down that is a link leading out of it (or into its .git): refused
//     (research.link), nothing written; a link that stays inside the research goes, and so does the research's own folder
//     being reached by a link (the person's choice of where it lies);
//   - a link at the file's own name: taken away and the file made anew, never written through.
//
// Outside any research (the settings, the shared folder) these are the plain functions of fs. The whole-file writers of
// core/json.ts (a new file put in place of the old one) keep to the same folders. A test (inside-writes) keeps every
// other writing of the sources here too. What stands between the look and the writing is as short as it can be; Node
// opens no file from an open folder, so a process that swaps the folder in that very moment is not stopped by this —
// that is why an agent's .git is closed to it (runners/codex.ts codexWritable).

import fs from "node:fs";
import path from "node:path";
import { StromError } from "./errors.ts";
import { ofFolder } from "./remembered.ts";

/** The research a folder is in, by the folder as it is written — kept: a folder of a research stays one. */
const above = ofFolder(new Map<string, string>());

/** The researches this strom opened: known as such even when their strom.json is gone meanwhile. */
const opened = ofFolder(new Set<string>());

/** The folder of a research strom opened (Tree). */
export function isResearch(root: string): void {
  opened.add(path.resolve(root));
}

/** The research a path is in as the path is written (no link followed), the outermost one; undefined: in none. */
export function researchAbove(file: string): string | undefined {
  const from = path.dirname(path.resolve(file));
  const kept = above.get(from);
  if (kept !== undefined) return kept;
  let found: string | undefined;
  for (let dir = from; ; dir = path.dirname(dir)) {
    // (the outermost: a link to another research inside this one is still a way out of this one)
    if (opened.has(dir) || (fs.existsSync(path.join(dir, "strom.json")) && linkAt(path.join(dir, "data")) !== undefined)) found = dir;
    if (path.dirname(dir) === dir) break;
  }
  if (found !== undefined) above.set(from, found);
  return found;
}

function real(p: string): string | undefined {
  try {
    return fs.realpathSync.native(p);
  } catch {
    return undefined;
  }
}

function linkAt(p: string): boolean | undefined {
  try {
    return fs.lstatSync(p).isSymbolicLink(); // (a junction of Windows too)
  } catch {
    return undefined;
  }
}

/** Refuses a folder of the research `root` that is a link leading out of it — or into its .git, which is git's alone. */
function keepFolder(root: string, folder: string): void {
  const to = real(folder);
  const home = real(root) ?? path.resolve(root);
  const rel = to === undefined ? undefined : path.relative(home, to);
  if (rel !== undefined && !path.isAbsolute(rel) && rel.split(path.sep)[0] !== ".." && rel.split(path.sep)[0] !== ".git") return;
  let leads = to;
  if (leads === undefined) {
    try {
      leads = fs.readlinkSync(folder);
    } catch {
      leads = "?";
    }
  }
  throw new StromError(`${folder} is a link that leads out of the research (${leads}): strom writes nothing through it`, {
    code: "research.link",
    params: { folder, to: leads },
    hint: "the user puts a real folder in place of the link, with what belongs to the research moved into it; an agent changes nothing there, it tells the user",
  });
}

/** Refuses a file whose folder leads out of the research it is written in (research.link); nothing for one outside any. */
export function keepInside(file: string): void {
  const root = researchAbove(file);
  if (root === undefined) return;
  let at = root;
  for (const part of path.relative(root, path.dirname(path.resolve(file))).split(path.sep)) {
    if (!part) continue;
    at = path.join(at, part);
    const link = linkAt(at);
    if (link === undefined) return; // not there yet: made anew in a folder looked at
    if (link) keepFolder(root, at);
  }
}

/** The folders strom itself writes in a research: looked at before a writing command begins (Tree's lock). */
const OWN = ["data", ".strom", "notes", path.join("notes", "readings"), "inputs", "output"];

/** Refuses a research one of whose own folders is a link leading out of it, before anything of a command is written. */
export function keepOwnFolders(root: string): void {
  const look = (folder: string) => {
    if (linkAt(folder)) keepFolder(root, folder);
  };
  for (const d of OWN) look(path.join(root, d));
  for (const d of ["data", ".strom"]) {
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(path.join(root, d), { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) if (e.isSymbolicLink()) look(path.join(root, d, e.name));
  }
}

/** A file about to be written: its folder kept in the research, a link at its name there taken away. */
export function ready(file: string): void {
  keepInside(file);
  if (linkAt(file) && researchAbove(file) !== undefined) fs.rmSync(file, { force: true });
}

type Data = string | NodeJS.ArrayBufferView;

const { O_WRONLY, O_CREAT, O_TRUNC, O_APPEND } = fs.constants;
/** Never through a link at the last name, where the system knows it (not Windows: the look before it alone). */
const NOFOLLOW = fs.constants.O_NOFOLLOW ?? 0;

/** The flags a file of a research is opened with: "w" and "a" never through a link put there since the look. */
function flagsFor(file: string, flags: string): string | number {
  if (!NOFOLLOW || (flags !== "w" && flags !== "a") || researchAbove(file) === undefined) return flags;
  return O_WRONLY | O_CREAT | NOFOLLOW | (flags === "w" ? O_TRUNC : O_APPEND);
}

/** The options of a write with the flags above (one call of fs, as ever: its error names the file, a full disk's too). */
function optionsFor(file: string, flags: string, opts: fs.WriteFileOptions | undefined): fs.WriteFileOptions {
  const o = typeof opts === "string" ? { encoding: opts } : (opts ?? {});
  return { ...o, flag: flagsFor(file, o.flag ?? flags) as string }; // (a number is as good to fs, its types say less)
}

/** fs.writeFileSync, kept in the research. */
export function writeInto(file: string, data: Data, opts?: fs.WriteFileOptions): void {
  ready(file);
  fs.writeFileSync(file, data, optionsFor(file, "w", opts));
}

/** fs.appendFileSync, kept in the research. */
export function appendInto(file: string, data: Data, opts?: fs.WriteFileOptions): void {
  ready(file);
  fs.appendFileSync(file, data as string | Uint8Array, optionsFor(file, "a", opts));
}

/** fs.copyFileSync, kept in the research. */
export function copyInto(from: string, to: string, mode?: number): void {
  ready(to);
  fs.copyFileSync(from, to, mode);
}

/** fs.openSync for writing, kept in the research. */
export function openInto(file: string, flags: string, mode?: number): number {
  ready(file);
  return fs.openSync(file, flagsFor(file, flags), mode ?? 0o666);
}

/** fs.createWriteStream, kept in the research. */
export function streamInto(file: string, opts?: Parameters<typeof fs.createWriteStream>[1]): fs.WriteStream {
  ready(file);
  return fs.createWriteStream(file, opts);
}
