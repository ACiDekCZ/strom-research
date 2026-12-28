// What an agent's session wrote, looked over when it closes. Each write is validated as it is made (its form, its seal,
// nothing lost: core/tree.ts, cli/commit.ts); what one fact says against another — a birth after the death, a child of
// two families, a person twice in one census — only strom check said, over the whole research (minutes in a big one).
// Here only what the session's own records are named in, without reading the files again. Said to the agent, never in
// the way of the close.

import fs from "node:fs";
import path from "node:path";
import { check, type Finding } from "./check.ts";
import type { Session } from "./model.ts";
import { opsLogsOf } from "./opslog.ts";
import type { Tree } from "./tree.ts";

/** Findings said at most; the rest by their number. */
const SAID = 5;

/** The records and facts a session wrote (its operation logs, and what this command wrote and did not commit yet). */
export function writtenBy(tree: Tree, s: Pick<Session, "id">): Set<string> {
  const ids = new Set<string>(tree.written.flatMap((o) => o.targets));
  for (const file of opsLogsOf(path.join(tree.root, "data"), s.id)) {
    let text = "";
    try {
      text = fs.readFileSync(file, "utf8");
    } catch {
      continue; // gone meanwhile
    }
    for (const line of text.split("\n")) {
      try {
        if (line.trim()) for (const id of (JSON.parse(line) as { targets?: string[] }).targets ?? []) ids.add(id);
      } catch {
        // a line being written
      }
    }
  }
  ids.delete(s.id);
  return ids;
}

/** Errors and warnings of strom check about what this session wrote; those that count over the whole research are not its own. */
export function sessionFindings(tree: Tree, s: Pick<Session, "id">): Finding[] {
  const ids = writtenBy(tree, s);
  if (![...ids].some((id) => /^[PFEX]\d/u.test(id))) return [];
  const of = (f: Finding): boolean => [f.id, ...Object.values(f.params ?? {})].some((v) => typeof v === "string" && v.split(",").some((id) => ids.has(id)));
  return check(tree, { files: false }).filter((f) => f.level !== "info" && f.count === undefined && f.code !== "counter" && of(f));
}

/** Those findings as the agent reads them when the session closes. */
export function sessionFindingLines(found: Finding[]): string[] {
  if (!found.length) return [];
  return [
    `⚠ what this session wrote does not fit together (${found.length}) — put it right, or leave it with the reason in the next step:`,
    ...found.slice(0, SAID).map((f) => `    ${f.id ?? ""} ${f.message}${f.hint ? ` → ${f.hint}` : ""}`),
    ...(found.length > SAID ? [`    … ${found.length - SAID} more: strom check`] : []),
  ];
}
