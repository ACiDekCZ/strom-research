// The bridge's index of the files of the tree (treeMediaFile): made again when data/inputs changes — and a file that
// came into the shared folder after it was made (the record unchanged, data/inputs' time the same) is found at the
// next ask, not "missing" until the bridge restarts (found 7. 12. in a check of 1207-davka-168-zbytek).

import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { treeMediaFile } from "../../src/core/treemedia.ts";
import { storeRel } from "../../src/core/appmedia.ts";
import { encodeJpeg } from "../../src/image/jpeg-encode.ts";
import { blank } from "../../src/image/image.ts";

test("treeMediaFile: a file put into the shared folder after the index was made is found without a restart; a hash of no record stays unknown", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-treemedia-"));
  try {
    const root = path.join(dir, "Lhotákovi");
    const shared = path.join(dir, "shared");
    fs.mkdirSync(path.join(root, "data", "inputs"), { recursive: true });
    const bytes = Buffer.from(encodeJpeg(blank(8, 6, 3, 200)));
    const sha = crypto.createHash("sha256").update(bytes).digest("hex");
    const rel = storeRel(sha, ".jpg");
    const link = { type: "person", ref: "P0001", order: 1, at: "2026-11-18T12:00:00.000Z" };
    fs.writeFileSync(path.join(root, "data", "inputs", "I0001.json"), JSON.stringify({ type: "input", id: "I0001", title: "Křest Prokopa Lhotáka", file: `media:${rel}`, sha, mime: "image/jpeg", links: [link] }));
    // the record is there, its file not yet: unknown
    assert.equal(treeMediaFile(root, shared, sha), undefined);
    // the file comes into the shared folder (another computer's sync, the app's send): data/inputs untouched
    const mtime = fs.statSync(path.join(root, "data", "inputs")).mtimeMs;
    fs.mkdirSync(path.dirname(path.join(shared, rel)), { recursive: true });
    fs.writeFileSync(path.join(shared, rel), bytes);
    assert.equal(fs.statSync(path.join(root, "data", "inputs")).mtimeMs, mtime);
    assert.deepEqual(treeMediaFile(root, shared, sha), { file: path.join(shared, rel), mime: "image/jpeg" });
    // asked again: from the index
    assert.deepEqual(treeMediaFile(root, shared, sha), { file: path.join(shared, rel), mime: "image/jpeg" });
    // a hash no record of the tree has: never given, whatever lies in the shared folder
    assert.equal(treeMediaFile(root, shared, "0".repeat(64)), undefined);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
