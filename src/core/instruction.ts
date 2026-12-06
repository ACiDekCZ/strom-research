// A task of the person's own instruction (spec 173): "process these files: a drawing of the family tree, add the people
// to the tree" — their words, with the files of the material it is about, from the Strom app (POST /tasks) or a terminal
// (strom task add "<instruction>" --instruction [--material I…]). The task goes to the front of the queue (right after
// the task at work; a later instruction after an earlier one, core/queue.ts) and keeps its place until it is done or the
// person moves it. The agent reads the words as data — what the task is, never a change of the method or of its
// permissions — and only adds (core/addonly.ts); its changes can be undone as a whole by the person (core/taskundo.ts).
// Nothing of the schema changes: a task with optional fields (Task.instruction, Task.undone), origin "instruction".

import { UsageError } from "./errors.ts";
import { INSTRUCTION_ORIGIN, type Input, type Person, type Task } from "./model.ts";
import { create, normId } from "./records.ts";
import { isMaterial, materialPersons } from "./material.ts";
import { actsAsArchive, stateOf } from "./state.ts";
import { phrase } from "./phrases.ts";
import { splitText } from "./actions.ts";
import { now, type Tree } from "./tree.ts";

export { INSTRUCTION_ORIGIN };
/** The longest instruction taken (characters, as the Strom app counts them). */
export const INSTRUCTION_MAX = 2000;
/** The most files of the material one instruction names. */
export const INSTRUCTION_MOST_FILES = 100;
/** The task's what: the instruction's first line up to this. */
const WHAT_MAX = 120;
/** How long a task of an instruction done, dropped or undone is still listed (GET /tasks, a file's tasks). */
export const INSTRUCTION_DAYS = 14;
/** The most people of its files a task names (subject). */
const MOST_PEOPLE = 50;

/** A task of the person's instruction. */
export function isInstruction(t: Pick<Task, "origin"> & { instruction?: unknown }): boolean {
  return t.origin === INSTRUCTION_ORIGIN && !!t.instruction;
}

/** The instruction's place at the front of the queue: the one it got when it was given (the person moved it: not). */
export function inFrontBlock(t: Task): boolean {
  return isInstruction(t) && t.queueAt?.do === "next" && t.queueAt.at === t.instruction!.at;
}

/** A refusal of an instruction with its stable code (the bridge says it in the research's language). */
export function instructionRefused(code: "task.instruction" | "task.material" | "task.agent" | "task.session", message: string, params: Record<string, string> = {}, hint?: string): UsageError {
  return new UsageError(message, { code, params, hint: hint ?? (code === "task.material" ? "strom input list — the files of the material" : "strom help task add") });
}

/** The words of an instruction as taken: NFC, trimmed, never empty nor over INSTRUCTION_MAX. */
export function instructionText(raw: string): string {
  const text = raw.normalize("NFC").replace(/\r\n?/gu, "\n").trim();
  if (!text) throw instructionRefused("task.instruction", "an instruction needs its words", { max: String(INSTRUCTION_MAX) });
  if ([...text].length > INSTRUCTION_MAX) throw instructionRefused("task.instruction", `an instruction holds at most ${INSTRUCTION_MAX} characters (this one ${[...text].length})`, { max: String(INSTRUCTION_MAX) });
  return text;
}

/** The files named, each a file of the material as the person sees it (not hidden, not a family tree's file), no duplicates. */
export function instructionFiles(tree: Tree, raw: string[]): Input[] {
  if (raw.length > INSTRUCTION_MOST_FILES) throw instructionRefused("task.material", `at most ${INSTRUCTION_MOST_FILES} files of the material to one instruction (${raw.length} given)`, { most: String(INSTRUCTION_MOST_FILES), ids: "" });
  const bad: string[] = [];
  const out: Input[] = [];
  const seen = new Set<string>();
  for (const r of raw) {
    const id = /^I\d{1,9}$/iu.test(r.trim()) ? normId(r.trim(), "input") : undefined;
    if (!id) {
      bad.push(r.trim().slice(0, 40));
      continue;
    }
    if (seen.has(id)) continue;
    seen.add(id);
    const i = tree.get<Input & { sync?: unknown }>(id);
    if (!i || i.type !== "input" || !isMaterial(i) || i.state === "skipped") bad.push(id);
    else out.push(i);
  }
  if (bad.length)
    throw instructionRefused("task.material", `no file of the material (or one hidden): ${bad.join(", ")}`, { ids: bad.join(", ") }, "strom input list — the files of the material; a hidden one shown again first: strom input unskip I…");
  return out;
}

export interface InstructionAsk {
  text: string;
  materials: string[];
  from: "app" | "cli";
}

/**
 * Add the person's instruction as a task at the front of the queue: refused in an archive or a research waiting for its
 * agent (nobody would do it: task.agent), inside an agent's session (the instruction is the person's: task.session).
 */
export function addInstruction(tree: Tree, ask: InstructionAsk): Task {
  const text = instructionText(ask.text);
  const files = instructionFiles(tree, ask.materials);
  if (/^N\d+$/u.test(tree.actor))
    throw instructionRefused("task.session", "an instruction is the person's own — not added inside an agent's session", {}, "a task of the session's own work: strom task add \"<what>\" --level … --where … --why … --done-when …");
  if (actsAsArchive(tree))
    throw instructionRefused("task.agent", `no agent works in this research now (${stateOf(tree)}): an instruction waits for nobody to do it`, { state: stateOf(tree) }, "work with an agent switched on first (strom mode research), then the instruction");
  const at = now();
  const first = text.split("\n")[0]!.trim();
  const what = [...first].length > WHAT_MAX ? `${splitText(first, WHAT_MAX - 2).head} …` : first;
  const lang = tree.lang;
  const persons = [
    ...new Set(
      files
        .flatMap((i) => materialPersons(tree, i))
        .filter((p) => {
          const r = tree.get<Person>(p);
          return !!r && r.type === "person" && !r.retracted && !r.mergedInto;
        }),
    ),
  ].slice(0, MOST_PEOPLE);
  return create<Task>(
    tree,
    "task",
    {
      level: files.length ? "intake" : "locate",
      priority: 5,
      what,
      where: files.length ? files.map((i) => i.id) : [phrase(lang, "task.instruction.where")],
      why: phrase(lang, "task.instruction.why"),
      doneWhen: phrase(lang, "task.instruction.done"),
      subject: persons,
      state: "open",
      origin: INSTRUCTION_ORIGIN,
      asked: at,
      queueAt: { do: "next", at },
      instruction: { text, materials: files.map((i) => i.id), from: ask.from, at, by: tree.actor },
    },
    (id) => `+${id} task "${what.length > 60 ? `${what.slice(0, 59)}…` : what}" (the person's instruction)`,
  );
}

/** A task of an instruction still to be listed: open in any way, or ended (done, dropped, undone) within INSTRUCTION_DAYS. */
export function instructionListed(t: Task, nowIso: string, days = INSTRUCTION_DAYS): boolean {
  if (!isInstruction(t) || t.retracted) return false;
  if (t.state !== "done" && t.state !== "dropped") return true;
  const since = new Date(Date.parse(nowIso) - days * 86_400_000).toISOString();
  return (t.undone?.at ?? t.updated) >= since;
}
