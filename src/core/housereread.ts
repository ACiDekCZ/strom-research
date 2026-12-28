// A contradiction of a house read again (spec 208 K2.4, K2.5): what was gone through with nothing found and a finding
// elsewhere contradicts (HouseUnknown.against, strom house add unknown --against) is read again only when the person
// says so, and only in the years they give — one task (origin house-reread:<A…>, level verify), outside the house's own
// research: its state, its window and its look stay as they are, nothing comes after it by itself. What it found is
// written beside the contradiction (HouseUnknown.reads); the contradiction and what was gone through stay as written.

import { UsageError } from "./errors.ts";
import { findHouse, houseRows } from "./houses.ts";
import type { House, HouseReread, HouseUnknown, Place, Source, Task } from "./model.ts";
import { phrase } from "./phrases.ts";
import { create, update } from "./records.ts";
import { actsAsArchive } from "./state.ts";
import type { Tree } from "./tree.ts";

/** The origin of a contradiction's reading: house-reread:<A…> (no task of a house's research: no house: prefix). */
export const HOUSE_REREAD_PREFIX = "house-reread:";
/** A task reading again what a finding contradicts. */
export const forReread = (t: Pick<Task, "origin" | "reread">): boolean => typeof t.origin === "string" && t.origin.startsWith(HOUSE_REREAD_PREFIX) && !!t.reread;
/** The house (A…) of such a reading. */
export const rereadHouseOf = (t: Pick<Task, "origin" | "reread">): string | undefined => (forReread(t) ? t.origin.slice(HOUSE_REREAD_PREFIX.length) : undefined);

/** What one such reading takes before this research measured them (minutes; no price). */
export const REREAD_MINUTES = 15;

const LIVE = new Set<Task["state"]>(["open", "doing", "parked", "waiting"]);

/** The years from–to as a text says them. */
export const yearSpan = (y: { from: number; to: number }): string => (y.from === y.to ? String(y.from) : `${y.from}–${y.to}`);

/** Whole years, from ≤ to. */
export const yearsOk = (from: unknown, to: unknown): boolean => Number.isInteger(from) && Number.isInteger(to) && (from as number) >= 1 && (from as number) <= (to as number) && (to as number) <= 9999;

/** The years a range was read in, as written ("1790–1810", "1790–95", "1790, 1801"): the first to the last; none said, none. */
export function yearsWritten(text: string | undefined): { from: number; to: number } | undefined {
  if (!text) return undefined;
  const whole = text.replace(/(?<!\p{Nd})([0-9]{4})(\s*[–-]\s*)([0-9]{2})(?!\p{Nd})/gu, (_, a: string, dash: string, b: string) => `${a}${dash}${a.slice(0, 2)}${b}`);
  const years = [...whole.matchAll(/(?<!\p{Nd})[0-9]{4}(?!\p{Nd})/gu)].map((m) => Number(m[0])).filter((y) => y >= 1000);
  return years.length ? { from: Math.min(...years), to: Math.max(...years) } : undefined;
}

/** The live reading of a contradiction (u…) of a house. */
export function liveReread(tree: Tree, house: string, unknown: string): Task | undefined {
  return tree.list<Task>("task").find((t) => !t.retracted && LIVE.has(t.state) && rereadHouseOf(t) === house && t.reread!.unknown === unknown);
}

/** What a contradiction contradicts: gone through with nothing found, still there. */
const contradicted = (h: House, u: HouseUnknown) => (u.against ? h.passed.find((p) => p.id === u.against && p.found !== true) : undefined);

/** Why a contradiction is not read again now: no such one (house.reread.none), settled by the person (house.reread.settled). Else undefined. */
export function rereadRefusal(h: House, unknown: string): { reasonCode: string; why: string } | undefined {
  const u = h.unknown.find((x) => x.id === unknown);
  if (!u || !contradicted(h, u)) return { reasonCode: "house.reread.none", why: `${h.id} ${unknown}: nothing gone through with nothing found that a finding contradicts` };
  if (u.settled) return { reasonCode: "house.reread.settled", why: `${h.id} ${unknown}: the person settled it` };
  return undefined;
}

