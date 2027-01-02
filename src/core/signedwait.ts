// Work the person was to do by hand at an archive they signed for (core/signed.ts, spec 211). Where a signature covers a
// person's whole work there (search, pages, the image shown), what waits for the person at that archive is the agent's
// again; where it holds no more (taken back, stopped by the archive, its terms others), what the agent did not finish
// waits for the person as before — the same task, its number kept:
//
//   · taken over (takeSigned): a task that waits for images saved by hand, a site to look at or to check, on an address
//     such a signature opens, and the agent's browser is ready here. `Task.taken` keeps the wait as it was. Never one the
//     person began (a file of theirs lies in its folder, they said it was sent), one an agent said only a person can do
//     (`wait.byHand`: a login, a payment, a check of a person, a panorama, a place to go to), one handed over, a letter,
//     a question to the family. Once for a signature: a task the agent gave back to the person stays theirs;
//   · given back (giveBack): an open task taken over whose address no signature opens now — the wait it had. One at work
//     now is left to its session's end; one whose images came meanwhile, or the person answered, stays with the agent.
//
// Both look at what holds now and write nothing where nothing changes: called when the person signs or takes back, when
// an archive stops a signature, and before an agent's work begins (a research busy then is caught up with there). With
// no signature kept on this computer and no task taken over neither reads anything.

import type { Task } from "./model.ts";
import type { Env } from "./paths.ts";
import { now, newerTree, Tree } from "./tree.ts";
import { actsAsArchive } from "./state.ts";
import { bookBrowserArchive, browserState } from "./browserhelp.ts";
import { Settings } from "./config.ts";
import { allSaves } from "./browser.ts";
import { isHanded } from "./handover.ts";
import { heldTasks } from "./holdsview.ts";
import { locateHandOf } from "./houses.ts";
import { awaitedMissing, handedImages, inboxWaitOf, folderFiles } from "./inboxwait.ts";
import { parseImageList } from "./media.ts";
import { coversWork, signedOf } from "./signed.ts";
import { loadArchives } from "./terms.ts";
import { taskUrlOf, waitKindOf } from "./waitkind.ts";
import { writableUnasked } from "./integrity.ts";
import { effectiveState } from "./queue.ts";
import { detectAgent } from "./which.ts";
import path from "node:path";

/** What only a person does at a site, as the agent says it (strom task wait --by-hand). */
export const BY_HAND = ["login", "paid", "human-check", "panorama", "place"] as const;
export type ByHand = (typeof BY_HAND)[number];

/** Why a task is the person's alone, where it is known by the task itself. */
export function byHandOf(t: Pick<Task, "wait" | "origin">): ByHand | undefined {
  const said = t.wait?.byHand;
  if (typeof said === "string" && (BY_HAND as readonly string[]).includes(said)) return said as ByHand;
  if (t.wait?.human) return "panorama";
  return locateHandOf(t) ? "place" : undefined;
}

/** Whether any signature kept on this computer covers a person's whole work at an archive. */
export function workSigned(env: Env): boolean {
  try {
    return Object.values(loadArchives(env).archives).some((r) => coversWork(signedOf(r)));
  } catch {
    return false;
  }
}

/** When the signature that lets the agent's browser work at this address was given; undefined: none does. */
function signedFor(tree: Tree, url: string | undefined, shared: string | undefined): string | undefined {
  if (!url || !bookBrowserArchive(tree, url, shared)?.forTask) return undefined;
  const host = bookBrowserArchive(tree, url, shared)!.host;
  return signedOf(loadArchives(tree.env).archives[host])?.at;
}

const ofPerson = (t: Task): boolean => !!byHandOf(t) || !!t.proposal || !!t.wait?.takeBack || !!t.awaitsBrowser || !!t.sent || isHanded(t);

/** Whether the person began it: files of theirs in its folder, or given to it for what it asks now. */
function begun(tree: Tree, shared: string | undefined, t: Task): boolean {
  const w = inboxWaitOf(tree, t);
  if (!w) return false;
  if (handedImages(tree, t, w.recordset).length) return true;
  return !!shared && folderFiles(path.join(shared, "inbox", w.folder)).length > 0;
}

