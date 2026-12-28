// strom unpack on the package of a task (spec 201 U3): what it is and its words as they came, the person's yes, a
// research of its own. Read whole and checked before anything is asked (core/taskopen.ts); written whole or not at all
// (core/taskfound.ts). A package of a whole research goes its own way (commands/pack.ts).

import fs from "node:fs";
import path from "node:path";
import { syncAgentFiles } from "../agents/files.ts";
import type { Context } from "../cli/context.ts";
import { lines } from "../cli/format.ts";
import { ui } from "../cli/ui.ts";
import { oneLine, quoteLines } from "../core/foreign.ts";
import { foundTask, openedBefore, type FoundTask } from "../core/taskfound.ts";
import { isTaskPack, readTaskPack, type OpenedPack } from "../core/taskopen.ts";
import type { Task } from "../core/model.ts";
import { handedName } from "../core/smalltree.ts";
import { clipText } from "../core/text.ts";
import { PACK_MANIFEST } from "../core/pack.ts";
import { knownTreesIn, Tree } from "../core/tree.ts";
import { ensureShared } from "./setup.ts";
import { stillHere, stillHereSaid } from "./trees.ts";

/** Lines of the task's words before the question; the whole is in the research (strom task show). */
const WORDS = 12;
/** Of several tasks: so many of them named, so many lines of the words of each. */
const MANY = 20;
const WORDS_EACH = 3;
/** A line of them, and what was not taken, at most so long and so many. */
const WIDE = 400;
const LEFT = 8;

/** The package of a task at `src`: the file, the folder it was unpacked into, or the one folder a system put around it. */
export function taskPackAt(src: string): string | undefined {
  if (isTaskPack(src)) return src;
  try {
    if (fs.existsSync(path.join(src, PACK_MANIFEST))) return undefined; // a whole research
    const inside = fs.readdirSync(src, { withFileTypes: true }).filter((e) => e.isDirectory());
    return inside.map((e) => path.join(src, e.name)).find(isTaskPack);
  } catch {
    return undefined; // no folder
  }
}

const cut = (s: string): string => clipText(s, WIDE).text;

/** What the person reads before they say yes. */
function whatItIs(lang: string, pack: OpenedPack): string[] {
  const { task, tasks, records, manifest: m } = pack;
  const words = (t: Task) => [t.what, t.instruction?.text, t.why, t.doneWhen].filter((x): x is string => !!x?.trim()).join("\n");
  const title = (t: Task, i: number) => cut(oneLine(m.tasks?.[i]?.title || t.what));
  const people = records.filter((r) => r.type === "person" && !m.hidden.includes(r.id)).length;
  return [
    ...(m.tasks
      ? [
          ui(lang, "ui.unpack.task.what.many", { n: tasks.length, people, files: pack.files.length }),
          ui(lang, "ui.unpack.task.words"),
          ...tasks.slice(0, MANY).flatMap((t, i) => [`  ${t.id} ${title(t, i)}`, ...quoteLines(words(t), WORDS_EACH).map((l) => `    ${cut(l)}`)]),
          ...(tasks.length > MANY ? [`  +${tasks.length - MANY}`] : []),
        ]
      : [
          ui(lang, "ui.unpack.task.what", { task: task.id, title: cut(oneLine(m.title || task.what)), people, files: pack.files.length }),
          ui(lang, "ui.unpack.task.words"),
          ...quoteLines(words(task), WORDS).map((l) => `  ${cut(l)}`),
        ]),
    ...(m.hidden.length ? [ui(lang, "ui.unpack.task.living", { n: m.hidden.length })] : []),
    ...leftOut(lang, pack.leftOut, "ui.unpack.task.left"),
    ui(lang, m.tasks ? "ui.unpack.task.own.many" : "ui.unpack.task.own"),
  ];
}

/** What this strom did not take: said before the question and after it. */
function leftOut(lang: string, left: readonly string[], key: "ui.unpack.task.left" | "ui.unpack.task.left.done"): string[] {
  if (!left.length) return [];
  return [ui(lang, key, { n: left.length }), ...left.slice(0, LEFT).map((l) => `  ${cut(oneLine(l))}`), ...(left.length > LEFT ? [`  +${left.length - LEFT}`] : [])];
}

/** The person at a terminal opens the package of a task (commands/pack.ts asked for a terminal and a home). */
export async function unpackTask(ctx: Context, src: string): Promise<{ text: string; data: Record<string, unknown> }> {
  const lang = ctx.uiLang();
  const treesDir = ctx.settings.trees()!.value;
  const shared = ctx.settings.shared()!.value;
  const known = () => knownTreesIn(ctx.treesDir(), ctx.settings.config.extraTrees ?? []);
  const pack = readTaskPack(src);
  // opened here before, or handed over from here: nothing to ask
  if (!openedBefore(pack, known())) {
    ctx.io.stdout(whatItIs(lang, pack).join("\n") + "\n");
    if (!(await ctx.confirm(ui(lang, pack.manifest.tasks ? "ui.unpack.task.ask.many" : "ui.unpack.task.ask"), true))) return { text: "", data: { unpacked: false } };
    ensureShared(shared);
  }
  const r: FoundTask = foundTask(pack, { treesDir, shared, env: ctx.env, known });
  // the research's instructions and permissions, for this computer's folders
  const tree = Tree.open(r.root, ctx.env);
  const files = syncAgentFiles(tree);
  tree.withTreeLock(() => tree.commit(`Agent instructions: ${files.join(", ")}`, files));
  ctx.settings.config.currentTree = r.root;
  ctx.settings.save();
  const here = stillHere(ctx, r.root);
  const root = ctx.display(r.root);
  const task = handedName(pack.manifest);
  const next = ui(lang, r.tasks ? "ui.unpack.task.next.many" : "ui.unpack.task.next");
  const text = r.already
    ? lines(ui(lang, "ui.unpack.task.already", { task, root }), here ? stillHereSaid(ctx, lang, r.name, here) : next)
    : lines(
        ui(lang, "ui.unpack.task.done", { task, root }),
        r.images || r.imagesHad ? ui(lang, "ui.unpack.images", { n: r.images, had: r.imagesHad ? ui(lang, "ui.unpack.had", { n: r.imagesHad }) : "" }) : undefined,
        ...leftOut(lang, r.leftOut, "ui.unpack.task.left.done"),
        "",
        here ? stillHereSaid(ctx, lang, r.name, here) : next,
      );
  return { text, data: { unpacked: !r.already, ...r, ...(here ? { here } : {}) } };
}
