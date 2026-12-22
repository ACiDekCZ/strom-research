// strom recordset pages: a book's list of images noted once from its own page at the archive in the agent's browser
// (core/imagelist.ts), so that its sources linking the book get the page of their image (strom fixes image-pages).
// Without a book: the books that need it, what noting them costs, and --tasks — the person's instructions for the agent.
// A book whose connector says where each of its images is (its `locate`, straight through strom): one run of it, no
// browser, no agent (--connector: every such book).

import { register, type CommandDef, type Result } from "../cli/registry.ts";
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
import { BOOKS_PER_TASK, bookGroups, bookList, connectorList, listCall, listEstimate, listPageOf, pagesScript, parseNames, wantedBooks, type WantedBook } from "../core/imagelist.ts";
import type { ImagePages } from "../core/model.ts";
import { bookRoute } from "../core/samebook.ts";
import { findConnector, type Connector } from "../core/connector.ts";
import { autoCommit } from "../cli/commit.ts";
import { LOCATE_LIST_REQUESTS, locateBook, locatesDirectly } from "./connectors.ts";

const def: CommandDef = {
  path: ["recordset", "pages"],
  summary: "Note a book's list of images (its connector, or its page at the archive in the agent's browser), so its sources get their image's page",
  group: "sources",
  tree: true,
  writes: true,
  lock: "sections",
  writesWith: ({ args, opts }) => listOpt(opts.names).length > 0 || opts.tasks === true || opts.connector === true || !!args[0],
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
    "A book whose images came through a connector that says where each image is (its locate, straight through strom,\n" +
    "no portal a person's browser must open): the connector is asked instead — one run, at most " + LOCATE_LIST_REQUESTS + " requests at the\n" +
    "archive's pace, nothing downloaded, the archive's terms and the person's consents as for strom fetch; each image's\n" +
    "page must be on the book's own path at the archive, one page each, else nothing written. --connector: every book\n" +
    "that waits for its list and has such a connector, one after another (no agent, no browser).\n" +
    "Without a book: the books whose sources wait for it, those strom cannot keep a list of (why), and what noting them\n" +
    "costs (one page of each, sessions of an agent); --tasks makes the person's instructions for the agent of them\n" +
    `(at most ${BOOKS_PER_TASK} books each; a book an open instruction names already is not named again) and says the\n` +
    "line that starts them. Then: strom fixes show image-pages (free).",
  args: [{ name: "recordset", description: "record set ID (B0001); none: the books that need their list" }],
  options: [
    { name: "names", type: "string", multiple: true, value: '"<from>-<to> <name>"', description: "a run of the book's images as strom's script answered it (repeatable)" },
    { name: "tasks", type: "boolean", description: "the person's instructions for the agent to note the books' lists (not inside an agent's session)" },
    { name: "connector", type: "boolean", description: "every book waiting for its list whose connector says where each image is: asked one after another" },
  ],
  examples: ["strom recordset pages", "strom recordset pages --connector", "strom recordset pages --tasks", "strom recordset pages B0002", 'strom recordset pages B0002 --names "1-312 book-{n*10:5}.jp2"'],
  async run(ctx: Context, { args, opts }) {
    const tree = ctx.tree();
    const names = listOpt(opts.names);
    if (!args[0]) {
      if (names.length) throw new UsageError("--names belongs to one book: strom recordset pages B… --names …");
      if (opts.tasks === true && opts.connector === true) throw new UsageError("--tasks or --connector, one of them");
      if (opts.connector === true) return everyConnector(ctx, tree);
      return opts.tasks === true ? tree.withTreeLock(() => addTasks(ctx, tree)) : overview(ctx, tree);
    }
    if (opts.tasks === true || opts.connector === true) throw new UsageError(`--${opts.tasks === true ? "tasks" : "connector"} is for every book that needs its list: strom recordset pages --${opts.tasks === true ? "tasks" : "connector"}`);
    const book = requireRecord<RecordSet>(tree, normId(args[0], "recordset"), "recordset");
    if (names.length) return tree.withTreeLock(() => noteList(tree, requireRecord<RecordSet>(tree, book.id, "recordset"), names));
    const way = !book.imagePages && bookUrlOk(book) ? connectorOf(ctx, tree, book.id) : undefined;
    return way ? fromConnector(ctx, tree, book.id, way) : theWay(tree, book);
  },
};
register(def);

