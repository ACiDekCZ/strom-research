// strom fixes image-pages (1221): a source of a scan linked its book at the archive, not the image its entry is on —
// the Strom app opened the book's first image. Found (core/imagepages.ts): each source whose address is its book's, with
// the image's page strom can tell for certain (the image's own page, one address between the book's known pages, the
// archive's shape every known page follows). Set right on a person's word alone: the source's address the image's
// page. Left and said why: a source the person wrote (the Strom app's, a reading or a write of their own), no image
// number, no page of the book known, the known pages not one address, outside them. Free, nothing fetched; kept for its
// undo (IMAGE_PAGES_FILE): the book's address put back where the page is still as written.

import fs from "node:fs";
import path from "node:path";
import type { Source, TreeConfig } from "./model.ts";
import { now, type Tree } from "./tree.ts";
import { bookLinks, type NoPageWhy, type PageWay } from "./imagepages.ts";
import { bulkWrites, userReading } from "./readers.ts";

/** The strom that sets them right. */
export const IMAGE_PAGES_SINCE = "1.45.0";
/** Where the fix keeps what it wrote, for its undo (sealed like the rest of quality/; travels with the research). */
export const IMAGE_PAGES_FILE = "quality/image-pages.json";

/**
 * One source whose address becomes its image's page: the book's address it had (none: a source of no address of its
 * own, its book's address its page in the archive — the undo takes the address off again), the page, how it is known.
 */
export interface ImagePageFix {
  source: string;
  title: string;
  image: number;
  from?: string;
  to: string;
  way: PageWay;
}

/** One left as it is, with why: the person's own source, or a page strom cannot tell. */
export interface ImagePageLeft {
  source: string;
  title: string;
  image?: number;
  why: NoPageWhy | "user";
}

interface ImagePagesFile {
  v: 1;
  /** Each time the fix wrote pages, newest last. */
  runs: { at: string; version: string; items: ImagePageFix[] }[];
}

/**
 * The sources a person wrote: the Strom app's, one the user read, and one a write of "user" of its own made or edited
 * (no run of many — core/readers.ts bulkWrites: an import, the conversion of an old research, a batch).
 */
export function personSources(tree: Tree): Set<string> {
  const out = new Set<string>();
  for (const s of tree.list<Source>("source")) if (s.app || userReading(s)) out.add(s.id);
  const bulk = bulkWrites(tree);
  for (const o of tree.readOps()) {
    if (o.by !== "user" || (o.op !== "source.add" && o.op !== "source.edit") || bulk.has(o.sig)) continue;
    for (const id of o.targets) out.add(id);
  }
  return out;
}

/** What the fix finds: the sources set right, those left with why. */
export function imagePageFixes(tree: Tree): { fixes: ImagePageFix[]; left: ImagePageLeft[] } {
  const links = bookLinks(tree);
  const fixes: ImagePageFix[] = [];
  const left: ImagePageLeft[] = [];
  if (!links.length) return { fixes, left };
  const person = personSources(tree);
  for (const l of links) {
    const base = { source: l.source, title: l.title, ...(l.image !== undefined ? { image: l.image } : {}) };
    if (person.has(l.source)) left.push({ ...base, why: "user" });
    else if ("why" in l.page) left.push({ ...base, why: l.page.why });
    else fixes.push({ source: l.source, title: l.title, image: l.image!, ...(l.from !== undefined ? { from: l.from } : {}), to: l.page.url, way: l.page.way });
  }
  return { fixes, left };
}

function readFile(tree: Tree): ImagePagesFile {
  try {
    const f = JSON.parse(fs.readFileSync(path.join(tree.root, ...IMAGE_PAGES_FILE.split("/")), "utf8")) as Partial<ImagePagesFile>;
    return { v: 1, runs: Array.isArray(f.runs) ? f.runs : [] };
  } catch {
    return { v: 1, runs: [] };
  }
}

const fileContent = (f: ImagePagesFile) => JSON.stringify(f, null, 2) + "\n";

