// A research handed to someone else: one ZIP file with the tree as it was last
// saved (its history too), the archive scans its records stand on, the images
// nobody can fetch again (saved by hand), the family's photos and originals, the
// batches the Strom app sent them in (their name, people, note) and the
// connectors that fetched the rest. The other scans are left out: the archive
// gives the same scan again when it is needed (strom fetch puts it back, checked).
// No ZIP64: a package over 4 GB is refused before anything is written (ZipTooLarge),
// the whole folder copied takes such a research along.
// Nothing in it names a folder of this computer: the agents' files that do (the tree's permissions and hooks) are left
// out of the tree and of every commit of its history (core/historyfilter.ts), the last commit sealed again; unpacking
// writes them for the computer it goes to.
// The one who gets it unpacks it with strom: into their trees, the images into
// their shared folder, the connectors into their plugins, and takes it over.

import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as git from "./git.ts";
import { connectorsDir } from "./connector.ts";
import { mergeCatalog, regionFile, regionIdOk, regionsOfTree, type Catalog } from "./pastevents.ts";
import { mergePlaceCatalog, placeFile, placeKeyOf, placeKeyOk, type PlaceCatalog } from "./placehistory.ts";
import { diskFull, StromError, UsageError } from "./errors.ts";
import { commitSeal, createKey, SEAL_TRAILER, verifyCommitSeal } from "./seal.ts";
import { safeFolderName } from "./text.ts";
import { Tree, VERSION } from "./tree.ts";
import { ADOPTED_COMMIT, sealedElsewhere, verifyFull } from "./integrity.ts";
import { BadZip, readEntry, readZip, safeEntryName, unzipTo, ZipOver, ZipTooLarge, ZipWriter, ZIP_MAX_BYTES, ZIP_MAX_FILES, type ZipLimits } from "./zip.ts";
import { BATCH_ID, listBatches } from "./batches.ts";
import type { Input, Media, Place, Source } from "./model.ts";
import { readJsonIfExists } from "./json.ts";
import { treeIdOk, type Env } from "./paths.ts";
import { workingRel } from "./treemedia.ts";
import { freeBytes } from "./originals.ts";
import { dropReflogs, historyHas, rewriteWithout } from "./historyfilter.ts";
import { MACHINE_AGENT_FILES } from "../agents/files.ts";
import { copyInto, writeInto } from "./inside.ts";
import { addAll } from "./longlists.ts";

export const PACK_MANIFEST = "strom-pack.json";
const MB = 1024 * 1024;
/**
 * The most a package of a whole research may hold, checked on the ZIP's list before anything of it is unpacked: what
 * strom itself packs (4 GB, 65 535 files; hundreds of scans and the whole history), a little over for what it does not
 * count, and nothing packed so small as only a ZIP bomb is. Over it the folder a system unpacked still goes.
 */
export const PACK_ZIP: ZipLimits = { files: ZIP_MAX_FILES, total: ZIP_MAX_BYTES + 256 * MB, list: 64 * MB, name: 1000, ratio: 200 };
/** The manifest names each image: 65 535 of them are some 6 MB. */
const MANIFEST_MAX = 32 * MB;
export const INSTALL_WINDOWS = "irm https://raw.githubusercontent.com/ACiDekCZ/strom-research/main/install/install.ps1 | iex";
export const INSTALL_UNIX = "curl -fsSL https://raw.githubusercontent.com/ACiDekCZ/strom-research/main/install/install.sh | sh";

export interface PackManifest {
  kind: "strom-research-pack";
  format: 1;
  tree: { id: string; name: string; lang: string };
  /** The tree's folder in the package. */
  folder: string;
  created: string;
  strom: string;
  commit: string;
  images: "records" | "all";
  /** Files of the shared folder in the package (media/…). */
  media: string[];
  connectors: string[];
  /** The catalogs of the regions of history the tree's places belong to (shared/history/regions/<id>.json); merged on unpack, never written over. */
  history?: string[];
  /** The catalogs of the history of the tree's places (shared/history/places/<key>.json); merged on unpack, never written over. */
  places?: string[];
  /** Images left out (the archive gives them again). */
  left: { count: number; bytes: number };
  /** The batches of the Strom app the family's material came in (<folder>/.strom/batches/<id>.json); none before 1.35. */
  batches?: string[];
}

