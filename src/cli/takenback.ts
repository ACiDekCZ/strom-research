// What is said of a write that ended on the way (core/unfinished.ts): found under way, taken back, left as it is, or waiting
// because it cannot be taken back now.

import { heldParams, unfinishedState, type Held, type TakenBack } from "../core/unfinished.ts";
import { cmdQuote } from "../core/runsync.ts";
import { ui } from "./ui.ts";

/** A send of the Strom app, or its tree: kept in .strom, its bridge writes it again by itself. */
const ofApp = (file: string) => /(?:^|[\\/])\.strom[\\/]/u.test(file);
const named = (file: string | undefined, lang: string) => (file === undefined ? ui(lang, "ui.cut.unknown") : ofApp(file) ? ui(lang, "ui.cut.app") : file);

/** What became of it, as the command that found it says under its own answer. */
export function takenBackSaid(cut: TakenBack, lang: string): string {
  const file = named(cut.file, lang);
  if (cut.unread) return ui(lang, "ui.cut.unread", { file });
  if (!cut.back) return ui(lang, "ui.cut.kept", { file });
  return [
    ui(lang, "ui.cut.back", { file }),
    ...(cut.left?.length ? [ui(lang, "ui.cut.left", { files: cut.left.join(", ") })] : []),
    ...(cut.file === undefined || ofApp(cut.file) ? [] : [ui(lang, "ui.cut.again", { file: cmdQuote(cut.file) })]),
  ].join(" ");
}

export interface UnderWay {
  state: "writing" | "ended";
  file?: string;
  at?: string;
  held?: Held;
  text: string;
  /** What to do about it, while it cannot be taken back. */
  hint?: string;
}

/** The write under way in a research, or one that ended and could not be taken back yet — and why (strom status, strom doctor); none: undefined. */
export function underWay(root: string, keyOf: () => Buffer | undefined, lang: string): UnderWay | undefined {
  const u = unfinishedState(root, keyOf);
  if (!u) return undefined;
  const file = named(u.file, lang);
  if (!u.held) return { ...u, text: ui(lang, u.state === "writing" ? "ui.cut.writing" : "ui.cut.ended", { file }) };
  // (the way on in the words of a large write refused meanwhile: core/unfinished.ts heldError)
  return { ...u, text: ui(lang, "ui.cut.held", { file }), hint: ui(lang, `ui.error.sync.unfinished.${u.held.why}.hint`, heldParams(u.held)) };
}

/** The same as a program reads it. */
export const underWayData = (u: UnderWay): Record<string, unknown> => ({
  state: u.state,
  ...(u.file !== undefined ? { file: u.file } : {}),
  ...(u.at !== undefined ? { at: u.at } : {}),
  ...(u.held ? { held: u.held.why, ...(u.held.records ? { records: u.held.records } : {}) } : {}),
});