/** A contradiction's reading as the house whole gives it (GET /houses/<ref> unknown[].reread, feature house.reread). */
export function rereadOut(tree: Tree, h: House, unknown: string, archive = actsAsArchive(tree)): Record<string, unknown> | undefined {
  const u = h.unknown.find((x) => x.id === unknown);
  if (!u?.against) return undefined;
  const live = archive ? undefined : liveReread(tree, h.id, u.id);
  const offer = !archive && !live && !rereadRefusal(h, u.id);
  const years = offer ? (u.years ?? yearsWritten(contradicted(h, u)?.range?.years)) : undefined;
  // what was read stays the research's in an archive too, its tasks do not
  const reads = (u.reads ?? []).map(({ task, ...r }) => ({ ...r, ...(task && !archive ? { task } : {}) }));
  const out = {
    ...(offer ? { offer: true } : {}),
    ...(years ? { years } : {}),
    ...(live ? { task: live.id, state: live.state === "doing" ? "running" : live.state === "waiting" ? "waiting" : live.state === "parked" ? "held" : "queued" } : {}),
    ...(reads.length ? { reads } : {}),
  };
  return Object.keys(out).length ? out : undefined;
}

/**
 * The person settles a contradiction (strom house reread --settled yes|no, POST /houses/reread {settled}), or takes that
 * back: nothing offered of it, its text and what was read stay. A reading already asked for goes on as it is; what it
 * finds settles nothing and opens nothing. As it is already: nothing written.
 */
export function settleContradiction(tree: Tree, houseId: string, unknown: string, settled: boolean): { house: string; settled: boolean; changed: boolean } {
  return tree.withTreeLock(() => {
    const h = tree.get<House>(houseId)!;
    const u = h.unknown.find((x) => x.id === unknown);
    if (!u?.against) throw new UsageError(noContradiction(h, unknown), { code: "house.reread.none", hint: `strom house show ${h.id}` });
    if (!!u.settled === settled) return { house: h.id, settled, changed: false };
    const at = new Date().toISOString().slice(0, 10);
    update<House>(
      tree,
      h.id,
      "house",
      (x) => ({ ...x, unknown: x.unknown.map(({ settled: was, ...y }) => (y.id === unknown ? { ...y, ...(settled ? { settled: { at, by: "user" as const } } : {}) } : { ...y, ...(was ? { settled: was } : {}) })) }),
      { op: "house.set", summary: `${h.id} ${unknown} ${settled ? "settled by the person" : "not settled any more: the person's word"}` },
    );
    return { house: h.id, settled, changed: true };
  });
}

/** The refusal of an item that is no contradiction. */
export const noContradiction = (h: House, unknown: string): string => `${h.id} ${unknown}: no contradiction of what was gone through`;

/** The house of a reading asked for: its record (one of the tree's facts alone has no contradiction). */
export function rereadHouse(tree: Tree, ref: string): House {
  const row = findHouse(tree, ref, houseRows(tree));
  const h = row.id ? tree.get<House>(row.id) : undefined;
  if (!h) throw new UsageError(`${row.key}: nothing written of its history, nothing to read again`, { code: "house.reread.none", hint: `strom house show ${row.key}` });
  return h;
}

/** The source read again as its task names it: its title, else what was gone through as written. */
function sourceName(tree: Tree, h: House, u: HouseUnknown): { name: string; where: string } {
  const p = contradicted(h, u)!;
  const s = p.source ? tree.get<Source>(p.source) : undefined;
  // the range said at the end of what was gone through (house add passed --range) is of the reading before
  const cut = p.range ? p.what.lastIndexOf(" – ") : -1;
  const name = s?.title || (cut > 0 ? p.what.slice(0, cut) : p.what);
  return { name, where: s?.recordset ?? [s ? `${s.id} ${name}` : name, p.url].filter(Boolean).join(" — ") };
}

