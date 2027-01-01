// What is said of a write that ended on the way (core/unfinished.ts): found under way, taken back, or left as it is.

import { unfinishedState, type TakenBack } from "../core/unfinished.ts";
import { cmdQuote } from "../core/runsync.ts";
import { ui } from "./ui.ts";

/** A send of the Strom app, or its tree: kept in .strom, its bridge writes it again by itself. */
const ofApp = (file: string) => /(?:^|[\\/])\.strom[\\/]/u.test(file);
const named = (file: string, lang: string) => (ofApp(file) ? ui(lang, "ui.cut.app") : file);

/** What became of it, as the command that found it says under its own answer. */
export function takenBackSaid(cut: TakenBack, lang: string): string {
  const file = named(cut.file, lang);
  if (!cut.back) return ui(lang, "ui.cut.kept", { file });
  return ui(lang, "ui.cut.back", { file }) + (ofApp(cut.file) ? "" : ` ${ui(lang, "ui.cut.again", { file: cmdQuote(cut.file) })}`);
}

/** The write under way in a research, or one that ended and could not be taken back yet (strom status, strom doctor); none: undefined. */
export function underWay(root: string, lang: string): { state: "writing" | "ended"; file: string; at: string; text: string } | undefined {
  const u = unfinishedState(root);
  return u && { ...u, text: ui(lang, u.state === "writing" ? "ui.cut.writing" : "ui.cut.ended", { file: named(u.file, lang) }) };
}