export interface TakenOver {
  id: string;
  url: string;
  signedAt: string;
}

/** Whether the agent's browser is ready in this research and nothing keeps the task for the person. */
export const agentsNow = (tree: Tree, t: Task): boolean => browserHere(tree) && !ofPerson(t);

function browserHere(tree: Tree): boolean {
  const agent = detectAgent(tree.env) ?? new Settings(tree.env, {}).agent(tree.config).value;
  return browserState(tree.env, agent, tree.root).state === "ready";
}

/** A task the agent leaves to the person at a site a signature lets it work on: that signature takes it over no more. */
export function triedAt(tree: Tree, t: Task, shared: string | undefined): Task["taken"] {
  if (!workSigned(tree.env)) return undefined;
  const url = taskUrlOf(tree, t);
  const signedAt = signedFor(tree, url, shared);
  return signedAt ? { at: now(), url: url!, signedAt } : undefined;
}

/** The tasks waiting for the person that a signature makes the agent's now. */
export function toTake(tree: Tree, shared: string | undefined): TakenOver[] {
  if (!workSigned(tree.env) || actsAsArchive(tree)) return [];
  // no browser of the agent's here: they stay the person's, as at any archive only a browser reaches
  if (!browserHere(tree)) return [];
  const out: TakenOver[] = [];
  let held: Map<string, unknown> | undefined;
  let saves: Set<string> | undefined;
  for (const t of tree.list<Task>("task")) {
    if (t.state !== "waiting" || t.retracted || ofPerson(t)) continue;
    const kind = waitKindOf(t);
    if (kind !== "images" && kind !== "check" && kind !== "web") continue;
    const url = taskUrlOf(tree, t);
    const signedAt = signedFor(tree, url, shared);
    if (!signedAt || t.taken?.signedAt === signedAt) continue;
    // its session holds it, or the agent's browser saves for it now: the agent's already
    if ((held ??= heldTasks(tree)).has(t.id) || (saves ??= new Set(allSaves(tree.root).filter((r) => r.taken === undefined).map((r) => r.task))).has(t.id)) continue;
    if (begun(tree, shared, t)) continue;
    out.push({ id: t.id, url: url!, signedAt });
  }
  return out;
}

const WAIT_FIELDS = ["waitingOn", "awaits", "awaitsCheck", "awaitsPermission", "wait"] as const;

/** Taken over: open for the agent, the wait it had kept. */
function takenOver(t: Task, x: TakenOver, at: string): Task {
  const was: Record<string, unknown> = {};
  const next: Record<string, unknown> = { ...t };
  for (const k of WAIT_FIELDS) {
    if (t[k] !== undefined && k !== "awaitsPermission") was[k] = t[k];
    delete next[k];
  }
  return { ...(next as unknown as Task), state: "open", taken: { at, url: x.url, signedAt: x.signedAt, was: was as NonNullable<Task["taken"]>["was"] & object }, updated: at };
}

/** The tasks taken over whose address no signature opens now, that nobody works on. */
export function toGiveBack(tree: Tree, shared: string | undefined): string[] {
  if (actsAsArchive(tree)) return [];
  const taken = tree.list<Task>("task").filter((t) => t.taken?.was && !t.retracted);
  if (!taken.length) return [];
  const today = now().slice(0, 10);
  const held = heldTasks(tree);
  return taken.filter((t) => effectiveState(t, today) === "open" && !held.has(t.id) && !signedFor(tree, t.taken!.url, shared)).map((t) => t.id);
}

/** The task as it waited before — undefined: what it waited for came meanwhile, or the person answered it. */
function givenBack(tree: Tree, t: Task, at: string): Task | undefined {
  const { taken, parkedUntil: _u, parkedReason: _r, parkedFor: _f, postponed: _pp, putOff: _po, ...rest } = t;
  const was = taken!.was!;
  if ((t.answers ?? []).some((a) => a.at > taken!.at)) return undefined;
  const back = { ...rest, ...was, state: "waiting", updated: at } as Task;
  const want = was.awaits ? parseImageList(was.awaits.images) : undefined;
  if (want?.length && !awaitedMissing(tree, back, want).length) return undefined;
  return back;
}

