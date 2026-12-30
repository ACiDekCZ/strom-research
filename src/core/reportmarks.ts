// What the reports of the readers (notes/readings) say in short, each read once while it stays as it is
// (core/filekept.ts): which images it says something of and what came of each. The summary of the reading of scans
// (core/readstats.ts) and the readings of a few images (core/readings.ts) need no more than that of most of them.

import path from "node:path";
import { takenOf } from "./filekept.ts";
import { parseReport, type Finding } from "./reader.ts";

/** An image's block of a report. */
export interface ReportMark {
  media?: string;
  number?: number;
  /** Its result, only where the block says one (a line "result:"): a block without it is no reading. */
  result?: Finding["result"];
  /** The reader marked something illegible there. */
  illegible?: true;
}

export interface ReportMarks {
  /** The book of its first line "# Reading B…-", wherever it stands in the report. */
  book?: string;
  /** The same of its head alone (before the first block), where it is another. */
  headBook?: string | null;
  /** The report begins as strom begins one ("# Reading"). */
  strom?: true;
  /** It says of itself it is a reading of scans: "scans" by its line "# Reading B…", "named" where only its name may say so. */
  scans?: "scans" | "named";
  marks: ReportMark[];
}

/** A line of a report's block that says its result. */
const RESULT_LINE = /^\s*(?:[-*]\s+)?\**result\**\s*:/imu;

const bookIn = (text: string, re: RegExp): string | undefined => re.exec(text)?.[1]?.toUpperCase();

/** What a report says in short. */
export function marksOf(text: string): ReportMarks {
  const book = bookIn(text, /^# Reading ([Bb]\d+)-/m);
  const head = bookIn(text.split(/^##\s/m)[0] ?? "", /^# Reading ([Bb]\d+)-/);
  const scans = !/^# Reading /m.test(text) ? undefined : /^# Reading [BbMm]\d+/m.test(text) ? "scans" : "named";
  return {
    ...(book ? { book } : {}),
    ...(head !== book ? { headBook: head ?? null } : {}),
    ...(text.startsWith("# Reading") ? { strom: true as const } : {}),
    ...(scans ? { scans } : {}),
    marks: parseReport(text).map((f) => ({
      ...(f.media ? { media: f.media } : {}),
      ...(f.number !== undefined ? { number: f.number } : {}),
      ...(RESULT_LINE.test(f.text) ? { result: f.result } : {}),
      ...(f.illegible?.length ? { illegible: true as const } : {}),
    })),
  };
}

/**
 * The marks of every report in notes/readings, by its file's name, in the order of the names. Another reading of a report
 * (parseReport, saysNothing) or other marks: another name, or the old ones stay (reports-3: the answers of spec 212, also without their line "also:").
 */
export function reportMarks(root: string, write = true): Map<string, ReportMarks> {
  return takenOf(root, "reports-3", path.join(root, "notes", "readings"), ".md", marksOf, write);
}