export interface PackPlan {
  /** Shared-relative files to take, with their size; `family`: the family's photos and originals, not an archive scan. */
  media: { file: string; size: number; family: boolean }[];
  /** The batches of the Strom app that go along (.strom/batches/<id>.json). */
  batches: string[];
  connectors: string[];
  left: { count: number; bytes: number; connectors: number };
  /** Shared-relative files the tree names that are not on this computer. */
  missing: string[];
}

/** An archive's scan: an image of a book (its record set), or one a connector fetched — not the family's photo or original. */
export function isScan(m: { recordset?: string; fetched?: unknown }): boolean {
  return !!m.recordset || !!m.fetched;
}

/** What goes into a package of this tree: every image (all), or the ones its records stand on and the ones nobody can fetch again. */
export function packPlan(tree: Tree, shared: string, all: boolean): PackPlan {
  const media = tree.list<Media>("media");
  const cited = new Set<string>();
  for (const s of tree.list<Source>("source")) {
    if (s.retracted) continue;
    for (const id of s.media ?? []) cited.add(id);
    for (const c of s.clips ?? []) cited.add(c.media);
  }
  // an image's other copies and parts go along: a view uses the sharpest
  const citedImages = new Set(media.filter((m) => cited.has(m.id) && m.recordset && m.image !== undefined).map((m) => `${m.recordset}:${m.image}`));
  const take = new Map<string, { size: number; family: boolean }>();
  const missing = new Set<string>();
  // a file both a scan and the family's (the same content) is the family's: said so where it goes
  const add = (file: string, size: number, family: boolean) => {
    if (fs.existsSync(path.join(shared, file))) take.set(file, { size, family: family || !!take.get(file)?.family });
    else missing.add(file);
  };
  let leftCount = 0;
  let leftBytes = 0;
  const connectors = new Set<string>();
  for (const m of media) {
    if (m.fetched) connectors.add(m.fetched.connector);
    const needed = all || cited.has(m.id) || !m.fetched || citedImages.has(`${m.recordset}:${m.image}`);
    if (needed) add(m.file, m.size, !isScan(m));
    else {
      leftCount++;
      leftBytes += m.size;
    }
  }
  // the family's material kept in the shared store
  // …and the working copy the Strom app shows of a record of its tree (spec 108): the original and it go together
  for (const i of tree.list<Input>("input")) {
    if (i.file?.startsWith("media:")) add(i.file.slice(6), i.size ?? 0, true);
    if (i.working) add(workingRel(shared, i.working), i.working.bytes, true);
  }
  const have = [...connectors].filter((c) => fs.existsSync(path.join(connectorsDir(shared), c, "connector.json")));
  return {
    media: [...take].map(([file, t]) => ({ file, size: t.size, family: t.family })).sort((a, b) => a.file.localeCompare(b.file)),
    batches: listBatches(tree.root)
      .map((b) => b.id)
      .filter((id) => BATCH_ID.test(id)),
    connectors: have.sort(),
    left: { count: leftCount, bytes: leftBytes, connectors: connectors.size - have.length },
    missing: [...missing],
  };
}

/** The files under a folder, and its empty folders ending in "/" (git needs them). */
function walk(dir: string, rel = ""): string[] {
  const out: string[] = [];
  const entries = fs.readdirSync(path.join(dir, rel), { withFileTypes: true });
  for (const e of entries) {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) {
      if (e.name === "node_modules") continue;
      addAll(out, walk(dir, r));
    } else if (e.isFile() && e.name !== ".DS_Store") out.push(r);
  }
  if (rel && !entries.length) out.push(`${rel}/`);
  return out;
}

/** The size and number of the files under a folder, as walk() takes them. */
function measure(dir: string): { bytes: number; files: number } {
  let bytes = 0;
  const all = walk(dir);
  for (const f of all) if (!f.endsWith("/")) bytes += fs.statSync(path.join(dir, ...f.split("/"))).size;
  return { bytes, files: all.length };
}

/** The most a package may hold: a ZIP without ZIP64, lower where STROM_PACK_MAX_BYTES says (never higher). */
function packMax(env: Env): number {
  const n = Number(env.STROM_PACK_MAX_BYTES);
  return Number.isFinite(n) && n > 0 ? Math.min(n, ZIP_MAX_BYTES) : ZIP_MAX_BYTES;
}

