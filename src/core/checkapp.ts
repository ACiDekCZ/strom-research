// The person's answer to a check of a site given in the Strom app (spec 175 K1): works, only to be viewed there, does
// not work — with a note or none. Only through a pairing the person confirmed (device/check/<T…>, sealed: the app paired
// on this computer through device/x of the bridge, a device of the home network through its gateway), never by the
// bridge's token alone: an agent may hold that, and --check is the person's word (strom task wake T… --check). Written
// as that command in the person's terminal writes it, by a strom of its own for the app (givenIn app; the device named
// where it came from one).

import type { Task } from "./model.ts";
import { ANSWER_MAX, CHECK_ANSWERS, type CheckAnswer } from "./model.ts";
import type { Tree } from "./tree.ts";
import { ui, type UIKey } from "../cli/ui.ts";
import type { DecideAnswer, DecideRun } from "./decide.ts";
import { handedTo, isHanded } from "./handover.ts";

/** The words of a check's body (any other: refused as a body the action does not take). */
export const CHECK_TAKES = ["check", "text", "expect"] as const;

/** A refusal in the research's language (error and text alike), its code and fields. */
function refused(tree: Tree, key: UIKey, code: string, values: Record<string, string>, extra: Record<string, unknown> = {}): Record<string, unknown> {
  const text = ui(tree.lang, key, values);
  return { error: text, code, text, params: values, ...extra };
}

function body400(tree: Tree, shape: string): { status: number; body: Record<string, unknown> } {
  return { status: 400, body: { ...refused(tree, "ui.decide.refused.body", "device.body", {}), error: shape } };
}

/** The task's ID from the path (T and digits), as the research writes it; none: not a task's. */
export function checkTaskId(raw: string | undefined): string | undefined {
  const m = raw ? /^T(\d{1,9})$/iu.exec(raw) : null;
  return m ? `T${m[1]!.padStart(4, "0")}` : undefined;
}

/**
 * A check answered ({check, text?, expect?}): the strom command to run (strom task wake T… --check … [--answer …]
 * --expect …), or why it is refused before one runs — no task that waits (404 waiting.none), changed meanwhile
 * elsewhere (409 waiting.changed: expect is not its at now), one that waits for no check (409 waiting.no-check).
 */
export function checkAsk(tree: Tree, id: string, body: Record<string, unknown>): { argv: string[] } | { status: number; body: Record<string, unknown> } {
  const shape = `the body: {"check": "works" | "view" | "no", "text"?: "<a note, at most ${ANSWER_MAX} characters>", "expect"?: "<the item's at>"}`;
  if (Object.keys(body).some((k) => !(CHECK_TAKES as readonly string[]).includes(k))) return body400(tree, shape);
  if (typeof body.check !== "string" || !(CHECK_ANSWERS as readonly string[]).includes(body.check)) return body400(tree, shape);
  const check = body.check as CheckAnswer;
  if (body.text !== undefined && typeof body.text !== "string") return body400(tree, shape);
  const text = typeof body.text === "string" ? body.text.normalize("NFC").trim() : "";
  // a note of several lines is the person's; any other control character is no text of theirs
  if (/[\u0000-\u0008\u000B-\u001F\u007F-\u009F]/u.test(text) || [...text].length > ANSWER_MAX) return body400(tree, shape);
  if (body.expect !== undefined && (typeof body.expect !== "string" || !body.expect.trim() || body.expect.length > 40)) return body400(tree, shape);
  const t = tree.get<Task>(id);
  if (!t || t.type !== "task" || t.retracted || t.state !== "waiting") return { status: 404, body: refused(tree, "ui.check.refused.none", "waiting.none", { id }, { id }) };
  if (isHanded(t)) {
    const h = handedTo(t)!;
    return { status: 409, body: refused(tree, "ui.error.task.handed", "task.handed", { task: id, to: h.to, since: h.since }) };
  }
  if (typeof body.expect === "string" && body.expect !== t.updated) return { status: 409, body: refused(tree, "ui.check.refused.changed", "waiting.changed", { id }, { id, at: t.updated }) };
  if (!t.awaitsCheck) return { status: 409, body: refused(tree, "ui.check.refused.noCheck", "waiting.no-check", { id }, { id }) };
  return { argv: ["task", "wake", id, `--check=${check}`, ...(text ? [`--answer=${text}`] : []), `--expect=${t.updated}`] };
}

/** How a strom's answer of a check becomes the app's: the task back in the queue, or the refusals as the app reads them. */
export function checkAnswered(open: () => Tree, id: string, check: string, status: number, said: Record<string, unknown>): DecideAnswer {
  if (status === 503) return [503, said, { "Retry-After": String(said.retry ?? 5) }];
  const tree = open();
  if (status === 200) {
    const t = tree.get<Task>(id);
    return [200, { task: id, check, state: t?.state ?? "open", head: said.head, ...(said.parent !== undefined ? { parent: said.parent } : {}) }];
  }
  const code = typeof said.code === "string" ? said.code : "";
  if (code === "task.changed") return [409, refused(tree, "ui.check.refused.changed", "waiting.changed", { id }, { id, at: tree.get<Task>(id)?.updated ?? "" })];
  if (code === "task.not-waiting" || code === "task.none" || code === "record.none" || code === "task.wake-done" || code === "task.wake-doing") return [404, refused(tree, "ui.check.refused.none", "waiting.none", { id }, { id })];
  if (code === "task.no-check") return [409, refused(tree, "ui.check.refused.noCheck", "waiting.no-check", { id }, { id })];
  return [status, said];
}

/** A check answered as the person in the Strom app: checked first, written by a strom of its own (`run`), answered. */
export function checkOne(open: () => Tree, run: DecideRun, id: string, body: Record<string, unknown>): Promise<DecideAnswer> {
  const ask = checkAsk(open(), id, body);
  if (!("argv" in ask)) return Promise.resolve([ask.status, ask.body]);
  return new Promise((resolve) => run(ask.argv, (status, said) => resolve(checkAnswered(open, id, String(body.check), status, said))));
}
