// A file that came for what a task waited for (strom intake --answers, the Strom app's PUT /media/<sha256> with
// X-Strom-Task): the file is an input of the research like any material, the task gets it (Task.files: which input,
// who handed it over, what it asked) and goes back into the queue — no intake task of its own; the agent reads the file
// as the task's next step. Only that the file came is written, never words as the person's: an answer in words is the
// person's alone (strom task wake --answer). The caller holds the tree lock and commits.
//
// A file the research has already as an image — a scan of a book, an image of a source, the same SHA-256 — is no answer
// to what the task waits for (1211 D14): the task waits on, and the person hears where the research has it and since
// when (heldImage, heldSaid). Their file is never lost: the content is the image's (the bridge), or the file stays
// material (the terminal's strom intake --answers). The same page of the same book under other bytes is not told: a
// file for a task names no book nor page (images a book waits for go through takeForTask, which tells it by number).

import { UsageError } from "./errors.ts";
import type { Media, Person, RecordSet, Source, Task, TaskFile } from "./model.ts";
import { normId, requireRecord, update } from "./records.ts";
import { truncate } from "../cli/format.ts";
import { ui } from "../cli/ui.ts";
import { pageOf } from "./calibration.ts";
import { recordsBySha } from "./shaindex.ts";
import type { Tree } from "./tree.ts";
import { handedError, isHanded } from "./handover.ts";
import { awaitsNextTry } from "./putoff.ts";

/**
 * Why a task takes no file now: it does not wait, or it waits for what only the person's word answers. `images`: the file
 * goes the way of a book's images (takeForTask) — one put aside until they are tried again takes those too, nothing else.
 */
export function fileRefused(task: Task | undefined, id: string, o: { images?: boolean } = {}): { code: string; message: string; hint: string } | undefined {
  if (!task || task.type !== "task" || task.retracted) return { code: "task.none", message: `no task ${id} in this research`, hint: "strom task list --state waiting" };
  if (task.state !== "waiting" && !(o.images && awaitsNextTry(task)))
    return { code: "task.not-waiting", message: `${id} does not wait (it is ${task.state}) — a file for it is material: strom intake <file>`, hint: `strom task show ${id}` };
  // handed over (core/handover.ts): a file for it does not take it back
  if (isHanded(task)) {
    const e = handedError(task);
    return { code: "task.handed", message: e.message, hint: e.hint ?? "" };
  }
  if (task.awaitsCheck)
    return { code: "task.no-file", message: `${id} waits for the person's check of ${task.awaitsCheck.url} — only their answer brings it back`, hint: "the file as material: strom intake <file>" };
  // (images waited for under the archive's question: saved by hand meanwhile, they are what it waits for)
  if (task.awaitsPermission && !task.awaits)
    return { code: "task.no-file", message: `${id} waits for the person's decision about an archive — only the decision brings it back`, hint: "the file as material: strom intake <file>" };
  return undefined;
}

/** The task a file is for, checked: it waits and takes a file (else an error that says why). */
export function taskForFile(tree: Tree, ref: string, o: { images?: boolean } = {}): Task {
  const id = normId(ref, "task");
  const why = fileRefused(tree.get<Task>(id), id, o);
  if (why) throw new UsageError(why.message, { hint: why.hint, code: why.code, ...(why.code === "task.handed" ? { params: handedError(tree.get<Task>(id)!).params! } : {}) });
  return requireRecord<Task>(tree, id, "task");
}

/** The people a task is about (its subject's persons, through merges): the file is theirs. */
export function taskPeople(tree: Tree, task: Task): string[] {
  const out = new Set<string>();
  for (const s of task.subject) {
    if (!/^P\d+$/u.test(s)) continue;
    let p = tree.get<Person>(s);
    for (let hops = 0; p?.mergedInto && hops < 10; hops++) p = tree.get<Person>(p.mergedInto);
    if (p && p.type === "person" && !p.retracted) out.add(p.id);
  }
  return [...out];
}

/**
 * Hand files to a waiting task: kept on it (Task.files) with who handed them over and what it asked, named where it
 * looks (its where), and the task back in the queue — what it waited for, and that its request was sent, go with the
 * wait (as on any wake).
 */