/** A book with an address at the archive (its list's pages go on from it). */
function bookUrlOk(book: RecordSet): boolean {
  const where = listPageOf(book);
  return !("why" in where) || where.why !== "address";
}

/** The connector of a book's images (strom fetch: from there) when it says where each image is straight through strom. */
function connectorOf(ctx: Context, tree: Tree, book: string): { c: Connector; book: string } | undefined {
  const route = bookRoute(tree, book);
  if (!route) return undefined;
  const shared = ctx.settings.shared()?.value;
  let c: Connector;
  try {
    c = findConnector(shared, route.connector);
  } catch {
    return undefined;
  }
  return locatesDirectly(c) ? { c, book: route.book } : undefined;
}

/** Whether two lists are the same runs. */
function sameList(a: ImagePages, b: ImagePages): boolean {
  return a.images === b.images && a.runs.length === b.runs.length && a.runs.every((r, i) => r.from === b.runs[i]!.from && r.to === b.runs[i]!.to && r.at === b.runs[i]!.at);
}

/** Why a book's run of its connector gave no list and the next book may still have one (not the archive or a consent). */
const BOOK_ONLY = new Set(["count", "cap", "missing", "list"]);

/** A book's list from its connector: one run of it (core: connectorList), kept on the book. */
async function fromConnector(ctx: Context, tree: Tree, id: string, way: { c: Connector; book: string }): Promise<Result> {
  const got = await locateBook(ctx, way.c, way.book, id);
  if ("result" in got) return got.result;
  tree.reread();
  return tree.withTreeLock((): Result => {
    const book = requireRecord<RecordSet>(tree, id, "recordset");
    let list: ImagePages;
    try {
      list = connectorList(tree, book, got.located, got.images, way.c.name, tree.actor, now());
    } catch (err) {
      if (err instanceof UsageError) return { text: err.message, data: { recordset: id, why: "list", requests: got.requests }, exitCode: 1 };
      throw err;
    }
    if (book.imagePages) {
      const same = sameList(book.imagePages, list);
      return { text: `${id}: ${same ? "the same list noted already" : `its list of images noted already (${book.imagePages.at.slice(0, 10)}), the connector gives another one`} — nothing written`, data: { recordset: id, noted: book.imagePages, written: false, requests: got.requests } };
    }
    update<RecordSet>(tree, id, "recordset", (r) => ({ ...r, imagePages: list }), {
      op: "recordset.edit",
      summary: `${id} list of images from connector ${way.c.name}: ${list.images} images in ${list.runs.length} run${list.runs.length === 1 ? "" : "s"}`,
    });
    const fixable = fixableOf(tree, id);
    return {
      text: `${id}: list of ${list.images} images from connector ${way.c.name} (${list.runs.length} run${list.runs.length === 1 ? "" : "s"}, ${got.requests} request${got.requests === 1 ? "" : "s"}) — ${fixable} of its sources can get their image's page (the person's: strom fixes show image-pages)`,
      data: { recordset: id, noted: list, written: true, fixable, requests: got.requests },
    };
  });
}

