// The manual tasks (strom task manual): the waiting tasks whose result a person saves as files into a folder of the
// shared inbox — images by their numbers, or a site the person looks at with the book it is to be searched in. A view
// of what strom knows already (core/inboxwait.ts: which folder, what lies there, what is missing), read only: nothing
// written, no folder made, no site opened. A site with no such folder wants an answer, not a file: only counted. What
// only a person does (wait.human) and what the agent's own browser saves now are none of them.
//
// --all: the other waiting tasks as well, by what they wait for (waitKindOf): a site with no folder, a letter, the
// family, other — each with what to find out, the link, whom and which books it is about, what is known and how its
// answer is written; one only a person does (the task says so, or strom's list of archives has the site's terms keep
// tools off) marked. The rest only counted, by why: none that waits is left out unsaid.

import fs from "node:fs";
import path from "node:path";
import type { Family, House, Person, RecordSet, Task } from "./model.ts";
import type { Tree } from "./tree.ts";
import { idOrder } from "./idorder.ts";
import { awaitedMissing, DOWNLOADING, folderFiles, inboxState, inboxWaitOf, registeredImages, type InboxState } from "./inboxwait.ts";
import { collectFiles, inboxFolderFor, parseImageList } from "./media.ts";
import { bookOfTask } from "./books.ts";
import { SENDABLE, taskUrlOf, waitGroupOf, waitKindOf, waitPhaseOf, webUrl, type WaitKind } from "./waitkind.ts";
import { houseName, savedByAgentNow, waitOnNow } from "./waiting.ts";
import { personLabel } from "./query.ts";
import { censusHidden } from "./census.ts";
import { houseHidden, locateHandOf } from "./houses.ts";
import { Settings } from "./config.ts";
import { hostOf, termsFor } from "./terms.ts";
import { isHanded } from "./handover.ts";

export interface ManualTask {
  task: Task;
  /** What to do, as the task says it. */
  todo: string;
  url?: string;
  book: { id: string; title: string };
  /** The images asked for; none: which ones is not known. */
  want: number[];
  /** Of them, those in the research already (one waited for again, as a better copy, is not). */
  registered: number[];
  /** Of them, those neither in the research nor lying in the folder. */
  missing: number[];
  /** The folder (whole path; without a shared folder set: inbox/<folder>), and whether it is there. */
  dir: string;
  exists: boolean;
  /** The name of the file to save: the first image missing; which ones not known, none. */
  file?: string;
  /** The images lying in the folder, not taken yet. */
  lying: string[];
  /** Files lying there that are no images. */
  other: string[];
  /** The state of the folder as What waits has it (why what lies there is not taken). */
  inbox?: InboxState;
}

/** Files a folder may hold beside the images: a whole book's ZIP is unpacked by strom, a download goes on. */
const TAKEN_OTHERWISE = /\.zip$/iu;

function lyingIn(dir: string): { images: string[]; other: string[] } {
  const images = folderFiles(dir);
  let all: string[] = [];
  try {
    if (fs.existsSync(dir)) all = collectFiles([dir]);
  } catch {
    // a folder that cannot be read: what folderFiles gave
  }
  const known = new Set(images);
  const name = (f: string) => path.relative(dir, f).normalize("NFC");
  return { images: images.map(name), other: all.filter((f) => !known.has(f) && !DOWNLOADING.test(f) && !TAKEN_OTHERWISE.test(f)).map(name) };
}

/** Whether a task waits for files a person saves or for a site they look at (what this list is about). */
function byHand(t: Task): boolean {
  const kind = t.state === "waiting" ? waitKindOf(t) : undefined;
  return (kind === "images" || kind === "web") && !t.retracted && !t.wait?.human;
}

