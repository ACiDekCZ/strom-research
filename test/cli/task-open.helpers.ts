// Packages of a task as somebody might send them: one of format 1 (test/fixtures/task-pack/) with what is changed in it,
// its hashes made again so that only the change is what the reader meets. Made-up names only.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { stringifyCanonical } from "../../src/core/json.ts";
import { readEntry, readZip, ZipWriter } from "../../src/core/zip.ts";
import type { Raw } from "./task-cut.helpers.ts";

export const FORMAT_1 = path.join(import.meta.dirname, "..", "fixtures", "task-pack", "format-1");
export const hash = (s: string | Buffer): string => crypto.createHash("sha256").update(s).digest("hex");

export interface Parts {
  manifest: Raw & { handover: Raw; media: Raw[]; records: Raw };
  records: Raw[];
  /** Every other file of it, by name. */
  files: Map<string, Buffer>;
  of(id: string): Raw;
}

export function partsOf(of: "person" | "own" | string): Parts {
  const file = of.endsWith(".zip") ? of : path.join(FORMAT_1, `${of}.zip`);
  const files = new Map(readZip(file).map((e) => [e.name, readEntry(file, e)]));
  const json = (name: string) => JSON.parse(files.get(name)!.toString("utf8"));
  const parts = { manifest: json("strom-task.json"), records: json("records.json") as Raw[], files, of: (id: string) => parts.records.find((r) => r.id === id)! } as Parts;
  files.delete("strom-task.json");
  files.delete("records.json");
  return parts;
}

/** The files of a package as they go in, the hash and the count of its records made again. */
export function filesOf(p: Parts): [string, Buffer][] {
  const records = Buffer.from(stringifyCanonical(p.records));
  p.manifest.records = { ...p.manifest.records, count: p.records.length, sha256: hash(records) };
  return [["strom-task.json", Buffer.from(stringifyCanonical(p.manifest))], ["records.json", records], ...p.files];
}

export function zipped(file: string, entries: Iterable<readonly [string, Buffer]>): string {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const zip = new ZipWriter(file);
  for (const [name, data] of entries) zip.add(name, data);
  zip.close();
  return file;
}

/** A package of format 1 with what `change` changes. */
export function changed(file: string, of: "person" | "own", change: (p: Parts) => void): string {
  const p = partsOf(of);
  change(p);
  return zipped(file, filesOf(p));
}

/** The bytes of a ZIP changed: where the local header, the list entry of the file `name` and the end of the list lie. */
export function patched(file: string, name: string, change: (b: Buffer, at: { local: number; central: number; end: number }) => void): string {
  const b = fs.readFileSync(file);
  const end = b.lastIndexOf(Buffer.from("504b0506", "hex"));
  let central = b.readUInt32LE(end + 16);
  while (b.subarray(central + 46, central + 46 + b.readUInt16LE(central + 28)).toString("utf8") !== name)
    central += 46 + b.readUInt16LE(central + 28) + b.readUInt16LE(central + 30) + b.readUInt16LE(central + 32);
  change(b, { local: b.readUInt32LE(central + 42), central, end });
  fs.writeFileSync(file, b);
  return file;
}
