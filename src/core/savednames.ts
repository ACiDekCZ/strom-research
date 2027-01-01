// The names of the files strom has the agent's browser save for a task (strom media save: strom-3f2a9c1b-T0007-0040.jpg,
// the research's mark first) read back in the downloads folder: which image of the task a file is. The folder is every
// research's and the person's: a name not this research's own is nobody's here. One way to read them — the take
// (commands/media.ts fromDownloads) and the bridge that looks whether one came late (core/inboxwatch.ts).

import { IMAGE_FILE_EXT } from "./media.ts";
import { waitFileBase, type SaveRecord } from "./browser.ts";

const esc = (x: string) => x.normalize("NFC").replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");

/**
 * Which image of a task a finished file of the downloads folder is, by its name: of this research's mark, or a name
 * given before the mark (strom-T0007-0040.jpg) only where a record of this research gives it. Not one: undefined.
 */
export function savedImageOf(treeId: string, task: string, saves: readonly SaveRecord[]): (name: string) => number | undefined {
  const base = waitFileBase(treeId, task, 0).slice(0, -4);
  const re = new RegExp(`^${esc(base)}(\\p{Nd}{4,})(?: \\(\\p{Nd}+\\))?\\.([\\p{L}\\p{N}]{2,5})$`, "u");
  const given = saves
    .filter((r) => r.task === task && !r.file.normalize("NFC").startsWith(base.normalize("NFC")))
    .map((r) => ({ n: r.n, re: new RegExp(`^${esc(r.file)}(?: \\(\\p{Nd}+\\))?\\.([\\p{L}\\p{N}]{2,5})$`, "u") }));
  return (raw) => {
    const name = raw.normalize("NFC");
    const m = re.exec(name);
    if (m) return IMAGE_FILE_EXT.has(`.${m[2]!.toLowerCase()}`) ? Number(m[1]) : undefined;
    for (const g of given) {
      const o = g.re.exec(name);
      if (o) return IMAGE_FILE_EXT.has(`.${o[1]!.toLowerCase()}`) ? g.n : undefined;
    }
    return undefined;
  };
}
