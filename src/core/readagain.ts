// What only one reader read, read again by the second one (spec 193 K3.1, strom readings again): the entries facts rest on,
// on images the person picked by who read them, become tasks — some entries each, by book —, and the brief of such a task
// gives the blind readings owed (core/secondowed.ts). An entry once in such a task is not put into another, whatever became
// of it; one two agents read, or nobody found anything on, is left out.

import type { RecordSet, Source, Task } from "./model.ts";
import type { Settings } from "./config.ts";
import type { Env } from "./paths.ts";
import { phrase } from "./phrases.ts";
import { imageKey, onlyRead, type OnlyRead } from "./readings.ts";
import { REVIEW_BATCH } from "./review.ts";
import { owedReadings, READ_AGAIN, readingsSeen, sourcesWithFacts } from "./secondowed.ts";
import { now, type Tree } from "./tree.ts";

export interface AgainOptions {
  settings: Settings;
  env: Env;
  shared?: string | undefined;
  only: OnlyRead;
  book?: string | undefined;
  images?: ((image: number | undefined) => boolean) | undefined;
  limit?: number | undefined;
  dry?: boolean | undefined;
}

export interface AgainResult {
  tasks: string[];
  /** The entries (sources) taken now. */
  sources: string[];
  images: number;
  /** Entries picked beyond the limit. */
  left: number;
  /** Entries that are in such a task already. */
  already: number;
}

/** The entries of the images picked, by book and image, as tasks (dry: only counted). */
export function readAgain(tree: Tree, o: AgainOptions): AgainResult {
  return tree.withTreeLock(() => {
    const seen = readingsSeen(tree);
    const taken = new Set(tree.list<Task>("task").filter((t) => t.origin === READ_AGAIN).flatMap((t) => t.where));
    const { owed } = owedReadings(tree, { settings: o.settings, env: o.env, shared: o.shared, seen, again: sourcesWithFacts(tree) });
    const picked = owed.flatMap((x) => {
      const m = tree.get(x.media);
      if (m?.type !== "media" || (o.book && m.recordset !== o.book) || (o.images && !o.images(m.image))) return [];
      const list = seen.by.get(imageKey(m)) ?? [];
      return list.length && onlyRead(list, o.only) ? [{ source: x.source, media: m.id, book: m.recordset ?? "", image: m.image ?? 0 }] : [];
    });
    picked.sort((a, b) => a.book.localeCompare(b.book) || a.image - b.image || a.source.localeCompare(b.source));
    const bySource = new Map<string, { book: string; media: string[] }>();
    for (const x of picked) {
      if (taken.has(x.source)) continue;
      const of = bySource.get(x.source);
      if (of) of.media.push(x.media);
      else bySource.set(x.source, { book: x.book, media: [x.media] });
    }
    const all = [...bySource];
    const taking = all.slice(0, o.limit ?? all.length);
    const out: AgainResult = {
      tasks: [],
      sources: taking.map(([id]) => id),
      images: new Set(taking.flatMap(([, x]) => x.media)).size,
      left: all.length - taking.length,
      already: new Set(picked.filter((x) => taken.has(x.source)).map((x) => x.source)).size,
    };
    if (o.dry || !taking.length) return out;
    const owners = sourceOwners(tree);
    const books = new Map<string, string[]>();
    for (const [id, x] of taking) books.set(x.book, [...(books.get(x.book) ?? []), id]);
    const at = now();
    const tasks: Task[] = [];
    for (const [book, ids] of books)
      for (let i = 0; i < ids.length; i += REVIEW_BATCH) {
        const batch = ids.slice(i, i + REVIEW_BATCH);
        const title = book ? (tree.get<RecordSet>(book)?.title ?? book) : tree.get<Source>(batch[0]!)!.title;
        tasks.push({
          id: tree.allocate("T"),
          type: "task",
          level: "verify",
          priority: 3,
          what: phrase(tree.lang, "readagain.what", { title, count: batch.length, list: batch.join(", ") }),
          where: batch,
          why: phrase(tree.lang, "readagain.why"),
          doneWhen: phrase(tree.lang, "readagain.done"),
          subject: [...new Set(batch.flatMap((id) => owners.get(id) ?? []))],
          state: "open",
          origin: READ_AGAIN,
          notes: [],
          created: at,
          updated: at,
        });
      }
    out.tasks = tasks.map((t) => t.id);
    tree.putMany(tasks, [], { op: "readings.again", targets: out.tasks, summary: `${taking.length} entries read by one reader queued to be read again by the second one, in ${tasks.length} tasks` });
    return out;
  });
}

/** Whose facts cite each source. */
function sourceOwners(tree: Tree): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const [id, facts] of sourcesWithFacts(tree)) out.set(id, [...new Set(facts.map((f) => f.owner))]);
  return out;
}
