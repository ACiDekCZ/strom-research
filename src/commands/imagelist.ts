// strom recordset pages: a book's list of images noted once from its own page at the archive in the agent's browser
// (core/imagelist.ts), so that its sources linking the book get the page of their image (strom fixes image-pages).
// Without a book: the books that need it, what noting them costs, and --tasks — the person's instructions for the agent.

import { register } from "../cli/registry.ts";
import type { Context } from "../cli/context.ts";
import { lines, truncate } from "../cli/format.ts";
import { ui, type UIKey } from "../cli/ui.ts";
import { UsageError } from "../core/errors.ts";
import type { RecordSet, Source } from "../core/model.ts";
import { listOpt, normId, requireRecord, update } from "../core/records.ts";
import { now, type Tree } from "../core/tree.ts";
import { addInstruction } from "../core/instruction.ts";
import { phrase } from "../core/phrases.ts";
import { imagePageFixes } from "../core/imagepagefix.ts";
import { BOOKS_PER_TASK, bookGroups, bookList, listCall, listEstimate, listPageOf, pagesScript, parseNames, wantedBooks, type WantedBook } from "../core/imagelist.ts";

register({
  path: ["recordset", "pages"],
  summary: "Note a book's list of images from its page at the archive (the agent's browser), so its sources get their image's page",
  group: "sources",
  tree: true,
  writes: true,
  writesWith: ({ opts }) => listOpt(opts.names).length > 0 || opts.tasks === true,
  description:
    "Sources of a scan that link their book at the archive, not the image their entry is on, get their image's page only\n" +
    "when strom knows the page of an image of the book (strom fixes show image-pages). An archive that lists a book's\n" +
    "images only in a browser (MZA) gives that list on the book's page: noted once, each image's page comes from it.\n" +
    "With a book (B…): the book's page to open in the browser, strom's script to run in its tab as it is, and the line\n" +
    "to run with what it answers (--names, one run of images each: \"1-312 <file name with {n…} where the number goes>\").\n" +
    "One page of the book, nothing else read; a check that a person is there is passed by the person, never by the agent;\n" +
    "a page that gives no list: nothing to record. strom keeps the runs on the book: the address of each image is the\n" +
    "book's own and the archive's shape of an image's page from strom's list of archives, never an address given;\n" +
    "refused, nothing written, when the runs leave a gap or a page of its images registered with their page differs (a\n" +
    "count of images strom had otherwise is said, the list kept: the viewer's own numbering). A list noted already stays\n" +
    "(the same again: nothing written).\n" +
    "Without a book: the books whose sources wait for it, those strom cannot keep a list of (why), and what noting them\n" +
    "costs (one page of each, sessions of an agent); --tasks makes the person's instructions for the agent of them\n" +
    `(at most ${BOOKS_PER_TASK} books each; a book an open instruction names already is not named again) and says the\n` +
    "line that starts them. Then: strom fixes show image-pages (free).",
  args: [{ name: "recordset", description: "record set ID (B0001); none: the books that need their list" }],
  options: [
    { name: "names", type: "string", multiple: true, value: '"<from>-<to> <name>"', description: "a run of the book's images as strom's script answered it (repeatable)" },
    { name: "tasks", type: "boolean", description: "the person's instructions for the agent to note the books' lists (not inside an agent's session)" },
  ],
  examples: ["strom recordset pages", "strom recordset pages --tasks", "strom recordset pages B0002", 'strom recordset pages B0002 --names "1-312 book-{n*10:5}.jp2"'],
  run(ctx: Context, { args, opts }) {
    const tree = ctx.tree();
    const names = listOpt(opts.names);
    if (!args[0]) {
      if (names.length) throw new UsageError("--names belongs to one book: strom recordset pages B… --names …");
      return opts.tasks === true ? addTasks(ctx, tree) : overview(tree);
    }
    if (opts.tasks === true) throw new UsageError("--tasks is for every book that needs its list: strom recordset pages --tasks");
    const book = requireRecord<RecordSet>(tree, normId(args[0], "recordset"), "recordset");
    return names.length ? noteList(tree, book, names) : theWay(tree, book);
  },
});

/** How many sources of the book get their image's page now (strom fixes image-pages). */
function fixableOf(tree: Tree, book: string): number {
  return imagePageFixes(tree).fixes.filter((f) => tree.get<Source>(f.source)?.recordset === book).length;
}

/** The book's page, the script, the line to run — for the agent. */
function theWay(tree: Tree, book: RecordSet) {
  const where = listPageOf(book);
  if (book.imagePages)
    return {
      text: lines(
        `${book.id} "${truncate(book.title, 60)}": its list of images noted already (${book.imagePages.images} images, ${book.imagePages.runs.length} run${book.imagePages.runs.length === 1 ? "" : "s"}, ${book.imagePages.at.slice(0, 10)}) — nothing to do; go on with the next book`,
      ),
      data: { recordset: book.id, noted: book.imagePages },
    };
  if ("why" in where)
    return {
      text: lines(
        `${book.id} "${truncate(book.title, 60)}": ${where.why === "address" ? "no address of its page at the archive" : `strom does not know how ${where.host} names the page of one image`} — no list of its images kept; nothing to do, go on with the next book`,
      ),
      data: { recordset: book.id, why: where.why, ...(where.host ? { host: where.host } : {}) },
    };
  const script = pagesScript(book.id);
  return {
    text: lines(
      `${book.id} "${truncate(book.title, 60)}": its page at the archive ${book.url}`,
      "One page of the book, nothing else read (no entries, no images):",
      `  1. open that page in the browser (navigate), at the archive's pace; a check that a person is there is passed by the person, never by you`,
      "  2. run this script in that tab as it is (javascript_tool):",
      script,
      "  3. run the line it answers (strom recordset pages … --names …); a line beginning \"strom:\" is nothing to record — go on with the next book",
    ),
    data: { recordset: book.id, page: book.url, script },
  };
}