/** Every book waiting for its list whose connector says where each image is: one after another, each committed. */
async function everyConnector(ctx: Context, tree: Tree): Promise<Result> {
  const books = wantedBooks(tree).filter((b) => b.why !== "address");
  const done: Array<{ recordset: string; written: boolean; fixable?: number; requests?: number }> = [];
  const failed: Array<{ recordset: string; why: string }> = [];
  const text: string[] = [];
  let todo = 0;
  const ways = books.flatMap((b) => {
    const way = connectorOf(ctx, tree, b.id);
    return way ? [{ b, way }] : [];
  });
  for (const { b, way } of ways) {
    todo++;
    const r = await fromConnector(ctx, tree, b.id, way);
    if (!tree.dryRun) autoCommit(ctx, def);
    const d = (r.data ?? {}) as { written?: boolean; fixable?: number; requests?: number; why?: string; dryRun?: boolean };
    text.push(r.text ?? "");
    // each book as it is done, minutes between them: on stderr, the result (and --json) as before
    const images = (r.data as { noted?: { images?: number } } | undefined)?.noted?.images;
    ctx.io.stderr(`${b.id} ${todo}/${ways.length} · ${r.exitCode ? `not (${d.why ?? "stopped"})` : images === undefined ? "nothing written" : `${images} image${images === 1 ? "" : "s"}`}\n`);
    if (!r.exitCode) {
      if (!d.dryRun) done.push({ recordset: b.id, written: !!d.written, ...(d.fixable !== undefined ? { fixable: d.fixable } : {}), ...(d.requests !== undefined ? { requests: d.requests } : {}) });
      continue;
    }
    failed.push({ recordset: b.id, why: d.why ?? "stopped" });
    // the archive, a consent, a login, a limit: the next book would meet it too
    if (!d.why || !BOOK_ONLY.has(d.why)) return { text: lines(...text, `stopped after ${done.length} of ${todo}+ books — the same command goes on with the rest`), data: { done, failed, stopped: true }, exitCode: r.exitCode };
  }
  if (!todo) return { text: "No book waits for its list whose connector says where each image is (strom recordset pages: the others)", data: { done, failed } };
  const written = done.filter((d) => d.written);
  return {
    text: lines(
      ...text,
      `${written.length} of ${todo} books got their list from their connector${failed.length ? `, ${failed.length} not (said above)` : ""}`,
      written.length ? "Then, the person's: strom fixes show image-pages" : undefined,
    ),
    data: { done, failed },
    ...(failed.length && !written.length ? { exitCode: 1 } : {}),
  };
}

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
    const same = sameList(book.imagePages, list);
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
function overview(ctx: Context, tree: Tree) {
  const t: T = (key, values = {}) => ui(tree.lang, key, values);
  const wanted = wantedBooks(tree);
  const byConnector = wanted.filter((b) => b.why !== "address" && connectorOf(ctx, tree, b.id));
  const all = wanted.filter((b) => !byConnector.includes(b));
  const can = all.filter((b) => !b.why);
  const cannot = all.filter((b) => b.why);
  const todo = can.filter((b) => !b.task);
  const est = listEstimate(todo.length);
  const waiting = [...new Set(can.flatMap((b) => (b.task ? [b.task] : [])))];
  const text = lines(
    byConnector.length ? t("ui.recordset.pages.connector", { n: byConnector.length, sources: byConnector.reduce((s, b) => s + b.sources.length, 0) }) : undefined,
    ...byConnector.map((b) => bookLine(t, b)),
    byConnector.length ? t("ui.recordset.pages.next.connector") : undefined,
    can.length ? t("ui.recordset.pages.found", { n: can.length, sources: can.reduce((s, b) => s + b.sources.length, 0) }) : byConnector.length ? undefined : t("ui.recordset.pages.none"),
    ...can.map((b) => bookLine(t, b)),
    cannot.length ? t("ui.recordset.pages.cannot", { n: cannot.length }) : undefined,
    ...cannot.map((b) => t("ui.recordset.pages.cannot.book", { id: b.id, title: truncate(b.title, 50), why: t(`ui.recordset.pages.why.${b.why}` as UIKey, { host: b.host ?? "" }) })),
    todo.length ? t("ui.recordset.pages.cost", { n: todo.length, sessions: est.sessions, minutes: est.minutes, usd: est.usd }) : undefined,
    todo.length ? t("ui.recordset.pages.next.tasks", { per: BOOKS_PER_TASK }) : undefined,
    waiting.length ? t("ui.recordset.pages.next.run", { tasks: waiting.join(",") }) : undefined,
    can.length || byConnector.length ? t("ui.recordset.pages.next.fixes") : undefined,
  );
  return { text, data: { books: can, connector: byConnector, cannot, todo: todo.map((b) => b.id), estimate: est, tasks: waiting } };
}

/** The person's instructions for the agent, at most BOOKS_PER_TASK books each, a book named once. */
function addTasks(ctx: Context, tree: Tree) {
  const t: T = (key, values = {}) => ui(tree.lang, key, values);
  // a book its connector gives the list of needs no agent: strom recordset pages --connector
  const can = wantedBooks(tree).filter((b) => !b.why && !connectorOf(ctx, tree, b.id));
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