/** One task as the list has it; undefined: it waits for no file of a folder. */
export function manualTask(tree: Tree, shared: string | undefined, t: Task): ManualTask | undefined {
  if (!byHand(t)) return undefined;
  const wait = inboxWaitOf(tree, t);
  // images waited for in words alone: the one book the task is about has its folder too
  const id = wait?.recordset ?? (waitKindOf(t) === "images" ? bookOfTask(tree, t) : undefined);
  const b = id ? tree.get<RecordSet>(id) : undefined;
  if (!b) return undefined;
  const folder = wait?.folder ?? inboxFolderFor(b);
  const dir = shared ? path.join(shared, "inbox", folder) : `inbox/${folder}`;
  const want = wait?.want ?? [];
  const inbox = inboxState(tree, shared, t);
  const lying = shared ? lyingIn(dir) : { images: [], other: [] };
  const wanting = new Set(awaitedMissing(tree, t, want));
  const have = registeredImages(tree, b.id);
  const missing = inbox?.missing ?? want.filter((n) => wanting.has(n));
  const url = webUrl(t.wait?.url) ?? webUrl(b.url) ?? taskUrlOf(tree, t);
  return {
    task: t,
    todo: waitOnNow(tree, t),
    ...(url ? { url } : {}),
    book: { id: b.id, title: b.title },
    want,
    registered: want.filter((n) => have.has(n) && !wanting.has(n)),
    missing,
    dir,
    exists: !!shared && fs.existsSync(dir),
    ...(want.length ? { file: `${missing[0] ?? want[0]}.jpg` } : {}),
    lying: lying.images,
    other: lying.other,
    ...(inbox ? { inbox } : {}),
  };
}

/** Every manual task of the research by its number, and how many wait for a site with no folder. */
export function manualTasks(tree: Tree, shared: string | undefined): { tasks: ManualTask[]; noFolder: number } {
  const all = tree.list<Task>("task").filter(byHand);
  const agents = savedByAgentNow(tree, all);
  const mine = all.filter((t) => !agents.has(t.id)).sort((a, b) => idOrder(a.id, b.id));
  const tasks = mine.map((t) => manualTask(tree, shared, t)).filter((x): x is ManualTask => !!x);
  return { tasks, noFolder: mine.length - tasks.length };
}

/** The sections of the other waiting tasks, in their order. */
export const OTHER_SECTIONS = ["web", "letter", "family", "other"] as const;
export type OtherSection = (typeof OTHER_SECTIONS)[number];

/** Why a waiting task is only counted: its request went out, a check or a decision of the person's, saved by the agent's browser now, held back by a setting, handed over. */
export const COUNTED = ["sent", "check", "permission", "transcript", "saving", "held", "handed"] as const;
export type Counted = (typeof COUNTED)[number];

/** Whom a mark "only a person" comes from: the task itself (wait.human), or the terms of the site as strom's list of archives has them. */
export type OnlyPerson = "task" | "terms";

export interface OtherTask {
  task: Task;
  section: OtherSection;
  kind: WaitKind;
  todo: string;
  url?: string;
  /** Whom the letter goes to. */
  to?: string;
  /** Whom it is about: people, a couple, a house — by their number and as a person reads them. */
  about: { id: string; name: string }[];
  books: { id: string; title: string }[];
  /** What is known already: the task's notes and the answers it had. */
  known: string[];
  human?: OnlyPerson;
  /** The command that writes the answer (the person's); none: it closes by itself once what it asks for is there. */
  write?: string;
  /** The command that says its request went out, where one is sent. */
  send?: string;
}

/** Only a person does it: the task says so, or the site's terms keep every tool off its images or the whole site. */
export function onlyPerson(tree: Tree, t: Task, url: string | undefined): OnlyPerson | undefined {
  if (t.wait?.human) return "task";
  const kind = waitKindOf(t);
  if (kind !== "web" && kind !== "images" && !t.wait?.url) return undefined;
  const level = url ? termsFor(tree.env, hostOf(url))?.level : undefined;
  return level === "manual" || level === "forbidden" ? "terms" : undefined;
}

/** What a task is about, as the tree has it now: one merged by the one it went into, one taken back left out. */
function aboutOf(tree: Tree, t: Task): { id: string; name: string }[] {
  const out = new Map<string, string>();
  const personOf = (id: string): Person | undefined => {
    let p = tree.get<Person>(id);
    for (let hops = 0; p?.mergedInto && hops < 10; hops++) p = tree.get<Person>(p.mergedInto);
    return p?.type === "person" && !p.retracted ? p : undefined;
  };
  for (const id of t.subject) {
    const p = personOf(id);
    if (p) {
      out.set(p.id, personLabel(p));
      continue;
    }
    const r = tree.get<Family | House>(id);
    if (!r || r.retracted) continue;
    if (r.type === "family") out.set(r.id, r.partners.map((x) => personOf(x)).filter((x) => !!x).map((x) => personLabel(x!)).join(" & "));
    else if (r.type === "house") out.set(r.id, houseName(tree, r));
  }
  return [...out].map(([id, name]) => ({ id, name }));
}

