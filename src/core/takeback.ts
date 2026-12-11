// What a task of the person's instruction may take back on their yes (D15b, T2759): the work of an instruction only adds
// (core/addonly.ts) — a fact or a record of the research that looks wrong is taken back only when the person said yes
// to exactly that, in an answer to this very task. The agent asks with strom task wait T… --take-back <ID…> --on "…"
// (Task.wait.takeBack); the person answers in strom's menu or the Strom app (strom task wake --answer, theirs alone: a
// terminal or a window that shows it to them, or the app's bridge — never an agent), and strom reads the answer here:
// a yes (assets/terms/answers.json, folded whole words, any language of the list) and no word of a no lets the task
// take back what was asked — those of it the answer names, when it names any, else all of it. Anything unclear: nothing
// allowed (it stays, and the task says so in its close — never asked again). Kept on the person's answer
// (PersonAnswer.takeBack), read by the guard of every write of the task's sessions (AddOnly.allowed).

import { readAsset } from "./assets.ts";
import type { PersonAnswer, Task } from "./model.ts";
import { foldText } from "./text.ts";

const WORD_SPLIT = /[^\p{L}\p{M}\p{N}]+/u;
const words = (text: string): string[] => foldText(text.normalize("NFC")).split(WORD_SPLIT).filter(Boolean);

let lists: { yes: Set<string>; no: Set<string> } | undefined;

/** The words of a yes and of a no, of every language, folded (a list that cannot be read: none — nothing allowed). */
function answerWords(): { yes: Set<string>; no: Set<string> } {
  if (lists) return lists;
  let file: { yes?: Record<string, unknown>; no?: Record<string, unknown> } = {};
  try {
    file = JSON.parse(readAsset("terms", "answers.json") ?? "{}") as typeof file;
  } catch {
    file = {};
  }
  const of = (by: Record<string, unknown> | undefined) => new Set(Object.values(by ?? {}).flatMap((l) => (Array.isArray(l) ? l.filter((w): w is string => typeof w === "string").flatMap(words) : [])));
  lists = { yes: of(file.yes), no: of(file.no) };
  return lists;
}

/**
 * The words the Strom app's buttons answer with (Yes, No to a wait that asked to take back — feature task.takeBack):
 * the first of the research's language in assets/terms/answers.json, else English. Either is read as the terminal's.
 */
export function takeBackWords(lang: string): { yes: string; no: string } {
  let file: { yes?: Record<string, unknown>; no?: Record<string, unknown> } = {};
  try {
    file = JSON.parse(readAsset("terms", "answers.json") ?? "{}") as typeof file;
  } catch {
    file = {};
  }
  const first = (by: Record<string, unknown> | undefined, fallback: string) => {
    const l = by?.[lang.toLowerCase().split(/[-_]/u)[0]!] ?? by?.en;
    return Array.isArray(l) && typeof l[0] === "string" ? l[0] : fallback;
  };
  return { yes: first(file.yes, "yes"), no: first(file.no, "no") };
}

/**
 * A wait that asks the person to let the task take back facts or records (Task.wait.takeBack), as the Strom app shows
 * it (its waiting item, GET /tasks/<T…>): the IDs, and the words its Yes and No send as the answer (POST
 * /waiting/<T…> {"do": "answer", "answer": "<yes|no>"}). None when the task does not wait for that.
 */
export function takeBackWait(t: Pick<Task, "state" | "wait">, lang: string): { takeBack: string[]; yes: string; no: string } | undefined {
  if (t.state !== "waiting" || !t.wait?.takeBack?.length) return undefined;
  return { takeBack: [...t.wait.takeBack], ...takeBackWords(lang) };
}

/** The IDs a text names (E0012, p12 → P0012): a letter and its number standing as a word of their own. */
export function idsNamed(text: string): string[] {
  const out = new Set<string>();
  for (const m of text.normalize("NFC").matchAll(/(?<![\p{L}\p{M}\p{N}])(\p{L})(\d{1,7})(?![\p{L}\p{M}\p{N}])/gu)) out.add(m[1]!.toUpperCase() + m[2]!.padStart(4, "0"));
  return [...out];
}

/**
 * What the person's answer lets the task take back of what it asked: a yes and no word of a no — those of `asked` the
 * answer names, when it names any of them, else all; anything else, nothing.
 */
export function answerAllows(answer: string | undefined, asked: readonly string[]): string[] {
  const w = words(answer ?? "");
  if (!asked.length || !w.length) return [];
  const { yes, no } = answerWords();
  if (w.some((x) => no.has(x)) || !w.some((x) => yes.has(x))) return [];
  const named = new Set(idsNamed(answer ?? ""));
  const some = asked.filter((id) => named.has(id));
  return some.length ? some : [...asked];
}

/** The person's answer to a wait that asked to take back (--take-back): what was asked and what the answer allows. */
export function takeBackAnswered(answer: string | undefined, asked: readonly string[] | undefined): PersonAnswer["takeBack"] {
  if (!asked?.length) return undefined;
  return { asked: [...asked], allowed: answerAllows(answer, asked) };
}

/**
 * What the person's answers to a task asked to take back and what they allowed (their answers alone: by "person"), the
 * last answer on each ID the one that holds.
 */
export function takeBackOf(task: Pick<Task, "answers">): { asked: Set<string>; allowed: Set<string> } {
  const asked = new Set<string>();
  const allowed = new Set<string>();
  for (const a of task.answers ?? []) {
    if (a.by !== "person" || !a.takeBack) continue;
    const yes = new Set(a.takeBack.allowed ?? []);
    for (const id of a.takeBack.asked ?? []) {
      asked.add(id);
      if (yes.has(id)) allowed.add(id);
      else allowed.delete(id);
    }
  }
  return { asked, allowed };
}