/** What a contradiction's reading reads, in words (the question to the person). */
export const rereadSource = (tree: Tree, h: House, unknown: string): string => sourceName(tree, h, h.unknown.find((x) => x.id === unknown)!).name;

/** A text of at most `max` characters, never cut inside a character. */
const short = (s: string, max: number): string => (s.length <= max ? s : `${s.slice(0, max - 1).replace(/[\ud800-\udbff]$/u, "")}…`);

/**
 * The person has a contradiction read again (strom house reread, POST /houses/reread): one task, only the source with
 * nothing found and only the years given, on top of the queue (top false: in its own turn). Its reading alive: given
 * back, its years as they were. Refused: rereadRefusal, an archive before the call.
 */
export function askReread(tree: Tree, houseId: string, unknown: string, years: { from: number; to: number }, opts: { top?: boolean } = {}): { house: string; unknown: string; task: string; made: boolean } {
  return tree.withTreeLock(() => {
    const h = tree.get<House>(houseId)!;
    const no = rereadRefusal(h, unknown);
    if (no) throw new UsageError(no.why, { code: no.reasonCode, hint: `strom house show ${h.id}` });
    const at = new Date().toISOString();
    const top = opts.top === false ? {} : { queueAt: { do: "next" as const, at } };
    const live = liveReread(tree, h.id, unknown);
    if (live) {
      if (live.state === "parked" || (live.state === "open" && opts.top !== false))
        update<Task>(tree, live.id, "task", (t) => ({ ...t, state: "open" as const, asked: at, ...top }), { op: "task.order", summary: `${live.id} asked by the person${opts.top === false ? "" : ": next"}` });
      return { house: h.id, unknown, task: live.id, made: false };
    }
    const u = h.unknown.find((x) => x.id === unknown)!;
    const lang = tree.lang;
    const place = tree.get<Place>(h.place);
    const said = { house: `${place?.names[0]?.name ?? h.place} ${h.house}`, years: yearSpan(years) };
    const src = sourceName(tree, h, u);
    const why = (text: string) => phrase(lang, "house.reread.why", { text });
    const task = create<Task>(
      tree,
      "task",
      {
        level: "verify",
        priority: 3,
        subject: [h.id],
        state: "open",
        what: short(phrase(lang, "house.reread.what", { ...said, source: short(src.name, 110) }), 200),
        where: [short(src.where, 500)],
        why: why(short(u.text, 1000 - why("").length)),
        doneWhen: short(phrase(lang, "house.reread.done", { years: said.years, house: h.id, item: unknown }), 500),
        origin: `${HOUSE_REREAD_PREFIX}${h.id}`,
        reread: { unknown, from: years.from, to: years.to },
        asked: at,
        ...top,
      },
      (id) => `+${id} task "${h.id} ${unknown} read again, ${said.years}": the person's word`,
    );
    return { house: h.id, unknown, task: task.id, made: true };
  });
}

/**
 * What the reading found (strom house reread result, the agent's): written beside the contradiction, which stays as it
 * is — the years read (of those asked: nothing found holds for them alone), found with its source. One a task: said
 * again while the task lives, it takes the place of what was said. Refused without a reading alive.
 */
