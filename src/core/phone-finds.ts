// What the research found, for a paired phone's page (strom phone): its Finds since the person last looked. A find is
// what an agent of the research wrote of the family — never the person's own edits (the Strom app, the terminal) and
// never the research's upkeep:
//
//   a new person (person.add, person.import) · a name of a person found (person.name) · a new family, a child found in
//   one (family.add, family.import, family.child) · a fact found, corrected or newly cited (event.add, event.edit,
//   event.cite — not a citation taken off or put back by an undo) · a new source (source.add) · a conflict resolved
//   (conflict.resolve) · a hypothesis decided (hypothesis.decide — not abandoned; the person decides it, as an agent
//   proposed it: " as proposed")
//
// Tasks, sessions, images, readings, notes, places, settings, stories and what waits are none. Read from the logs of
// each day (data/ops/<yyyy-mm>/<dd>/…, never written again once committed), never from git: an agent at work makes a
// thousand commits a day. Each log is read once and only its finds kept; the answer is kept for the head and the
// window asked, so the page asking again and again reads nothing new. Records gone since (taken back, merged into
// another) say nothing; each text by the records as they are now, cleaned for the phone (forPhone).

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { Env } from "./paths.ts";
import { Tree, type Op } from "./tree.ts";
import { actsAsArchive } from "./state.ts";
import { headCommit } from "./git.ts";
import { factSaid } from "./changelog.ts";
import { conflictTitle, displayName, lifespan, preferred } from "./people.ts";
import { ownerName } from "./overview.ts";
import { forPhone, PERSON } from "./phone-watch.ts";
import { eventName } from "../cli/human.ts";
import type { Conflict, Family, Hypothesis, Person, Source } from "./model.ts";
import { ofFolder } from "./remembered.ts";

/** The window when the page asks for none: the last 24 hours. */
export const FINDS_HOURS = 24;
/** How far back the page may ask, and how far back a find before the window is looked for. */
export const FINDS_BACK_DAYS = 31;
/** At most so many groups in one answer (the newest); the rest counted. */
export const FINDS_GROUPS = 100;

/** What one line of a find says: the page names it in its language, `text` the record's own words. */
export type FindKind = "person" | "name" | "family" | "child" | "fact" | "fixed" | "cited" | "source" | "conflict" | "hypothesis";

export interface FindLine {
  kind: FindKind;
  /** A fact, a name, a source's title, a conflict… as the research says it ("" for a new person or family). */
  text: string;
  at: string;
  /** A fact: its kind (BIRT, MARR, an EVEN…), its name in the language asked, what it says past its name ("12. 3. 1861, Sloup"). */
  fact?: { kind: string; name: string; what: string };
  /** A child: the years of its life ("1861–1890"). */
  span?: string;
  /** A child: its record ID (phone-watch.ts PERSON: never in JSON). */
  [PERSON]?: string;
  /** A hypothesis decided: the variant chosen, its claim as the phone shows it (else its label) — "· decided: …" (K3.13). */
  decided?: string;
}

export interface FindGroup {
  /** Stable for the page to keep what it drew (a hash, never a record's ID). */
  key: string;
  /** person, family: its name (title); sources, resolved: titled by the page. */
  kind: "person" | "family" | "sources" | "resolved";
  title?: string;
  /** A person: the name alone, and the years of the life ("1762–1820") — the title is both. */
  name?: string;
  span?: string;
  /** A family: where it married, the first part of the place with something left as the phone shows it (K3.13). */
  place?: string;
  /** A person: its record ID; a family: its first partner's (phone-watch.ts PERSON: never in JSON). */
  [PERSON]?: string;
  /** Its newest line's moment. */
  at: string;
  lines: FindLine[];
}

export interface Finds {
  since: string;
  groups: FindGroup[];
  /** Groups past FINDS_GROUPS, not given. */
  cut?: number;
  /** The newest find before the window (up to FINDS_BACK_DAYS back): the page offers the older ones. */
  earlier?: string;
}

const FIND_OPS = new Set(["person.add", "person.import", "person.name", "family.add", "family.import", "family.child", "event.add", "event.edit", "event.cite", "source.add", "conflict.resolve", "hypothesis.decide"]);

/** The finds of one log as they were read, by its size (a log of a commit is never written again). */
const logsRead = ofFolder(new Map<string, { size: number; ops: Op[] }>());
/** The answers kept, by the tree, its head and the window (a few: two phones may ask for two windows). */
const kept = ofFolder(new Map<string, Finds>());
const KEPT = 16;