export function handFiles(tree: Tree, ref: string, inputs: string[], by: string, how: { wake?: boolean } = {}): Task {
  const before = taskForFile(tree, ref);
  const ids = [...new Set(inputs)];
  if (!ids.length) throw new UsageError("no file came for the task");
  const at = new Date().toISOString();
  const asked = truncate(before.waitingOn || before.what, 300);
  const files: TaskFile[] = ids.map((input) => ({ input, by, asked, at }));
  return update<Task>(
    tree,
    before.id,
    "task",
    (t) => {
      // its answer follows (the Strom app's file before its text, spec 185 V4): the file kept, the task waits for the answer
      if (how.wake === false) return { ...t, where: [...new Set([...t.where, ...ids])], files: [...(t.files ?? []), ...files] };
      const { waitingOn: _o, awaits: _a, awaitsCheck: _c, awaitsPermission: _p, wait: _w, sent: _s, parkedUntil: _u, parkedReason: _r, postponed: _pp, putOff: _po, ...rest } = t;
      return { ...rest, state: "open", where: [...new Set([...t.where, ...ids])], files: [...(t.files ?? []), ...files] };
    },
    { op: "task.file", summary: `${before.id} file ${ids.join(", ")} came (${by}) — ${how.wake === false ? "waits for its answer" : "back in the queue"}`, targets: ids },
  );
}

/** Who hands a file over: the Strom app (what the bridge writes for it), else the tree's actor (the user, an agent, a session). */
export function fileBy(tree: Tree, env: { STROM_FOR_APP?: string | undefined }): string {
  return env.STROM_FOR_APP === "1" ? "app" : tree.actor;
}

/** Where the research has a content as an image already: a scan of a book (its number, page), an image of sources. */
export interface HeldImage {
  media: string;
  recordset?: string;
  /** The book's title. */
  title?: string;
  image?: number;
  /** The page on it: its own, else measured or computed from the book's calibration ("≈12"). */
  page?: string;
  /** The sources it is an image of (with an excerpt on it, or as their image). */
  sources?: string[];
  /** When the research got it: the day it was fetched or registered (YYYY-MM-DD). */
  since: string;
}

/** The image of this content the research has (a scan of a book first), or none. */
export function heldImage(tree: Tree, sha: string): HeldImage | undefined {
  const all = recordsBySha<Media>(tree, "media", sha).filter((m) => !m.retracted);
  const m = all.find((x) => !!x.recordset) ?? all[0];
  if (!m) return undefined;
  const book = m.recordset ? tree.get<RecordSet>(m.recordset) : undefined;
  const page = m.page ?? (book && m.image !== undefined ? pageOf(book, m.image) : undefined);
  const sources = tree
    .list<Source>("source")
    .filter((s) => !s.retracted && (s.media?.includes(m.id) || s.clips?.some((c) => c.media === m.id)))
    .map((s) => s.id)
    .sort();
  return {
    media: m.id,
    ...(m.recordset ? { recordset: m.recordset } : {}),
    ...(book?.title ? { title: book.title } : {}),
    ...(m.image !== undefined ? { image: m.image } : {}),
    ...(page ? { page } : {}),
    ...(sources.length ? { sources } : {}),
    since: (m.accessed ?? m.created).slice(0, 10),
  };
}

/** What the person hears of a file for a task the research has as an image: where, since when, and that it waits on. */
export function heldSaid(lang: string, name: string, task: string, h: HeldImage): string {
  const where = h.recordset
    ? ui(lang, h.page ? "ui.task.held.page" : "ui.task.held.book", { book: h.recordset, title: h.title ?? h.recordset, image: h.image !== undefined ? String(h.image) : "?", page: h.page ?? "" })
    : h.sources?.length
      ? ui(lang, "ui.task.held.source", { media: h.media, sources: h.sources.join(", ") })
      : ui(lang, "ui.task.held.image", { media: h.media });
  return ui(lang, "ui.task.held", { name, where, since: h.since, task });
}