export function rereadResult(tree: Tree, houseId: string, unknown: string, r: { found: boolean; text: string; years?: { from: number; to: number }; source?: string; page?: string }): { house: string; task: string; read: HouseReread } {
  return tree.withTreeLock(() => {
    const h = tree.get<House>(houseId)!;
    const task = h.unknown.some((x) => x.id === unknown) ? liveReread(tree, h.id, unknown) : undefined;
    if (!task) throw new UsageError(`${h.id} ${unknown} is not being read again: only the person asks for it (strom's terminal, the Strom app)`, { code: "house.reread.none", hint: `strom house show ${h.id}` });
    const asked = task.reread!;
    const years = r.years ?? { from: asked.from, to: asked.to };
    if (years.from < asked.from || years.to > asked.to) throw new UsageError(`${task.id} reads ${yearSpan(asked)} alone: --years within them`, { code: "house.body" });
    const read: HouseReread = { at: new Date().toISOString().slice(0, 10), from: years.from, to: years.to, found: r.found, text: r.text, task: task.id, ...(r.source ? { source: r.source } : {}), ...(r.source && r.page ? { page: r.page } : {}) };
    update<House>(
      tree,
      h.id,
      "house",
      (x) => ({ ...x, unknown: x.unknown.map((u) => (u.id === unknown ? { ...u, reads: [...(u.reads ?? []).filter((y) => y.task !== task.id), read] } : u)) }),
      { op: "house.set", summary: `${h.id} ${unknown} read again ${yearSpan(years)}: ${r.found ? "found" : "nothing found"}` },
    );
    return { house: h.id, task: task.id, read };
  });
}

/** Whether a reading an agent closes done says yet what it found. */
export const rereadSaid = (tree: Tree, t: Task): boolean => !!tree.get<House>(rereadHouseOf(t) ?? "")?.unknown.find((u) => u.id === t.reread?.unknown)?.reads?.some((r) => r.task === t.id);

/** What of a house is not known, as a brief says it: a contradiction with what its readings said. */
export const unknownLine = (u: HouseUnknown): string => `${u.text}${(u.reads ?? []).map((r) => ` [read again ${yearSpan(r)}: ${r.found ? "found" : "nothing found"} — ${r.text}]`).join("")}${u.settled ? " [settled by the person]" : ""}`;

/** The section of a reading's brief: the contradiction, the source, the years, what was read of it before. */
export function rereadBrief(tree: Tree, t: Task): string | undefined {
  const h = tree.get<House>(rereadHouseOf(t) ?? "");
  const u = h?.unknown.find((x) => x.id === t.reread!.unknown);
  if (!h || !u) return undefined;
  const p = h.passed.find((x) => x.id === u.against);
  const s = p?.source ? tree.get<Source>(p.source) : undefined;
  const place = tree.get<Place>(h.place);
  const numbers = h.numbers.filter((n) => !n.notSame).map((n) => `${n.number}${n.from || n.to ? ` (${n.from ?? ""}–${n.to ?? ""})` : ""}`);
  return [
    `## Read again, on the person's word: the house ${h.id}, ${place?.names[0]?.name ?? h.place} ${h.house}`,
    `- the years: ${yearSpan(t.reread!)} — these alone`,
    `- the source: ${[s ? `${s.id} ${s.title}` : undefined, s?.recordset, p?.url ?? s?.url].filter(Boolean).join(", ") || (p?.what ?? "?")} — this alone`,
    ...(p ? [`- gone through before (${p.id}, stays as written): ${p.what}`] : []),
    `- what contradicts it (${u.id}, stays as written): ${unknownLine(u)}${u.source ? ` [${u.source}]` : ""}`,
    ...(numbers.length ? [`- the house's other numbers: ${numbers.join(", ")}`] : []),
    `- the end: strom house reread result ${h.id} --item ${u.id} --found yes|no --text "<what the source says>" (yes: --source S… --locator "…"; not all the years read: --years <those read>)`,
  ].join("\n");
}

/** An agent at such a reading adds no task (K2.5: nothing further is read by itself). Refused with the way on. */
export function refuseInReread(tree: Tree, session: { task?: string } | undefined, what: string): void {
  const task = session?.task ? tree.get<Task>(session.task) : undefined;
  if (!task || !forReread(task)) return;
  throw new UsageError(`${what}: not in the reading ${task.id} — it reads one source in the years given, nothing comes after it by itself`, {
    code: "house.reread.only",
    hint: `what else seems worth reading: said in the text of strom house reread result ${rereadHouseOf(task)} --item ${task.reread!.unknown} …; the person decides`,
  });
}