/** Is it a find: an agent's (or a session's), of a kind that is one, not an undo. */
function isFind(o: Op): boolean {
  // a hypothesis is the person's to decide: one decided as an agent proposed it is the research's find
  const proposed = o.op === "hypothesis.decide" && / as proposed$/u.test(o.summary);
  if (!FIND_OPS.has(o.op) || (o.by === "user" && !proposed)) return false;
  if (/^\S+ cites no more /u.test(o.summary) || (o.op === "event.cite" && /^\S+ cites \S+(?:, \S+)* again: /u.test(o.summary))) return false;
  if (o.op === "hypothesis.decide" && / abandoned/u.test(o.summary)) return false;
  return true;
}

/** `settled`: a log of a day long over, never written again (its commit's own): once read it is not even looked at. */
function findsOfLog(file: string, settled: boolean): Op[] {
  const was = settled ? logsRead.get(file) : undefined;
  if (was) return was.ops;
  let size: number;
  try {
    size = fs.statSync(file).size;
  } catch {
    return [];
  }
  const held = logsRead.get(file);
  if (held && held.size === size) return held.ops;
  const ops: Op[] = [];
  let text = "";
  try {
    text = fs.readFileSync(file, "utf8");
  } catch {
    return [];
  }
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    try {
      const o = JSON.parse(line) as Op;
      if (o && typeof o.op === "string" && typeof o.at === "string" && Array.isArray(o.targets) && isFind(o)) ops.push(o);
    } catch {
      // a line being written this moment: read whole the next time (the size differs)
    }
  }
  logsRead.set(file, { size, ops });
  return ops;
}

function list(dir: string): string[] {
  try {
    return fs.readdirSync(dir).sort();
  } catch {
    return [];
  }
}

/**
 * The logs of each day from `from` (a day, yyyy-mm-dd) on, oldest first; the older logs of a month or a session aside.
 * `settled`: of a day before `open` — a month of a research at work has tens of thousands of them, each looked at again
 * after every commit (a second of the bridge's each time, found 2026-12-24).
 */
function logsFrom(dataDir: string, from: string, open: string): { file: string; settled: boolean }[] {
  const dir = path.join(dataDir, "ops");
  const out: { file: string; settled: boolean }[] = [];
  for (const month of list(dir).filter((n) => /^\d{4}-\d{2}$/u.test(n) && n >= from.slice(0, 7)))
    for (const day of list(path.join(dir, month)).filter((n) => /^\d{2}$/u.test(n) && `${month}-${n}` >= from))
      for (const f of list(path.join(dir, month, day))) if (f.endsWith(".jsonl")) out.push({ file: path.join(dir, month, day, f), settled: `${month}-${day}` < open });
  return out;
}

const hashed = (s: string) => crypto.createHash("sha256").update(s).digest("hex").slice(0, 12);

/**
 * The finds of operations, grouped, newest group first; each line once (a fact found and cited: found). A fact is said
 * in `lang` (the page's: its name and its date as the rest of its line; the research language when none).
 */
