// strom diary — the research's diary for a person (spec 142): day by day what the agent worked on, where it looked,
// what it found, what stays open; a few sentences of each day first. Read only, no AI, in the research language;
// --json gives the same for the Strom app (the IDs of the records there only).

import { register } from "../cli/registry.ts";
import type { Context } from "../cli/context.ts";
import { lines } from "../cli/format.ts";
import { ui, type UIKey } from "../cli/ui.ts";
import { eventName, humanCost, humanDate, humanDay, humanPlace, statusName } from "../cli/human.ts";
import { UsageError } from "../core/errors.ts";
import { dayBefore, diary, localDay, parseDay, type DiaryDay, type DiaryEntry, type DiarySearch } from "../core/diary.ts";
import { resolveResearch } from "./research.ts";
import type { Who } from "../core/overview.ts";

/** The most days one diary lists. */
const MAX_DAYS = 366;
/** The facts a session's paragraph lists; the rest is counted. */
const FACTS = 5;

function whoText(w: Who): string {
  return `${w.years ? `${w.name} (${w.years})` : w.name} [${w.id}]`;
}

/** A local day as a person reads it: "18. 11." (the year when it is another one). */
function dayText(day: string, lang: string): string {
  return humanDay(`${day}T12:00:00.000Z`, lang);
}

