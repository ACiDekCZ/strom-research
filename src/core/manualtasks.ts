// The manual tasks (strom task manual): the waiting tasks whose result a person saves as files into a folder of the
// shared inbox — images by their numbers, or a site the person looks at with the book it is to be searched in. A view
// of what strom knows already (core/inboxwait.ts: which folder, what lies there, what is missing), read only: nothing
// written, no folder made, no site opened. A site with no such folder wants an answer, not a file: only counted. What
// only a person does (wait.human) and what the agent's own browser saves now are none of them.

import fs from "node:fs";
import path from "node:path";
import type { RecordSet, Task } from "./model.ts";
import type { Tree } from "./tree.ts";
import { idOrder } from "./idorder.ts";
import { awaitedMissing, DOWNLOADING, folderFiles, inboxState, inboxWaitOf, registeredImages, type InboxState } from "./inboxwait.ts";
import { collectFiles, inboxFolderFor, parseImageList } from "./media.ts";
import { bookOfTask } from "./books.ts";
import { taskUrlOf, waitKindOf, webUrl } from "./waitkind.ts";
import { savedByAgentNow, waitOnNow } from "./waiting.ts";

export interface ManualTask {
  task: Task;
  /** What to do, as the task says it. */
  todo: string;
  url?: string;
  book: { id: string; title: string };
  /** The images asked for; none: which ones is not known. */
  want: number[];
  /** Of them, those in the research already (one waited for again, as a better copy, is not). */
  registered: number[];
  /** Of them, those neither in the research nor lying in the folder. */
  missing: number[];
  /** The folder (whole path; without a shared folder set: inbox/<folder>), and whether it is there. */
  dir: string;
  exists: boolean;
  /** The name of the file to save: the first image missing; which ones not known, none. */
  file?: string;
  /** The images lying in the folder, not taken yet. */
  lying: string[];
  /** Files lying there that are no images. */
  other: string[];
  /** The state of the folder as What waits has it (why what lies there is not taken). */
  inbox?: InboxState;
}

/** Files a folder may hold beside the images: a whole book's ZIP is unpacked by strom, a download goes on. */
const TAKEN_OTHERWISE = /\.zip$/iu;

function lyingIn(dir: string): { images: string[]; other: string[] } {
  const images = folderFiles(dir);
  let all: string[] = [];
  try {
    if (fs.existsSync(dir)) all = collectFiles([dir]);
  } catch {
    // a folder that cannot be read: what folderFiles gave
  }
  const known = new Set(images);
  const name = (f: string) => path.relative(dir, f).normalize("NFC");
  return { images: images.map(name), other: all.filter((f) => !known.has(f) && !DOWNLOADING.test(f) && !TAKEN_OTHERWISE.test(f)).map(name) };
}

/** Whether a task waits for files a person saves or for a site they look at (what this list is about). */
function byHand(t: Task): boolean {
  const kind = t.state === "waiting" ? waitKindOf(t) : undefined;
  return (kind === "images" || kind === "web") && !t.retracted && !t.wait?.human;
}

/** One task as the list has it; undefined: it waits for no file of a folder. */
export function manualTask(tree: Tree, shared: string | undefined, t: Task): ManualTask | undefined {
  if (!byHand(t)) return undefined;
  const wait = inboxWaitOf(tree, t);
  // images waited for in words alone: the one book the task is about has its folder too
  const id = wait?.recordset ?? (waitKindOf(t) === "images" ? bookOfTask(tree, t) : undefined);
  const b = id ? tree.get<RecordSet>(id) : undefined;
  if (!b) return undefined;
  const folder = wait?.folder ?? inboxFolderFor(b);
  const dir = shared ? path.join(shared, "inbox", folder) : `inbox/${folder}`;
  const want = wait?.want ?? [];
  const inbox = inboxState(tree, shared, t);
  const lying = shared ? lyingIn(dir) : { images: [], other: [] };
  const wanting = new Set(awaitedMissing(tree, t, want));
  const have = registeredImages(tree, b.id);
  const missing = inbox?.missing ?? want.filter((n) => wanting.has(n));
  const url = webUrl(t.wait?.url) ?? webUrl(b.url) ?? taskUrlOf(tree, t);
  return {
    task: t,
    todo: waitOnNow(tree, t),
    ...(url ? { url } : {}),
    book: { id: b.id, title: b.title },
    want,
    registered: want.filter((n) => have.has(n) && !wanting.has(n)),
    missing,
    dir,
    exists: !!shared && fs.existsSync(dir),
    ...(want.length ? { file: `${missing[0] ?? want[0]}.jpg` } : {}),
    lying: lying.images,
    other: lying.other,
    ...(inbox ? { inbox } : {}),
  };
}

/** Every manual task of the research by its number, and how many wait for a site with no folder. */
export function manualTasks(tree: Tree, shared: string | undefined): { tasks: ManualTask[]; noFolder: number } {
  const all = tree.list<Task>("task").filter(byHand);
  const agents = savedByAgentNow(tree, all);
  const mine = all.filter((t) => !agents.has(t.id)).sort((a, b) => idOrder(a.id, b.id));
  const tasks = mine.map((t) => manualTask(tree, shared, t)).filter((x): x is ManualTask => !!x);
  return { tasks, noFolder: mine.length - tasks.length };
}
