// What the file of a task handed over, and that of its result, is called, where it is written, what its README.txt says
// and whom it says it is from — one way for the terminal (commands/taskhand.ts, commands/taskreturn.ts) and the Strom
// app (commands/handoverapp.ts).

import fs from "node:fs";
import path from "node:path";
import { truncate } from "../cli/format.ts";
import { ui } from "../cli/ui.ts";
import { UsageError } from "./errors.ts";
import { dayOf } from "./handover.ts";
import type { Person } from "./model.ts";
import { INSTALL_UNIX, INSTALL_WINDOWS } from "./pack.ts";
import { desktopDir, userHome, type Env } from "./paths.ts";
import { displayName } from "./people.ts";
import type { TaskPack } from "./taskpack.ts";
import type { TaskResult } from "./taskresult.ts";
import { safeFolderName } from "./text.ts";
import type { Tree } from "./tree.ts";

/** The most characters of the name a file says it is from. */
export const FROM_NAME_MAX = 120;

/** Whom the file says it is from: the name given, unless one is the research's own; an empty one: nobody is named. */
export function fromNameOf(tree: Tree, given?: string): string {
  const name = (given ?? tree.config.name).normalize("NFC").replace(/[\p{Cc}\s]+/gu, " ").trim();
  if (given === undefined) return [...name].slice(0, FROM_NAME_MAX).join("");
  if ([...name].length > FROM_NAME_MAX) throw new UsageError(`the name the file is from is too long: at most ${FROM_NAME_MAX} characters`, { code: "task.hand-from", params: { max: String(FROM_NAME_MAX) } });
  return name;
}

/** The file's name without its ending: the task (of several the first and how many more), whom it is about — nobody living for another person — and the day. */
export function handFileBase(p: TaskPack): string {
  if (p.cut.tasks.length > 1) return safeFolderName(`${p.cut.task.id} +${p.cut.tasks.length - 1} ${dayOf(new Date().toISOString())}`);
  const about = p.cut.task.subject.find((id) => id.startsWith("P") && !p.cut.hidden.includes(id) && !p.cut.about.includes(id));
  const who = p.cut.records.find((r) => r.id === about) as Person | undefined;
  return safeFolderName([p.cut.task.id, who ? truncate(displayName(who), 60).replace(/…$/u, "") : "", dayOf(new Date().toISOString())].filter(Boolean).join(" "));
}

/** Where a file goes unless named: the desktop, else the home. */
export function handFolder(env: Env): { dir: string; place: "desktop" | "home" } {
  const desk = desktopDir(env);
  return fs.existsSync(desk) ? { dir: desk, place: "desktop" } : { dir: userHome(env), place: "home" };
}

/** The file unless named; one that is there is never written over. */
function freeFile(env: Env, name: string): string {
  const { dir } = handFolder(env);
  let out = path.join(dir, `${name}.zip`);
  for (let n = 2; fs.existsSync(out); n++) out = path.join(dir, `${name} (${n}).zip`);
  return out;
}

export const handFile = (env: Env, p: TaskPack): string => freeFile(env, handFileBase(p));

/** The tasks a result is of in a line: the first `most` of several, and how many more. */
const returnedName = (r: TaskResult, most = 1): string => {
  const ids = r.tasks?.map((t) => t.id) ?? [r.handover.task];
  return `${ids.slice(0, most).join(", ")}${ids.length > most ? ` +${ids.length - most}` : ""}`;
};

/** The file of a result: the task's number, which result it is, the day — no name of anybody. */
export const returnFile = (env: Env, tree: Tree, r: TaskResult): string =>
  freeFile(env, safeFolderName(`${returnedName(r)} ${ui(tree.lang, "ui.task.return.file", { n: r.seq })} ${dayOf(new Date().toISOString())}`));

/** A README.txt in the research language, and in English when that is another one. */
function readme(tree: Tree, file: string, say: (lang: string, file: string) => string): string {
  // a name a shell would read as more than a name is not put into the command
  const named = /["$`\\“”„]/u.test(path.basename(file)) ? "<file.zip>" : path.basename(file);
  const [here, english] = [say(tree.lang, named), say("en", named)];
  return here === english ? here : `${here}\n\n----------------------------------------\n\n${english}`;
}

export const handReadme = (tree: Tree, p: TaskPack, out: string): string =>
  readme(tree, out, (lang, file) => p.cut.tasks.length > 1
    ? ui(lang, "ui.task.hand.readme.many", { n: p.cut.tasks.length, tasks: p.cut.tasks.map((t) => `- ${t.id} ${t.what}`).join("\n"), file, win: INSTALL_WINDOWS, unix: INSTALL_UNIX })
    : ui(lang, "ui.task.hand.readme", { task: p.cut.task.id, title: p.cut.task.what, file, win: INSTALL_WINDOWS, unix: INSTALL_UNIX }));

export const returnReadme = (tree: Tree, r: TaskResult, out: string): string =>
  readme(tree, out, (lang, file) => ui(lang, "ui.task.return.readme", { task: returnedName(r, 20), n: r.seq, file }));