function addTree(zip: ZipWriter, prefix: string, dir: string): void {
  for (const f of walk(dir)) {
    if (f.endsWith("/")) zip.addDir(`${prefix}/${f}`);
    else zip.addFile(`${prefix}/${f}`, path.join(dir, ...f.split("/")));
  }
}

/**
 * What the one who gets the package starts with a double click once it is unpacked: strom installed where it is
 * not (the official installer, nothing else), the research put in place from the folder the launcher lies in,
 * then strom. `say`: the two sentences it may need, in the research language.
 */
export function launchers(say: { extract: string; failed: string }): { name: string; text: string; mode: number }[] {
  const cmd = [
    "@echo off",
    "chcp 65001 >nul",
    'cd /d "%~dp0"',
    'if exist "%~dp0' + PACK_MANIFEST + '" goto found',
    `echo ${say.extract}`,
    "pause",
    "exit /b 1",
    ":found",
    'set "STROM="',
    'for /f "delims=" %%i in (\'where strom.cmd 2^>nul\') do if not defined STROM set "STROM=%%i"',
    'if not defined STROM if exist "%LOCALAPPDATA%\\Programs\\Strom\\strom.cmd" set "STROM=%LOCALAPPDATA%\\Programs\\Strom\\strom.cmd"',
    "if defined STROM goto run",
    `powershell -NoProfile -ExecutionPolicy Bypass -Command "$env:STROM_INSTALL_ONLY='1'; ${INSTALL_WINDOWS}"`,
    'if exist "%LOCALAPPDATA%\\Programs\\Strom\\strom.cmd" set "STROM=%LOCALAPPDATA%\\Programs\\Strom\\strom.cmd"',
    "if defined STROM goto run",
    `echo ${say.failed}`,
    "pause",
    "exit /b 1",
    ":run",
    'call "%STROM%" unpack "%~dp0."',
    'call "%STROM%"',
    "",
  ].join("\r\n");
  const sh = [
    "#!/bin/bash",
    'cd "$(dirname "$0")" || exit 1',
    'if [ ! -f "' + PACK_MANIFEST + '" ]; then echo "' + say.extract.replace(/"/g, "'") + '"; read -r _; exit 1; fi',
    'STROM="$(command -v strom || true)"',
    '[ -z "$STROM" ] && [ -x "$HOME/.local/bin/strom" ] && STROM="$HOME/.local/bin/strom"',
    'if [ -z "$STROM" ]; then',
    `  ${INSTALL_UNIX.replace(/\| sh$/, "| STROM_INSTALL_ONLY=1 sh")}`,
    '  [ -x "$HOME/.local/bin/strom" ] && STROM="$HOME/.local/bin/strom"',
    "fi",
    'if [ -z "$STROM" ]; then echo "' + say.failed.replace(/"/g, "'") + '"; read -r _; exit 1; fi',
    '"$STROM" unpack "$(pwd)"',
    '"$STROM"',
    "",
  ].join("\n");
  return [
    { name: "Windows.cmd", text: cmd, mode: 0o755 },
    { name: "macOS.command", text: sh, mode: 0o755 },
    { name: "Linux.sh", text: sh, mode: 0o755 },
  ];
}

/** Write the package. `readme`: the file name and text for the person who gets it; `say`: what its launchers may need to say. */
export function writePack(
  tree: Tree,
  shared: string,
  out: string,
  opts: { all: boolean; readme: { name: string; text: string }; say: { extract: string; failed: string } },
): { file: string; bytes: number; manifest: PackManifest; plan: PackPlan } {
  const plan = packPlan(tree, shared, opts.all);
  const folder = safeFolderName(tree.config.name) || "tree";
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "strom-pack-"));
  const zip = new ZipWriter(out);
  try {
    // the tree as it was last saved, its history too — never what is half written
    const clone = path.join(tmp, folder);
    const r = git.runGit(tmp, ["clone", "--quiet", "--no-hardlinks", tree.root, clone]);
    if (r.status !== 0) throw new StromError(`could not copy the tree: ${r.stderr.trim()}`);
    git.runGit(clone, ["remote", "remove", "origin"]);
    const repo = withoutThisComputer(tree, clone, path.join(tmp, "history", folder));
    dropReflogs(repo);
    git.runGit(repo, ["gc", "--quiet", "--prune=now"]);
    const commit = git.runGit(repo, ["rev-parse", "HEAD"]).stdout.trim();
    // over 4 GB (or 65 535 files) is no ZIP strom writes: said before a byte of it is written
    const sizes = [measure(repo), ...plan.connectors.map((c) => measure(path.join(connectorsDir(shared), c)))];
    const bytes = sizes.reduce((s, x) => s + x.bytes, 0) + plan.media.reduce((s, m) => s + m.size, 0);
    const files = sizes.reduce((s, x) => s + x.files, 0) + plan.media.length + plan.batches.length + 8;
    if (bytes > packMax(tree.env) || files >= ZIP_MAX_FILES) throw new ZipTooLarge("the package would be over 4 GB or 65 535 files");
    const manifest: PackManifest = {
      kind: "strom-research-pack",
      format: 1,
      tree: { id: tree.config.id, name: tree.config.name, lang: tree.config.lang },
      folder,
      created: new Date().toISOString(),
      strom: VERSION,
      commit,
      images: opts.all ? "all" : "records",
      media: plan.media.map((m) => m.file),
      connectors: plan.connectors,
      left: { count: plan.left.count, bytes: plan.left.bytes },
      ...(plan.batches.length ? { batches: plan.batches } : {}),
    };
    const regions = regionsOfTree(tree).filter((id) => fs.existsSync(regionFile(shared, id)));
    if (regions.length) manifest.history = regions;
    const places = [...new Set(tree.list<Place>("place").filter((p) => !p.retracted).map((p) => placeKeyOf(tree, p)))].filter((k) => fs.existsSync(placeFile(shared, k)));
    if (places.length) manifest.places = places;
    // CRLF: Notepad of an older Windows shows it right too
    zip.add(opts.readme.name, Buffer.from(opts.readme.text.replace(/\n/g, "\r\n"), "utf8"));
    for (const l of launchers(opts.say)) zip.add(l.name, Buffer.from(l.text, "utf8"), { mode: l.mode });
    zip.add(PACK_MANIFEST, Buffer.from(JSON.stringify(manifest, null, 2) + "\n", "utf8"));
    addTree(zip, folder, repo);
    // the batches beside the tree, where strom keeps them (.strom, not its data): unpacking puts them in place
    for (const id of plan.batches) zip.addFile(`${folder}/.strom/batches/${id}.json`, path.join(tree.root, ".strom", "batches", `${id}.json`));
    for (const m of plan.media) zip.addFile(`shared/${m.file}`, path.join(shared, ...m.file.split("/")));
    for (const c of plan.connectors) {
      addTree(zip, `shared/plugins/connectors/${c}`, path.join(connectorsDir(shared), c));
    }
    for (const id of regions) zip.addFile(`shared/history/regions/${id}.json`, regionFile(shared, id));
    for (const key of places) zip.addFile(`shared/history/places/${key}.json`, placeFile(shared, key));
    zip.close();
    return { file: out, bytes: fs.statSync(out).size, manifest, plan };
  } catch (e) {
    zip.abort();
    throw e;
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

/**
 * The copy of the tree without anything that names this computer's folders: the agents' files (MACHINE_AGENT_FILES)
 * gone from it and from every commit of its history, into a new repository at `to` (the copy as it is when its history
 * never had one). The last commit sealed again where this computer's key sealed it (the tree's own hash changed): a
 * backup unpacked on this computer again is the tree as it was, never taken over (`strom trees remove`). The commits
 * before it keep their old seals — only the last one is checked.
 */
function withoutThisComputer(tree: Tree, clone: string, to: string): string {
  if (!historyHas(clone, MACHINE_AGENT_FILES)) return clone;
  const before = git.runGit(clone, ["log", "-1", "--format=%T%x00%B"]).stdout;
  const [treeHash = "", ...rest] = before.split("\0");
  const sealed = tree.key !== undefined && verifyCommitSeal(tree.key, treeHash.trim(), rest.join("\0"));
  rewriteWithout(clone, to, MACHINE_AGENT_FILES);
  if (sealed) reseal(to, tree.key!);
  return to;
}

/** The last commit of a repository with its seal made again for its tree as it is now (its branch moved to it). */
function reseal(dir: string, key: Buffer): void {
  const failed = (what: string, said: string) => new StromError(`could not seal the copy of the tree (${what}): ${said.trim()}`);
  const branch = git.runGit(dir, ["symbolic-ref", "-q", "HEAD"]).stdout.trim();
  const old = git.runGit(dir, ["rev-parse", "HEAD"]).stdout.trim();
  const treeHash = git.runGit(dir, ["rev-parse", "HEAD^{tree}"]).stdout.trim();
  const raw = git.runGit(dir, ["cat-file", "commit", "HEAD"]);
  if (!branch || !old || !treeHash || raw.status !== 0) throw failed("its last commit", raw.stderr);
  const trailer = new RegExp(`^${SEAL_TRAILER}: [0-9a-f]{32}[ \\t]*$`, "mu");
  if (!trailer.test(raw.stdout)) throw failed("its last commit", "no seal");
  const made = git.runGit(dir, ["hash-object", "-t", "commit", "-w", "--stdin"], raw.stdout.replace(trailer, commitSeal(key, treeHash)));
  const next = made.stdout.trim();
  if (made.status !== 0 || !next) throw failed("git hash-object", made.stderr);
  const moved = git.runGit(dir, ["update-ref", branch, next, old]);
  if (moved.status !== 0) throw failed("git update-ref", moved.stderr);
}

/** Cut short, empty, or of another program: what it is and what to ask for, as strom task accept says it. */
const badPack = (src: string, detail: string): UsageError =>
  new UsageError(`the file is damaged or not one strom made (${detail}) — nothing of it was taken`, { hint: "ask for the file again, sent as a file as it is", code: "pack.bad", params: { what: path.basename(src) }, details: { detail } });

const overPack = (src: string, detail: string): UsageError =>
  new UsageError(`the ZIP file holds more than strom unpacks (${detail}) — nothing of it was taken`, {
    hint: 'from somebody known: unpack it with the system, then strom unpack "<the folder>"',
    code: "pack.over",
    params: { what: path.basename(src) },
    details: { detail },
  });

/** What a file system says of a name it cannot hold, or of a file where a folder is: the package's fault, not the disk's. */
const NAME_ERRORS = new Set(["EEXIST", "ENOTDIR", "EISDIR", "ENAMETOOLONG", "EINVAL"]);

/** What reading the package threw, said as what is wrong with it; anything else as it is. */
function asRefusal(src: string, e: unknown): unknown {
  if (e instanceof ZipOver && !["twice", "link", "packed"].includes(e.what)) return overPack(src, e.message);
  if ((e instanceof BadZip && !e.code) || e instanceof SyntaxError) return badPack(src, e.message);
  const code = (e as NodeJS.ErrnoException)?.code;
  return !(e instanceof StromError) && code && NAME_ERRORS.has(code) ? badPack(src, `a name in it cannot be written here: ${code}`) : e;
}

/** One folder's name and no path. */
const isName = (v: unknown): v is string => typeof v === "string" && !v.includes("/") && v !== "" && safeEntryName(v) === v;

/**
 * The manifest as strom writes it. The file is somebody else's: each path in it leads where strom puts such a file —
 * an image under media/, a connector and the tree into a folder of one name —, or nothing of the package is taken.
 */
function readManifest(src: string, text: string): PackManifest {
  const m = JSON.parse(text) as PackManifest;
  if (m?.kind !== "strom-research-pack" || !m.tree?.id || !m.folder) throw new UsageError("this is not a research packed by strom");
  if (m.format > 1) throw new UsageError("this package is of a newer strom", { hint: "strom update" });
  const list = (v: unknown): v is unknown[] => Array.isArray(v);
  if (typeof m.tree.name !== "string" || typeof m.created !== "string" || !m.left || !list(m.media) || !list(m.connectors) || [m.history, m.places, m.batches].some((v) => v !== undefined && !list(v)))
    throw badPack(src, `${PACK_MANIFEST} is not as strom writes it`);
  if (!isName(m.folder)) throw badPack(src, `a folder outside the package: ${String(m.folder)}`);
  const media = m.media.map((f) => {
    const name = typeof f === "string" ? safeEntryName(f) : undefined;
    if (!name?.startsWith("media/") || name.endsWith("/")) throw badPack(src, `an image outside the package: ${String(f)}`);
    return name;
  });
  const outside = m.connectors.find((c) => !isName(c));
  if (outside !== undefined) throw badPack(src, `a connector outside the package: ${String(outside)}`);
  return { ...m, media };
}

/** Refused before a byte is written when the disk of `dir` has no room for so much. */
function roomFor(dir: string, bytes: number): void {
  const free = freeBytes(dir);
  if (free !== undefined && free < bytes) throw diskFull(dir);
}

function sameDisk(a: string, b: string): boolean {
  try {
    return fs.statSync(a).dev === fs.statSync(b).dev;
  } catch {
    return false; // one of them not made yet
  }
}

/** The first link in a folder or the folder itself being one (a symbolic link, a junction of Windows), its path said from `base`. */
function linkIn(base: string, rel: string): string | undefined {
  const at = path.join(base, rel);
  const st = fs.lstatSync(at, { throwIfNoEntry: false });
  if (!st) return undefined;
  if (st.isSymbolicLink()) return rel;
  if (!st.isDirectory()) return undefined;
  for (const e of fs.readdirSync(at, { withFileTypes: true })) {
    const link = e.isSymbolicLink() ? path.join(rel, e.name) : e.isDirectory() ? linkIn(base, path.join(rel, e.name)) : undefined;
    if (link) return link;
  }
  return undefined;
}

/**
 * What of a package's folder is taken — its manifest, the tree, shared/ — holds no link, as its ZIP may not: a link
 * would bring a file of this computer into the research, or have strom write through it. What lies beside is not looked at
 * (a package unpacked straight into a folder of the person's).
 */
function noLinks(src: string, dir: string, ...taken: string[]): void {
  for (const rel of taken) {
    const link = linkIn(dir, rel);
    if (link) throw badPack(src, `${link.split(path.sep).join("/")} is a link`);
  }
}

/** The tree's folder in a package: the manifest's, or, where a system unpacked the names in another code page, the one folder with a tree in it. */
function treeIn(src: string, m: PackManifest): string {
  if (fs.existsSync(path.join(src, m.folder, "strom.json"))) return m.folder;
  const trees = fs.readdirSync(src, { withFileTypes: true }).filter((e) => e.isDirectory() && fs.existsSync(path.join(src, e.name, "strom.json")));
  if (trees.length !== 1) throw new UsageError(`the package has no tree ${m.folder}`);
  return trees[0]!.name;
}

/** A package given as the ZIP file or the folder a system unpacked it into: its manifest and where it lies. */
export function findPack(src: string): { manifest: PackManifest; dir: string; zip?: string; tmp?: string } {
  if (!fs.existsSync(src)) throw new UsageError(`there is no ${src}`, { hint: "the ZIP file that came (dragged into the terminal)", code: "pack.missing", params: { path: src } });
  try {
    if (fs.statSync(src).isDirectory()) {
      // the folder itself, or the one folder a system's unpacking put around it
      const candidates = [src, ...fs.readdirSync(src, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => path.join(src, e.name))];
      const dir = candidates.find((d) => fs.existsSync(path.join(d, PACK_MANIFEST)));
      if (!dir) throw new UsageError(`no ${PACK_MANIFEST} in ${src}: not a research packed by strom`, { hint: "the ZIP file that came", code: "pack.no-manifest", params: { manifest: PACK_MANIFEST, path: src } });
      noLinks(src, dir, PACK_MANIFEST);
      return { manifest: readManifest(src, fs.readFileSync(path.join(dir, PACK_MANIFEST), "utf8")), dir };
    }
    const entries = readZip(src, PACK_ZIP);
    // the package's own is the one nearest the top: the tree may keep a file of that name among its notes
    const depth = (name: string) => name.split("/").length;
    const m = entries.filter((e) => !e.dir && path.posix.basename(e.name) === PACK_MANIFEST).sort((a, b) => depth(a.name) - depth(b.name))[0];
    if (!m) throw badPack(src, "this ZIP file holds no research packed by strom");
    if (m.size > MANIFEST_MAX) throw overPack(src, `${PACK_MANIFEST} of ${m.size} bytes`);
    // what it is, before anything of it is written
    const manifest = readManifest(src, readEntry(src, m).toString("utf8"));
    roomFor(os.tmpdir(), entries.reduce((n, e) => n + e.size, 0));
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-unpack-"));
    try {
      unzipTo(src, dir, entries);
    } catch (e) {
      fs.rmSync(dir, { recursive: true, force: true });
      throw e;
    }
    return { manifest, zip: src, dir: path.join(dir, ...m.name.split("/").slice(0, -1)), tmp: dir };
  } catch (e) {
    throw asRefusal(src, e);
  }
}

export interface Unpacked {
  root: string;
  name: string;
  images: number;
  imagesHad: number;
  connectors: string[];
  connectorsKept: string[];
  adopted: boolean;
  /** The events of history taken into this computer's catalogs (those it had stay as they are). */
  historyEvents: number;
  /** The batches of the Strom app put back beside the tree. */
  batches: number;
}

/**
 * Put a package in place: the tree into the trees folder (a free name), its images into the shared store (each
 * checked against its name, the SHA-256 of its content), its connectors into the plugins where there is none of
 * that name; then check the tree whole and take it over on this computer. Nothing is left half done.
 */
/** The tree's folder among the trees: its name, or with (2), (3)… when that is taken. */
export function freeRoot(treesDir: string, name: string): string {
  const base = safeFolderName(name) || "tree";
  let root = path.join(treesDir, base);
  for (let n = 2; fs.existsSync(root); n++) root = path.join(treesDir, `${base} (${n})`);
  return root;
}

export function unpack(pack: { manifest: PackManifest; dir: string }, treesDir: string, shared: string, env: Env): Unpacked {
  const src = pack.dir;
  const m = pack.manifest;
  const folder = treeIn(src, m);
  const from = path.join(src, folder);
  noLinks(src, src, folder, "shared");
  // the id names the file of its seal key on this computer: a name, and the one the person was asked about
  const id = readJsonIfExists<{ id?: unknown }>(path.join(from, "strom.json"))?.id;
  if (!treeIdOk(id) || id !== m.tree.id) throw badPack(src, "the id in strom.json is not as strom writes it");
  const root = freeRoot(treesDir, m.tree.name);
  fs.mkdirSync(treesDir, { recursive: true });
  const media: { from: string; to: string }[] = [];
  for (const f of m.media) {
    const file = path.join(src, "shared", ...f.split("/"));
    if (!fs.existsSync(file)) throw new StromError(`the package is missing ${f}`);
    const sha = path.basename(f).replace(/\.[^.]+$/, "");
    if (/^[0-9a-f]{64}$/.test(sha) && crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex") !== sha)
      throw new StromError(`${f} in the package is not the image its name says — damaged on the way?`, { hint: "ask for the package again" });
    media.push({ from: file, to: path.join(shared, ...f.split("/")) });
  }
  // room for all of it before a byte is written: an image cut short would stand in the store as whole
  const images = media.reduce((n, x) => n + (fs.existsSync(x.to) ? 0 : fs.statSync(x.from).size), 0);
  roomFor(shared, images);
  roomFor(treesDir, measure(from).bytes + (sameDisk(treesDir, shared) ? images : 0));
  try {
    fs.cpSync(from, root, { recursive: true, errorOnExist: true });
    const batches = keepBatchesOnly(root, m.batches ?? []);
    const tree = Tree.open(root, env);
    // taken over on another computer since this one had it (its key is still here): checked and taken over as any other
    const elsewhere = sealedElsewhere(tree);
    const bad = verifyFull(tree, { elsewhere }).findings.filter((f) => f.level === "error");
    if (bad.length) throw new StromError(`the tree in the package does not check out: ${bad[0]!.message}${bad.length > 1 ? ` (+${bad.length - 1})` : ""}`, { hint: "ask for the package again" });
    let adopted = false;
    if (!tree.key || elsewhere) {
      tree.withTreeLock(() => {
        if (!tree.key) createKey(env, tree.config.id);
        tree.reloadKey();
        tree.appendOp({ op: "seal.adopt", targets: [], files: [], summary: "Tree adopted on this computer (unpacked)" });
        tree.commit(ADOPTED_COMMIT);
      });
      adopted = true;
    }
    let imagesHad = 0;
    for (const x of media) {
      if (fs.existsSync(x.to)) {
        imagesHad++;
        continue;
      }
      fs.mkdirSync(path.dirname(x.to), { recursive: true });
      copyInto(x.from, x.to);
    }
    const connectors: string[] = [];
    const kept: string[] = [];
    for (const c of m.connectors) {
      const to = path.join(connectorsDir(shared), c);
      if (fs.existsSync(to)) {
        kept.push(c);
        continue;
      }
      fs.cpSync(path.join(src, "shared", "plugins", "connectors", c), to, { recursive: true });
      connectors.push(c);
    }
    let historyEvents = 0;
    for (const id of m.history ?? []) {
      if (!regionIdOk(id)) continue;
      const file = path.join(src, "shared", "history", "regions", `${id}.json`);
      let given: Catalog | undefined;
      try {
        given = JSON.parse(fs.readFileSync(file, "utf8")) as Catalog;
      } catch {
        continue; // a catalog missing or damaged: the research is whole without it (its events are found again)
      }
      if (given?.region?.id !== id) continue;
      historyEvents += mergeCatalog(shared, given).added;
    }
    for (const key of m.places ?? []) {
      if (!placeKeyOk(key)) continue;
      let given: PlaceCatalog | undefined;
      try {
        given = JSON.parse(fs.readFileSync(path.join(src, "shared", "history", "places", `${key}.json`), "utf8")) as PlaceCatalog;
      } catch {
        continue; // as a region's: the research is whole without it
      }
      if (given?.place?.key !== key) continue;
      historyEvents += mergePlaceCatalog(shared, given).added;
    }
    return { root, name: tree.config.name, images: media.length - imagesHad, imagesHad, connectors, connectorsKept: kept, adopted, historyEvents, batches };
  } catch (e) {
    fs.rmSync(root, { recursive: true, force: true });
    throw e;
  }
}

/**
 * Of strom's working folder a package brings only the batches its manifest names, each a batch of this name (a file
 * damaged on the way or anything else there is not kept: this computer makes its own). How many are kept.
 */
function keepBatchesOnly(root: string, named: string[]): number {
  const work = path.join(root, ".strom");
  if (!fs.existsSync(work)) return 0;
  const want = new Set(named.filter((id) => BATCH_ID.test(id)));
  const kept: { id: string; text: string }[] = [];
  for (const id of want) {
    try {
      const text = fs.readFileSync(path.join(work, "batches", `${id}.json`), "utf8");
      const b = JSON.parse(text) as { id?: unknown; inputs?: unknown };
      if (b.id === id && Array.isArray(b.inputs)) kept.push({ id, text });
    } catch {
      // not in the package, or damaged: its inputs keep their batch's mark, the rest is gone
    }
  }
  fs.rmSync(work, { recursive: true, force: true });
  if (!kept.length) return 0;
  fs.mkdirSync(path.join(work, "batches"), { recursive: true });
  for (const b of kept) writeInto(path.join(work, "batches", `${b.id}.json`), b.text);
  return kept.length;
}

/**
 * The files of the shared store a tree names (its images, the family's material kept there), by its folder alone, each
 * with its size and whether it is the family's photo or original (not an archive scan; a file both is the family's).
 */
export function sharedFilesOf(root: string): Map<string, { size: number; family: boolean }> {
  const out = new Map<string, { size: number; family: boolean }>();
  const put = (file: string, size: number, family: boolean) => out.set(file, { size, family: family || !!out.get(file)?.family });
  const read = (dir: string, f: (r: { file?: string; size?: number; recordset?: string; fetched?: unknown }) => void) => {
    let names: string[] = [];
    try {
      names = fs.readdirSync(path.join(root, "data", dir)).filter((n) => n.endsWith(".json"));
    } catch {
      return;
    }
    for (const n of names)
      try {
        f(JSON.parse(fs.readFileSync(path.join(root, "data", dir, n), "utf8")) as { file?: string; size?: number; recordset?: string; fetched?: unknown });
      } catch {
        // an unreadable record names nothing
      }
  };
  read("images", (m) => m.file && put(m.file, m.size ?? 0, !isScan(m)));
  read("inputs", (i) => {
    if (i.file?.startsWith("media:")) put(i.file.slice(6), i.size ?? 0, true);
    const w = (i as { working?: { sha?: unknown; mime?: unknown; bytes?: unknown } }).working;
    if (w && typeof w.sha === "string" && /^[0-9a-f]{64}$/u.test(w.sha) && typeof w.mime === "string") put(workingRel(undefined, { sha: w.sha, mime: w.mime }), typeof w.bytes === "number" ? w.bytes : 0, true);
  });
  return out;
}

/** The files of the shared store only this tree names — none of the other trees (their folders) does. */
export function onlyItsFiles(root: string, others: string[], shared: string): { file: string; size: number; family: boolean }[] {
  const theirs = new Set<string>();
  for (const o of others) for (const f of sharedFilesOf(o).keys()) theirs.add(f);
  return [...sharedFilesOf(root)].filter(([f]) => !theirs.has(f) && fs.existsSync(path.join(shared, f))).map(([file, x]) => ({ file, size: x.size, family: x.family }));
}