export function findGroups(tree: Tree, ops: Op[], lang = tree.lang): FindGroup[] {
  const groups = new Map<string, FindGroup>();
  // a fact said once, by what happened to it first in the window; a person or family new in it: no line for its names
  const facts = new Map<string, FindLine>();
  const fresh = new Set<string>();
  const live = (id: string | undefined): Person | Family | undefined => {
    const r = id ? tree.get<Person | Family>(id) : undefined;
    if (!r || (r.type !== "person" && r.type !== "family")) return undefined;
    return r.retracted || (r as Person).mergedInto ? undefined : r;
  };
  const group = (key: string, make: () => Omit<FindGroup, "key" | "at" | "lines"> | undefined): FindGroup | undefined => {
    let g = groups.get(key);
    if (!g) {
      const made = make();
      if (!made) return undefined;
      g = { key: hashed(`${tree.config.id}:${key}`), ...made, at: "", lines: [] };
      groups.set(key, g);
    }
    return g;
  };
  const ofRecord = (r: Person | Family) =>
    group(r.id, () => {
      if (r.type === "person") {
        const span = lifespan(r);
        const title = forPhone(`${displayName(r)}${span ? ` (${span})` : ""}`);
        return title ? { kind: "person", title, name: forPhone(displayName(r)), ...(span ? { span } : {}), [PERSON]: r.id } : undefined;
      }
      const title = forPhone(ownerName(tree, r.id));
      // the family shown in the tree by its first partner there (the app's "Show in the tree"; the phone's page: none)
      const partner = r.partners.map((x) => live(x)).find((x) => x?.type === "person");
      const place = preferred(r.events ?? [], "MARR")?.place?.split(",").map((x) => forPhone(x.trim())).find((x) => x);
      return title ? { kind: "family", title, ...(place ? { place } : {}), ...(partner ? { [PERSON]: partner.id } : {}) } : undefined;
    });
  const add = (g: FindGroup | undefined, line: FindLine) => {
    if (!g || g.lines.some((l) => l.kind === line.kind && l.text === line.text)) return;
    g.lines.push(line);
    if (line.at > g.at) g.at = line.at;
  };

  for (const o of [...ops].sort((a, b) => a.at.localeCompare(b.at))) {
    const [first, second] = o.targets;
    const at = o.at;
    switch (o.op) {
      case "person.add":
      case "person.import":
      case "family.add":
      case "family.import": {
        const r = live(first);
        if (!r) break;
        fresh.add(r.id);
        add(ofRecord(r), { kind: r.type === "person" ? "person" : "family", text: "", at });
        break;
      }
      case "person.name": {
        const r = live(first);
        const m = /^\S+ name (.+?)(?: \([\w-]+\))?(?: ← \S+)?$/u.exec(o.summary);
        const name = m ? forPhone(m[1]!.replace(/\//gu, " ").replace(/\s+/gu, " ").trim()) : "";
        if (r && name && !fresh.has(r.id)) add(ofRecord(r), { kind: "name", text: name, at });
        break;
      }
      case "family.child": {
        const r = live(first);
        const child = live(second ?? /\+child (P\d+)/u.exec(o.summary)?.[1]);
        if (!r || !child || child.type !== "person") break;
        const span = lifespan(child);
        const text = forPhone(`${displayName(child)}${span ? ` (${span})` : ""}`);
        if (text) add(ofRecord(r), { kind: "child", text, at, ...(span ? { span } : {}), [PERSON]: child.id });
        break;
      }
      case "event.add":
      case "event.edit":
      case "event.cite": {
        const r = live(first);
        const id = second ?? /^\+?(E\d+) /u.exec(o.summary)?.[1];
        const e = r?.events.find((x) => x.id === id);
        if (!r || !e || e.retracted) break;
        const raw = factSaid(tree, r.id, e.id, lang) ?? "";
        const said = forPhone(raw);
        if (!said) break;
        const name = eventName(e.kind, lang, e.label);
        const fact = { kind: e.kind, name, what: raw.startsWith(`${name}: `) ? forPhone(raw.slice(name.length + 2)) : "" };
        // a line of its own on the phone: its first letter as a sentence's
        const text = said.charAt(0).toLocaleUpperCase(lang) + said.slice(1);
        const kind: FindKind = o.op === "event.add" ? "fact" : o.op === "event.edit" ? "fixed" : "cited";
        const was = facts.get(`${r.id}:${e.id}`);
        if (was) {
          // said already: as it is now, at its newest moment
          was.text = text;
          was.fact = fact;
          was.at = at;
          const g = ofRecord(r);
          if (g && at > g.at) g.at = at;
          break;
        }
        const line = { kind, text, at, fact };
        facts.set(`${r.id}:${e.id}`, line);
        add(ofRecord(r), line);
        break;
      }
      case "source.add": {
        const s = first ? tree.get<Source>(first) : undefined;
        const text = s && s.type === "source" && !s.retracted ? forPhone(s.title) : "";
        if (text) add(group("sources", () => ({ kind: "sources" })), { kind: "source", text, at });
        break;
      }
      case "conflict.resolve": {
        const c = first ? tree.get<Conflict>(first) : undefined;
        const text = c && c.type === "conflict" && c.state === "resolved" ? forPhone(conflictTitle(tree, c)) : "";
        if (text) add(group("resolved", () => ({ kind: "resolved" })), { kind: "conflict", text, at });
        break;
      }
      case "hypothesis.decide": {
        const h = first ? tree.get<Hypothesis>(first) : undefined;
        const text = h && h.type === "hypothesis" && h.state === "decided" ? forPhone(h.question) : "";
        const v = text && h!.chosen ? h!.variants.find((x) => x.label === h!.chosen) : undefined;
        const decided = v ? forPhone(v.claim) || forPhone(v.label) : "";
        if (text) add(group("resolved", () => ({ kind: "resolved" })), { kind: "hypothesis", text, at, ...(decided ? { decided } : {}) });
        break;
      }
    }
  }
  return [...groups.values()].filter((g) => g.lines.length).sort((a, b) => b.at.localeCompare(a.at));
}

function head(root: string): string {
  return headCommit(root) ?? "";
}

/**
 * The finds of a tree since `since` (an ISO moment; none or not one: the last FINDS_HOURS; at most FINDS_BACK_DAYS
 * back), newest first, and the newest find before them; a fact said in `lang`, the page's (a language code; none or not
 * one: the research language). Kept for the head, the window and the language: asked again with none of them changed,
 * nothing is read. An archive: none. `opened`: the tree the caller read already at the head it says, used while the
 * research is still at it (its records are read once for both), else opened anew.
 */
export function treeFinds(root: string, env: Env, since?: string, now = Date.now(), lang?: string, opened?: { tree: Tree; head: string }): Finds {
  const said = lang && /^[a-z]{2,3}$/u.test(lang) ? lang : undefined;
  const floor = now - FINDS_BACK_DAYS * 86_400_000;
  const asked = since ? Date.parse(since) : NaN;
  const from = new Date(Number.isFinite(asked) ? Math.min(now, Math.max(floor, asked)) : now - FINDS_HOURS * 3_600_000).toISOString();
  const h = head(root);
  // the day moves the floor of what is looked for before the window
  const key = `${root}|${h}|${from}|${new Date(floor).toISOString().slice(0, 10)}|${said ?? ""}`;
  const was = kept.get(key);
  if (was) return was;
  const tree = opened && h && opened.head === h ? opened.tree : Tree.open(root, env);
  let value: Finds = { since: from, groups: [] };
  if (!actsAsArchive(tree)) {
    const dataDir = path.join(root, "data");
    // (today's and yesterday's logs may still be written: a commit over midnight)
    const open = new Date(Math.min(now, Date.now()) - 86_400_000).toISOString().slice(0, 10);
    const ops = logsFrom(dataDir, new Date(floor).toISOString().slice(0, 10), open).flatMap((l) => findsOfLog(l.file, l.settled));
    const inWindow = ops.filter((o) => o.at >= from);
    const groups = findGroups(tree, inWindow, said ?? tree.lang);
    // the newest find before the window that still says something (a record gone since says nothing)
    let earlier: string | undefined;
    const before = ops.filter((o) => o.at < from && o.at >= new Date(floor).toISOString()).sort((a, b) => b.at.localeCompare(a.at));
    for (let i = 0; i < before.length && !earlier; i += 50) earlier = findGroups(tree, before.slice(i, i + 50))[0]?.at;
    value = { since: from, groups: groups.slice(0, FINDS_GROUPS), ...(groups.length > FINDS_GROUPS ? { cut: groups.length - FINDS_GROUPS } : {}), ...(earlier ? { earlier } : {}) };
  }
  kept.set(key, value);
  for (const old of kept.keys()) {
    if (kept.size <= KEPT) break;
    kept.delete(old);
  }
  return value;
}

/** A find of the app's (the bridge, a device of the person's): the record IDs a group or a child line has, said as `person`. */
export type AppFindLine = Omit<FindLine, typeof PERSON> & { person?: string };
export type AppFindGroup = Omit<FindGroup, typeof PERSON | "lines"> & { person?: string; lines: AppFindLine[] };
export interface AppFinds extends Omit<Finds, "groups"> {
  groups: AppFindGroup[];
}

/**
 * The finds as the bridge gives them to the Strom app (GET <token>/finds, feature finds.person): the phone's page's,
 * and the person each group and child line is about by ID, for "Show in the tree" (spec 094 D3) — the app and a device
 * paired with it hold the tree anyway; the phone's page never says an ID.
 */
export function findsForApp(f: Finds): AppFinds {
  const withId = <T extends { [PERSON]?: string }>(x: T): Omit<T, typeof PERSON> & { person?: string } => {
    const { [PERSON]: id, ...rest } = x;
    return { ...rest, ...(id ? { person: id } : {}) };
  };
  return { ...f, groups: f.groups.map((g) => ({ ...withId(g), lines: g.lines.map(withId) })) };
}
