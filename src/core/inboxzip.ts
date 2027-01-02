// A whole book saved as one ZIP file into a folder of the shared inbox (spec 105 K6.3): unpacked there before the
// folder is taken, its images then taken by the numbers in their names as any the person saved (core/inboxwait.ts —
// a portal's names with several numbers by the rules strom knows; a name whose number is not known is left lying and
// said, never guessed).
//
// Safely, or not at all: a name outside the folder (an absolute path, a drive, "..") refuses the whole file; so do too
// many files, a file or the whole too large, a file compressed far beyond what a scan is (a ZIP bomb), a name two of its
// files share or a file of that name lying in the folder already, too little free space, a ZIP strom does not read
// (ZIP64, a damaged one). Each such ZIP stays where it is, said with why — nothing of it written. Unpacked: the images
// alone (the ZIP's folders flattened, links and anything else left out), each with the ZIP's time; the ZIP then into the
// system's trash (else a hidden folder beside them) — never deleted for good. A ZIP still being written waits.

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { Env } from "./paths.ts";
import { BadZip, readEntry, readZip, type ZipEntry } from "./zip.ts";
import { IMAGE_FILE_EXT } from "./media.ts";
import { downloadsIn, unsettled } from "./inboxwait.ts";
import { scannedNames, statOf } from "./inboxscan.ts";
import { moveToTrash } from "./trash.ts";
import { writeInto } from "./inside.ts";

/** At most this many files in one ZIP of a book. */
export const ZIP_IN_MAX_FILES = 20_000;
/** At most this large one image unpacked. */
export const ZIP_IN_MAX_FILE = 512 * 1024 * 1024;
/** At most this large a ZIP's images unpacked together. */
export const ZIP_IN_MAX_TOTAL = 32 * 1024 * 1024 * 1024;
/** A file of more than a megabyte compressed more than this many times: no scan is — a ZIP bomb. */
export const ZIP_IN_MAX_RATIO = 50;
/** Left free on the disk after unpacking. */
const ZIP_IN_SPARE = 256 * 1024 * 1024;
/** Where a ZIP unpacked goes when the system's trash cannot take it (hidden: never taken as images). */
export const UNPACKED_DIR = ".strom-unpacked";

export type ZipRefusal = "outside" | "bad" | "zip64" | "too-many" | "too-large" | "bomb" | "same-name" | "exists" | "space" | "no-images";

export interface ZipUnpacked {
  zip: string;
  /** The images written into the folder (their names). */
  images: string[];
  /** Files of it left out: not images. */
  other: number;
  /** Where the ZIP went: the trash, or the hidden folder beside the images. */
  to: "trash" | "aside";
}

export interface ZipRefused {
  zip: string;
  why: ZipRefusal;
  /** The name it is about (a file outside the folder, one lying there already). */
  name?: string;
}

/** The ZIP files lying at the top of a folder (a folder inside it is not looked into). */
export function zipsIn(dir: string): string[] {
  let names: string[];
  try {
    // (the bridge: from the folder's scan while it holds, core/inboxscan.ts)
    names = scannedNames(dir) ?? fs.readdirSync(dir);
  } catch {
    return [];
  }
  return names
    .filter((n) => !n.startsWith(".") && /\.zip$/iu.test(n))
    .map((n) => path.join(dir, n))
    .filter((f) => !!statOf(f)?.file)
    .sort();
}