/** A moment's time on this computer's clock: "14:02". */
function clock(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function cost(usd: number | undefined, partial: boolean | undefined, lang: string): string {
  return usd === undefined ? "" : ` · ${humanCost(usd, lang)}${partial ? "+" : ""}`;
}

function searchText(q: DiarySearch, lang: string): string {
  const where = [q.book?.title, q.archive ? `(${q.archive.name})` : undefined].filter(Boolean).join(" ");
  const pages = q.pages ? ui(lang, "ui.diary.pages", { pages: q.pages.replace(/-/gu, "–") }) : undefined;
  const place = [where, pages].filter(Boolean).join(", ");
  return `${q.question}${place ? ` – ${place}` : ""}: ${ui(lang, `ui.diary.q.${q.result}` as UIKey)}`;
}

function entryText(e: DiaryEntry, lang: string): string[] {
  const t = (k: UIKey, v: Record<string, string | number> = {}) => ui(lang, k, v);
  const when = `${clock(e.started)}${e.ended ? `–${clock(e.ended)}` : ""}`;
  const out = [`  ${when} · ${e.line ? e.line.name : t("ui.diary.noline")}${cost(e.costUsd, e.costPartial, lang)}`];
  if (e.task) out.push(`    ${t("ui.diary.task", { what: e.task.what, outcome: t(`ui.diary.outcome.${e.task.outcome}` as UIKey) })}`);
  for (const q of e.searches) out.push(`    ${t("ui.diary.searched", { what: searchText(q, lang) })}`);
  if (e.persons.length) out.push(`    ${t("ui.diary.persons", { names: e.persons.map(whoText).join(", ") })}`);
  if (e.facts.length) {
    out.push(`    ${t("ui.diary.facts")}`);
    for (const f of e.facts.slice(0, FACTS)) {
      const core = [f.fact.value, humanDate(f.fact.date, lang), humanPlace(f.fact.place, f.fact.house, lang)].filter(Boolean).join(", ");
      out.push(`      ${f.name} – ${eventName(f.fact.kind, lang, f.fact.label)}${core ? `: ${core}` : ""} · ${statusName(f.fact.status, lang)}`);
    }
    if (e.facts.length > FACTS) out.push(`      ${t("ui.recent.more", { n: e.facts.length - FACTS })}`);
  }
  if (e.result !== "none") out.push(`    ${t("ui.diary.result", { what: t(`ui.diary.result.${e.result}` as UIKey) })}`);
  if (e.summary) out.push(`    ${t("ui.diary.summary", { text: e.summary })}`);
  else if (e.interrupted) out.push(`    ${t("ui.diary.interrupted")}`);
  else if (e.state === "open") out.push(`    ${t("ui.diary.running")}`);
  if (e.next) out.push(`    ${t("ui.diary.next", { text: e.next })}`);
  return out;
}

function dayLines(d: DiaryDay, lang: string): string[] {
  const head = ui(lang, "ui.diary.day", { day: dayText(d.day, lang), sessions: d.sessions, done: d.tasksDone, parked: d.tasksParked, persons: d.persons, facts: d.facts });
  const out = [`${head}${cost(d.costUsd, d.costPartial, lang)}`, ...d.summary.map((s) => `  ${s}`)];
  for (const e of d.entries) out.push("", ...entryText(e, lang));
  return out;
}

register({
  path: ["diary"],
  summary: "The research's diary for a person: day by day what was worked on, where it was looked for, what was found and what stays open — a few sentences of each day first",
  description:
    "Made of what the research already holds (its sessions, their searches Q, the operation logs): no AI, nothing written,\n" +
    "free. Each day: its sessions, tasks done and put aside, new people and facts, its cost, and the day in a few\n" +
    "sentences; then each session — its task, its line, the books and images looked through, what came of it, its\n" +
    "summary whole and its next step. A session over midnight is its first day's. Only the days asked for are read.\n" +
    "--json: {days: [{day, sessions, tasksDone, tasksParked, persons, facts, costUsd?, summary: [sentences], about,\n" +
    "entries: [{id, started, ended?, state, line, task?, about, searches, persons, facts, result, interrupted, summary?,\n" +
    "next?, costUsd?}]}], from, to, line?, last?} — last: the last day with work, when the days asked for had none.",
  group: "analysis",
  tree: true,
  options: [
    { name: "day", type: "string", value: "<YYYY-MM-DD|today|yesterday>", description: "the (last) day to show (default today)" },
    { name: "days", type: "string", value: "<n>", description: `how many days back from it (default 1, at most ${MAX_DAYS})` },
    { name: "line", type: "string", value: "<G…>", description: "only the sessions of this line of the research" },
  ],
  examples: ["strom diary", "strom diary --day yesterday", "strom diary --days 7", "strom diary --day 2026-03-14 --line G0001", "strom diary --json"],
  run(ctx: Context, { opts }) {
    const tree = ctx.tree();
    const lang = ctx.uiLang();
    // an archive: nobody works on it, no diary of work is said
    if (ctx.actsAsArchive()) return { text: ui(lang, "ui.diary.archive", { name: tree.config.name }), data: { archive: true, days: [] } };
    const today = localDay(Date.now());
    const given = opts.day === undefined ? "today" : String(opts.day).trim().toLowerCase();
    const last = given === "today" ? today : given === "yesterday" ? dayBefore(today) : parseDay(given);
    if (!last) throw new UsageError(`--day must be a date YYYY-MM-DD, today or yesterday, not "${String(opts.day)}"`, { hint: "strom diary --day yesterday" });
    const n = opts.days === undefined ? 1 : Number(opts.days);
    if (!Number.isInteger(n) || n < 1 || n > MAX_DAYS) throw new UsageError(`--days must be a whole number from 1 to ${MAX_DAYS}`);
    const line = opts.line === undefined ? undefined : resolveResearch(tree, String(opts.line)).id;
    const days = Array.from({ length: n }, (_, i) => dayBefore(last, i));
    const d = diary(tree, days, lang, line ? { line } : {});
    const title = d.line ? ui(lang, "ui.diary.title.line", { name: tree.config.name, line: d.line.name }) : ui(lang, "ui.diary.title", { name: tree.config.name });
    if (!d.days.length) {
      const none = n === 1 ? ui(lang, "ui.diary.none.day", { day: dayText(last, lang) }) : ui(lang, "ui.diary.none.days", { from: dayText(d.from, lang), to: dayText(d.to, lang) });
      return { text: lines(title, none, d.last ? ui(lang, "ui.diary.last", { day: dayText(d.last, lang), date: d.last }) : undefined), data: d };
    }
    const out: string[] = [title];
    for (const day of d.days) out.push("", ...dayLines(day, lang));
    return { text: lines(...out), data: d };
  },
});