/** The records written, each in an operation of its own, the file kept for the undo with the last — one commit, by the caller. */
function write(tree: Tree, records: { rec: Source; summary: string }[], file: ImagePagesFile, config: ((c: TreeConfig) => void) | undefined, reason: string, none: string): void {
  const kept = [{ rel: IMAGE_PAGES_FILE, content: fileContent(file) }];
  if (!records.length) {
    tree.putMany([], kept, { op: "fix.decide", targets: [], summary: none }, config);
    return;
  }
  records.forEach(({ rec, summary }, i) => {
    const last = i === records.length - 1;
    tree.putMany([rec], last ? kept : [], { op: "source.edit", targets: [rec.id], summary, reason }, last ? config : undefined);
  });
}

/**
 * The fix: each source found gets its image's page for its address — one changed since it was found (its address another,
 * retracted, merged) is left and counted. Inside withTreeLock.
 */
export function applyImagePages(tree: Tree, items: ImagePageFix[], version: string, config?: (c: TreeConfig) => void): { changed: number; records: number; left: number } {
  const records: { rec: Source; summary: string }[] = [];
  const done: ImagePageFix[] = [];
  let left = 0;
  for (const it of items) {
    const was = tree.get<Source>(it.source);
    if (!was || was.type !== "source" || was.retracted || was.mergedInto || (was.url ?? undefined) !== (it.from ?? undefined)) {
      left++;
      continue;
    }
    records.push({ rec: { ...structuredClone(was), url: it.to, updated: now() }, summary: `${it.source} url: the page of image ${it.image} instead of the book's address${it.from === undefined ? " (none of its own)" : ""} (fix image-pages)` });
    done.push(it);
  }
  if (!done.length) return { changed: 0, records: 0, left };
  const file = readFile(tree);
  file.runs.push({ at: new Date().toISOString(), version, items: done });
  write(tree, records, file, config, "fix image-pages", "");
  return { changed: done.length, records: records.length, left };
}

/** What the fix wrote and is not undone yet. */
export function imagePagesDone(tree: Tree): ImagePageFix[] {
  return readFile(tree).runs.flatMap((r) => r.items);
}

/**
 * The fix undone: each source's address the book's again, as before the first round that wrote it — where it is still
 * the page written; one changed since is left and counted. What the fix kept is emptied.
 */
export function undoImagePages(tree: Tree, config?: (c: TreeConfig) => void): { restored: number; records: number; left: number } {
  const items = imagePagesDone(tree).reverse();
  if (!items.length) return { restored: 0, records: 0, left: 0 };
  // each source once, back through every round that wrote it (the newest first): its address before the first of them,
  // not the one the last round found (1222: a source set right twice stayed on the first round's page, what was kept
  // for the undo gone)
  const back = new Map<string, { was: Source; url: string | undefined }>();
  const changed = new Set<string>();
  for (const it of items) {
    if (changed.has(it.source)) continue;
    const was = back.get(it.source)?.was ?? tree.get<Source>(it.source);
    const at = back.get(it.source) ?? { was: was!, url: was?.url };
    if (!was || was.retracted || at.url !== it.to) {
      changed.add(it.source); // changed between two rounds: back to what the later one found
      continue;
    }
    back.set(it.source, { was, url: it.from });
  }
  const records = [...back.values()].map(({ was, url }) => {
    const rec: Source = { ...structuredClone(was), updated: now() };
    if (url === undefined) delete rec.url;
    else rec.url = url;
    return { rec, summary: `${was.id} url: ${url === undefined ? "none of its own" : "the book's address"} again (fix image-pages undone)` };
  });
  const left = [...changed].filter((id) => !back.has(id)).length;
  write(tree, records, { v: 1, runs: [] }, config, "fix image-pages undone", `addresses of sources set right by the fix image-pages: nothing to put back${left ? `, ${left} changed since left` : ""} (fix image-pages undone)`);
  return { restored: records.length, records: records.length, left };
}