/** The runs the agent gave, kept on the book. */
function noteList(tree: Tree, book: RecordSet, names: string[]) {
  const runs = parseNames(names);
  const list = bookList(tree, book, runs, tree.actor, now());
  if (book.imagePages) {
    const same = book.imagePages.runs.length === list.runs.length && book.imagePages.runs.every((r, i) => r.from === list.runs[i]!.from && r.to === list.runs[i]!.to && r.at === list.runs[i]!.at);
    if (same) return { text: lines(`${book.id}: the same list noted already (${list.images} images) — nothing written`), data: { recordset: book.id, noted: book.imagePages, written: false } };
    throw new UsageError(`${book.id} has its list of images noted already (${book.imagePages.at.slice(0, 10)}), another one given — nothing written`, { hint: `strom recordset show ${book.id}` });
  }
  update<RecordSet>(tree, book.id, "recordset", (r) => ({ ...r, imagePages: list }), {
    op: "recordset.edit",
    summary: `${book.id} list of images: ${list.images} images in ${list.runs.length} run${list.runs.length === 1 ? "" : "s"}`,
  });
  const fixable = fixableOf(tree, book.id);
  const count = book.images !== undefined && book.images !== list.images ? book.images : undefined;
  return {
    text: lines(
      `${book.id}: list of ${list.images} images noted (${list.runs.length} run${list.runs.length === 1 ? "" : "s"}) — ${fixable} of its sources can get their image's page (the person's: strom fixes show image-pages); go on with the next book`,
      count !== undefined ? `note: strom had ${count} images for ${book.id}, its page in the viewer lists ${list.images} — the count left as it is` : undefined,
    ),
    data: { recordset: book.id, noted: list, written: true, fixable, ...(count !== undefined ? { countWas: count } : {}) },
  };
}

type T = (key: UIKey, values?: Record<string, string | number>) => string;

function bookLine(t: T, b: WantedBook): string {
  return t("ui.recordset.pages.book", { id: b.id, title: truncate(b.title, 50), sources: b.sources.length, task: b.task ? t("ui.recordset.pages.task", { task: b.task }) : "" });
}

/** The books that need their list, those that cannot have one, the cost — for the person. */
function overview(tree: Tree) {
  const t: T = (key, values = {}) => ui(tree.lang, key, values);
  const all = wantedBooks(tree);
  const can = all.filter((b) => !b.why);
  const cannot = all.filter((b) => b.why);
  const todo = can.filter((b) => !b.task);
  const est = listEstimate(todo.length);
  const waiting = [...new Set(can.flatMap((b) => (b.task ? [b.task] : [])))];
  const text = lines(
    can.length ? t("ui.recordset.pages.found", { n: can.length, sources: can.reduce((s, b) => s + b.sources.length, 0) }) : t("ui.recordset.pages.none"),
    ...can.map((b) => bookLine(t, b)),
    cannot.length ? t("ui.recordset.pages.cannot", { n: cannot.length }) : undefined,
    ...cannot.map((b) => t("ui.recordset.pages.cannot.book", { id: b.id, title: truncate(b.title, 50), why: t(`ui.recordset.pages.why.${b.why}` as UIKey, { host: b.host ?? "" }) })),
    todo.length ? t("ui.recordset.pages.cost", { n: todo.length, sessions: est.sessions, minutes: est.minutes, usd: est.usd }) : undefined,
    todo.length ? t("ui.recordset.pages.next.tasks", { per: BOOKS_PER_TASK }) : undefined,
    waiting.length ? t("ui.recordset.pages.next.run", { tasks: waiting.join(",") }) : undefined,
    can.length ? t("ui.recordset.pages.next.fixes") : undefined,
  );
  return { text, data: { books: can, cannot, todo: todo.map((b) => b.id), estimate: est, tasks: waiting } };
}

/** The person's instructions for the agent, at most BOOKS_PER_TASK books each, a book named once. */
function addTasks(ctx: Context, tree: Tree) {
  const t: T = (key, values = {}) => ui(tree.lang, key, values);
  const can = wantedBooks(tree).filter((b) => !b.why);
  const todo = can.filter((b) => !b.task);
  const made = bookGroups(todo).map(
    (group) =>
      addInstruction(tree, {
        text: phrase(tree.lang, "imagelist.instruction", { books: group.map((b) => `${listCall(b.id)} — ${truncate(b.title, 60)}`).join("\n") }),
        materials: [],
        from: ctx.env.STROM_FOR_APP === "1" ? "app" : "cli",
      }).id,
  );
  const waiting = [...new Set(can.flatMap((b) => (b.task ? [b.task] : [])))];
  const tasks = [...waiting, ...made];
  const est = listEstimate(todo.length);
  return {
    text: lines(
      made.length ? t("ui.recordset.pages.added", { tasks: made.join(", "), n: todo.length }) : t(can.length ? "ui.recordset.pages.added.none" : "ui.recordset.pages.none"),
      made.length ? t("ui.recordset.pages.cost", { n: todo.length, sessions: est.sessions, minutes: est.minutes, usd: est.usd }) : undefined,
      tasks.length ? t("ui.recordset.pages.next.run", { tasks: tasks.join(",") }) : undefined,
      tasks.length ? t("ui.recordset.pages.next.fixes") : undefined,
    ),
    data: { made, tasks, books: todo.map((b) => b.id), estimate: est },
  };
}