/** One waiting task that waits for no file of a folder, as --all has it; undefined: it is only counted, or does not wait. */
export function otherTask(tree: Tree, t: Task): OtherTask | undefined {
  if (t.state !== "waiting" || countedAs(t)) return undefined;
  const kind = waitKindOf(t);
  const section: OtherSection = kind === "images" ? "web" : kind === "letter" || kind === "family" || kind === "web" ? kind : "other";
  const group = waitGroupOf(tree, t);
  const url = taskUrlOf(tree, t, group);
  const to = t.wait?.to?.trim() || (section === "letter" && (group.kind === "office" || group.kind === "archive") ? group.name : undefined);
  const human = onlyPerson(tree, t, url);
  const ids = [t.awaits?.recordset, t.wait?.book, ...t.where].filter((x): x is string => !!x && /^B\d{4,}$/u.test(x));
  const books = [...new Set(ids)].map((id) => tree.get<RecordSet>(id)).filter((b): b is RecordSet => b?.type === "recordset").map((b) => ({ id: b.id, title: b.title }));
  const known = [...t.notes.map((n) => n.text), ...(t.answers ?? []).map((a) => a.whole ?? a.answer ?? "")].map((x) => x.trim()).filter(Boolean);
  return {
    task: t,
    section,
    kind,
    todo: waitOnNow(tree, t),
    ...(url ? { url } : {}),
    ...(to ? { to } : {}),
    about: aboutOf(tree, t),
    books,
    known: [...new Set(known)],
    ...(human ? { human } : {}),
    ...(locateHandOf(t) ? {} : { write: `strom task wake ${t.id} --answer "…"` }),
    ...(section === "letter" || section === "family" ? { send: `strom task sent ${t.id}` } : {}),
  };
}

/** Why a waiting task is only counted, by the task alone; undefined: it is listed. */
function countedAs(t: Task): Exclude<Counted, "saving" | "held"> | undefined {
  if (isHanded(t)) return "handed";
  if (t.proposal) return "transcript";
  const kind = waitKindOf(t);
  if (t.awaitsCheck || kind === "check") return "check";
  if ((t.awaitsPermission && !t.awaits) || kind === "permission") return "permission";
  return SENDABLE.includes(kind) && waitPhaseOf(t) === "sent" ? "sent" : undefined;
}

/**
 * Every waiting task (strom task manual --all): those with a folder first, as without it, then the others by section
 * and number; how many are only counted, by why. Listed and counted together: all that waits.
 */
export function everyWaiting(tree: Tree, shared: string | undefined): { folder: ManualTask[]; others: OtherTask[]; counted: Partial<Record<Counted, number>> } {
  const { tasks: folder } = manualTasks(tree, shared);
  const listed = new Set(folder.map((m) => m.task.id));
  const rest = tree.list<Task>("task").filter((t) => t.state === "waiting" && !t.retracted && !listed.has(t.id));
  const agents = savedByAgentNow(tree, rest);
  const settings = new Settings(tree.env, {});
  const census = censusHidden(settings.census(tree.config));
  const houses = houseHidden(tree, settings.houses(tree.config));
  const counted: Partial<Record<Counted, number>> = {};
  const others: OtherTask[] = [];
  for (const t of rest.sort((a, b) => idOrder(a.id, b.id))) {
    const why = census(t) || houses(t) ? "held" : agents.has(t.id) ? "saving" : countedAs(t);
    const o = why ? undefined : otherTask(tree, t);
    if (o) others.push(o);
    else counted[why ?? "held"] = (counted[why ?? "held"] ?? 0) + 1;
  }
  others.sort((a, b) => OTHER_SECTIONS.indexOf(a.section) - OTHER_SECTIONS.indexOf(b.section));
  return { folder, others, counted };
}
