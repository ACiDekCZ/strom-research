// When an agent last looked for people and houses on a photo of the material (spec 199, bridge feature
// material.save.regions: MaterialFile.regionsLooked): a photo with nobody on it, or whose proposals the person turned
// down, is not offered again. Kept beside the research, outside its history (.strom/regions-looked.jsonl: a line a look,
// only ever added to), each line signed with the research's seal key — an agent may write in .strom, a line not signed
// here is as none. A look is of the photo's content: another picture in its place (a new working copy, another
// original) has not been looked at. A find ended before these lines were kept is known by its task.

import fs from "node:fs";
import path from "node:path";
import type { Input, Task } from "./model.ts";
import { signRecord, verifyRecord } from "./seal.ts";
import type { Tree } from "./tree.ts";
import { appendInto } from "./inside.ts";

const KIND = "strom regions looked";
const ID = /^I\d{4,}$/u;

/** A look (`at`), or a photo's content replaced (`gone`: the looks before it are of another picture). */
interface Line {
  id: string;
  sha: string;
  at: string;
  gone?: true;
}

export const lookedFile = (root: string) => path.join(root, ".strom", "regions-looked.jsonl");

/** The picture a file shows: its working copy's content, else its own. */
const contentOf = (i: Pick<Input, "sha" | "working">): string => i.working?.sha ?? i.sha ?? "";

function add(tree: Tree, photos: readonly Input[], at: string, gone?: true): void {
  const key = tree.key;
  if (!key || tree.dryRun || !photos.length) return;
  const text = photos.map((i) => {
    const line: Line = { id: i.id, sha: contentOf(i), at, ...(gone ? { gone } : {}) };
    return JSON.stringify({ ...line, sig: signRecord(key, KIND, line) }) + "\n";
  });
  fs.mkdirSync(path.dirname(lookedFile(tree.root)), { recursive: true });
  appendInto(lookedFile(tree.root), text.join(""));
}

/** These photos were looked at (a sort's readers, a find's task done), whatever was found on them. */
export function noteLooked(tree: Tree, photos: readonly Input[], at = new Date().toISOString()): void {
  add(tree, photos, at);
}

/** Another picture came in the place of this one: not looked at yet. */
export function noteReplacedPhoto(tree: Tree, i: Input, at = new Date().toISOString()): void {
  add(tree, [i], at, true);
}

/** The last line of each photo, those signed here alone. */
function linesOf(tree: Tree): Map<string, Line> {
  const out = new Map<string, Line>();
  const key = tree.key;
  if (!key) return out;
  let text: string;
  try {
    text = fs.readFileSync(lookedFile(tree.root), "utf8");
  } catch {
    return out;
  }
  for (const raw of text.split("\n")) {
    if (!raw) continue;
    try {
      const { sig, ...line } = JSON.parse(raw) as Line & { sig?: unknown };
      if (typeof line.id === "string" && ID.test(line.id) && typeof line.sha === "string" && typeof line.at === "string" && !Number.isNaN(Date.parse(line.at)) && verifyRecord(key, KIND, line, sig)) out.set(line.id, line);
    } catch {
      // a line cut off: as none
    }
  }
  return out;
}

/** When each photo was last looked at, by what is kept here and by the finds done (`finds`: their tasks by photo). */
export function lookedAt(tree: Tree, finds: Map<string, Task[]>): (i: Input) => string | undefined {
  let lines: Map<string, Line> | undefined;
  return (i) => {
    const line = (lines ??= linesOf(tree)).get(i.id);
    const done = finds.get(i.id)?.filter((t) => t.state === "done").at(-1)?.updated;
    if (!line) return done;
    if (!line.gone && line.sha === contentOf(i)) return line.at;
    // of another picture: only a find done after it counts
    return done && done > line.at ? done : undefined;
  };
}