/** What may not be in a file's name on any system strom runs on (Windows the strictest). */
const BAD_NAME = /[\\/:*?"<>|\u0000-\u001f]/u;

/** The ZIP checked whole: its images and their names in the folder, or why it is refused. Reads only the directory of it. */
export function zipPlan(dir: string, zip: string): { take: { e: ZipEntry; name: string }[]; other: number } | ZipRefused {
  const z = path.basename(zip);
  let entries: ZipEntry[];
  try {
    entries = readZip(zip);
  } catch (err) {
    if (err instanceof BadZip) {
      const m = /ZIP64/iu.test(err.message) ? "zip64" : /outside/iu.test(err.message) ? "outside" : "bad";
      return { zip: z, why: m };
    }
    return { zip: z, why: "bad" };
  }
  if (entries.length > ZIP_IN_MAX_FILES) return { zip: z, why: "too-many" };
  const take: { e: ZipEntry; name: string }[] = [];
  let other = 0;
  let total = 0;
  const names = new Set<string>();
  for (const e of entries) {
    if (e.dir) continue;
    const base = e.name.split("/").pop() ?? "";
    if (e.link || e.name.startsWith("__MACOSX/") || base.startsWith(".") || !IMAGE_FILE_EXT.has(path.extname(base).toLowerCase())) {
      other++;
      continue;
    }
    if (!base || BAD_NAME.test(base) || base === "." || base === "..") return { zip: z, why: "outside", name: e.name };
    if (e.size > ZIP_IN_MAX_FILE) return { zip: z, why: "too-large", name: e.name };
    if (e.size > 1024 * 1024 && e.size > ZIP_IN_MAX_RATIO * Math.max(1, e.csize)) return { zip: z, why: "bomb", name: e.name };
    total += e.size;
    if (total > ZIP_IN_MAX_TOTAL) return { zip: z, why: "too-large" };
    // one name twice (the book's folders flattened), or a file of that name lying there: nothing overwritten
    const key = base.normalize("NFC").toLowerCase();
    if (names.has(key)) return { zip: z, why: "same-name", name: base };
    names.add(key);
    if (fs.existsSync(path.join(dir, base))) return { zip: z, why: "exists", name: base };
    take.push({ e, name: base });
  }
  if (!take.length) return { zip: z, why: "no-images" };
  try {
    const st = fs.statfsSync(dir);
    if (Number(st.bavail) * Number(st.bsize) < total + ZIP_IN_SPARE) return { zip: z, why: "space" };
  } catch {
    // the free space not told: unpacked all the same (a write that fails is said as a damaged one)
  }
  return { take, other };
}

/**
 * Each settled ZIP at the top of the folder unpacked (or refused, said why); one still written counted as settling.
 * Nothing written on a dry run.
 */
export function unpackZips(dir: string, env: Env, o: { now?: number; dryRun?: boolean } = {}): { unpacked: ZipUnpacked[]; refused: ZipRefused[]; settling: number } {
  const out = { unpacked: [] as ZipUnpacked[], refused: [] as ZipRefused[], settling: 0 };
  const zips = zipsIn(dir);
  if (!zips.length) return out;
  const now = o.now ?? Date.now();
  // a ZIP still being downloaded (its placeholder, or written a moment ago): the next look
  const busy = new Set(unsettled(zips, now));
  const downloading = downloadsIn(dir, now).length;
  for (const zip of zips) {
    if (busy.has(zip) || downloading) {
      out.settling++;
      continue;
    }
    const plan = zipPlan(dir, zip);
    if ("why" in plan) {
      out.refused.push(plan);
      continue;
    }
    if (o.dryRun) continue;
    // written beside first (hidden: never taken half), moved in once all are whole
    const stage = path.join(dir, `.strom-unzip-${crypto.randomBytes(4).toString("hex")}`);
    const at = fs.statSync(zip).mtime;
    try {
      fs.mkdirSync(stage);
      for (const { e, name } of plan.take) {
        const to = path.join(stage, name);
        writeInto(to, readEntry(zip, e));
        fs.utimesSync(to, at, at);
      }
      for (const { name } of plan.take) fs.renameSync(path.join(stage, name), path.join(dir, name));
    } catch {
      // a damaged file in it, the disk full: nothing of it left in the folder
      for (const { name } of plan.take) {
        try {
          if (fs.existsSync(path.join(stage, name))) fs.rmSync(path.join(stage, name));
        } catch {
          // left in the hidden folder
        }
      }
      out.refused.push({ zip: path.basename(zip), why: "bad" });
      continue;
    } finally {
      try {
        fs.rmdirSync(stage);
      } catch {
        // not empty: kept hidden
      }
    }
    let to: ZipUnpacked["to"] = "trash";
    try {
      moveToTrash(zip, env);
    } catch {
      to = "aside";
      fs.mkdirSync(path.join(dir, UNPACKED_DIR), { recursive: true });
      fs.renameSync(zip, path.join(dir, UNPACKED_DIR, path.basename(zip)));
    }
    out.unpacked.push({ zip: path.basename(zip), images: plan.take.map((t) => t.name), other: plan.other, to });
  }
  return out;
}

/** Why a ZIP was not unpacked, in a few words (English: the agent's and the log's). */
export const ZIP_REFUSED: Record<ZipRefusal, string> = {
  outside: "a name in it points outside the folder — nothing of it unpacked",
  bad: "damaged, or a kind of ZIP strom does not read",
  zip64: "a ZIP64 file (over 4 GB) strom does not read — unpack it into this folder by hand",
  "too-many": `more than ${ZIP_IN_MAX_FILES} files in it`,
  "too-large": "an image or all of them too large unpacked",
  bomb: "a file in it compressed far beyond what a scan is",
  "same-name": "two of its images have one name",
  exists: "a file of one of its names lies in the folder already",
  space: "too little free space on the disk to unpack it",
  "no-images": "no image in it",
};

/** What was done with the ZIPs of a folder, a line each. */
export function zipLines(z: { unpacked: ZipUnpacked[]; refused: ZipRefused[] }): string[] {
  return [
    ...z.unpacked.map((u) => `${u.zip} unpacked: ${u.images.length} image${u.images.length === 1 ? "" : "s"}${u.other ? ` (${u.other} other file${u.other === 1 ? "" : "s"} left out)` : ""}; the ZIP ${u.to === "trash" ? "put into the trash" : `kept in ${UNPACKED_DIR}/`}`),
    ...z.refused.map((r) => `${r.zip} not unpacked — ${ZIP_REFUSED[r.why]}${r.name ? ` (${r.name})` : ""}; it lies there`),
  ];
}