/** One of them written as it waited before (true), or as going on: what it waited for came. */
function putBack(tree: Tree, id: string): boolean {
  const t = tree.get<Task>(id)!;
  const at = now();
  const back = givenBack(tree, t, at);
  if (back) tree.put(back, { op: "task.wait", targets: [id], summary: `${id} wait: by hand again${URL.canParse(t.taken!.url) ? ` at ${new URL(t.taken!.url).hostname}` : ""}` });
  else {
    const { taken: _t, ...rest } = t;
    tree.put({ ...rest, updated: at } as Task, { op: "task.edit", targets: [id], summary: `${id}: what it waited for came, it goes on` });
  }
  return !!back;
}

/** The task of a session that ends, left to it while it worked: given back with the session's own end, in its commit. */
export function giveBackEnded(tree: Tree, id: string, shared: string | undefined): void {
  const t = tree.get<Task>(id);
  if (t?.state === "open" && t.taken?.was && !signedFor(tree, t.taken.url, shared)) putBack(tree, id);
}

/** Written under the tree's lock, in one commit; a tree that cannot be written unasked now is left for the next time. */
function settle(tree: Tree, look: () => string[], put: (id: string) => boolean, said: (ids: string[]) => string): string[] {
  if (tree.dryRun || !tree.key || !look().length) return [];
  const done: string[] = [];
  try {
    tree.atomically(() => {
      if (!writableUnasked(tree)) return;
      const ids = look();
      for (const id of ids) if (put(id)) done.push(id);
      if (ids.length) tree.commit(said(done));
    });
  } catch {
    return [];
  }
  return done;
}

/** What waits for the person here and a signature makes the agent's: back in the queue. */
export function takeSigned(tree: Tree, shared: string | undefined): string[] {
  let found: TakenOver[] = [];
  return settle(
    tree,
    () => (found = toTake(tree, shared)).map((x) => x.id),
    (id) => {
      const x = found.find((f) => f.id === id)!;
      tree.put(takenOver(tree.get<Task>(id)!, x, now()), { op: "task.wake", targets: [id], summary: `${id} wake: the agent's browser may do it at ${new URL(x.url).hostname}` });
      return true;
    },
    (ids) => `Tasks back in the queue: the agent's browser may do them (${ids.join(", ")})`,
  );
}

/** What the agent took over and did not finish, where nothing lets it any more: waiting for the person as before. */
export function giveBack(tree: Tree, shared: string | undefined): string[] {
  return settle(
    tree,
    () => toGiveBack(tree, shared),
    (id) => putBack(tree, id),
    (ids) => (ids.length ? `Tasks wait for the person again: by hand only (${ids.join(", ")})` : "Tasks go on: what they waited for came"),
  );
}

/** Both, before an agent's work begins and after a session ends. */
export function followSigned(tree: Tree, shared: string | undefined): { taken: string[]; back: string[] } {
  const back = giveBack(tree, shared);
  return { back, taken: takeSigned(tree, shared) };
}

/** A research another command writes into is waited for this long, no more: it is caught up with later, the person waits here. */
const BUSY_MS = "3000";

export interface Moved {
  root: string;
  name: string;
  ids: string[];
}

/** The same in every research of this computer (`roots`); one strom cannot write now is caught up with at its agent's next start. */
export function followSignedAll(env: Env, roots: readonly string[], shared: string | undefined, which: "take" | "back"): Moved[] {
  if (which === "take" && !workSigned(env)) return [];
  const out: Moved[] = [];
  for (const root of [...new Set(roots)]) {
    try {
      if (newerTree(root, env)) continue;
      const tree = Tree.open(root, { ...env, STROM_LOCK_WAIT_MS: env.STROM_LOCK_WAIT_MS ?? BUSY_MS });
      const ids = which === "take" ? takeSigned(tree, shared) : giveBack(tree, shared);
      if (ids.length) out.push({ root, name: tree.config.name, ids });
    } catch {
      // a tree strom cannot open now
    }
  }
  return out;
}
