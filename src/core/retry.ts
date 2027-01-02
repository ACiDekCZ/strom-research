// Return a waiting task to the agent from What waits (spec 089): images of an archive only the browser goes to, where
// the agent could manage alone once something changed — its browser held the downloads back, the agent's session ended
// mid-way, the person saved nothing by hand yet but the agent's browser reaches the archive, or a viewer strom media save
// does not know (the agent reads it from the screen only). Never a letter, the family, an archive's
// permission, a request sent, nor a proposal of a transcript; never in an archive. The person's alone (strom task wake
// --retry: the menu's What waits, the Strom app through the bridge) — at most RETRY_MAX returns a day, so a cause that
// lasts never loops; what the task waits on now said beside it (K3.1), with its images (K2.1).
// Since 30 November 2026 (K1.6–K1.9) also a site the person was to look at or check, or another wait, at an archive the
// agent's browser may go to (the person's "through the browser", a path strom's list does not keep tools off): what a
// person would do there the agent's browser does — save or read its images, find a volume and its link — so a reason
// of then (a bot check of a downloader, a browser not connected) is one the agent manages now; another wait only by its
// own address there, or with files of its book set aside the agent now decides itself. Read when shown: waits written
// before count the same, nothing migrated.

import type { Task, RecordSet } from "./model.ts";
import type { Tree } from "./tree.ts";
import { Settings } from "./config.ts";
import { actsAsArchive } from "./state.ts";
import { firstUrlIn, taskUrlOf, waitKindOf, waitPhaseOf, type WaitGroup } from "./waitkind.ts";
import { agentSaveWait, savesLie } from "./ownsave.ts";
import { afterUnsaved, askHeld, forgetUnsaved, type AfterUnsaved } from "./saveagain.ts";
import { parkedIdle, stillUnsaved } from "./idlesessions.ts";
import { settleDownloadsAsked } from "./archivewait.ts";
import { allSaves, type SaveRecord } from "./browser.ts";
import { isArchive } from "./mode.ts";
import { writableUnasked } from "./integrity.ts";
import { heldTasks, type HeldByView } from "./holdsview.ts";
import { bookBrowserArchive, browserState, signedImages, type BrowserState } from "./browserhelp.ts";
import { levelAt } from "./archivetrouble.ts";
import { browserConnectors } from "./connector.ts";
import { knownScreenOnly, type KnownTerms } from "./knownterms.ts";
import { knownTerms, loadArchives, wayOf, type ArchiveLevel } from "./terms.ts";
import { asideFiles, awaitedMissing, inboxState, type AsideFile } from "./inboxwait.ts";
import { parseImageList } from "./media.ts";
import { phrase } from "./phrases.ts";
import { PROFILES } from "../agents/profiles.ts";
import { humanWhen } from "../cli/human.ts";
import { isHanded } from "./handover.ts";

/** At most this many returns of one task within RETRY_WINDOW_MS — a cause that lasts never loops. */
export const RETRY_MAX = 3;
export const RETRY_WINDOW_MS = 24 * 3600_000;
/** How many times a task keeps (Task.retried.times). */
export const RETRY_KEPT = 5;

/**
 * Why it waits now, as the agent could go on: held (the browser held the downloads back), stopped (the agent's session
 * ended while its browser saved), screen (a viewer media save does not know, its browser ready), or the state of the
 * agent's browser for images saved by hand (ready, no-extension, agent-without-browser); web (a site to look at or
 * check at an archive the agent's browser reaches now: it looks there itself), aside (files of its book set aside: the
 * agent decides them itself, K1.9), archive-refused (the archive refused the agent's browser as it saved its images: by
 * hand from now on, never returned — `can` false, no `until`).
 */
export type RetryWhy = "archive-refused" | "held" | "stopped" | "screen" | "web" | "aside" | BrowserState;

export interface RetryView {
  why: RetryWhy;
  /** Only read from the screen: no image is saved (a viewer strom media save does not know). */
  screen?: true;
  /** The archive's host (held: the one that held the downloads back). */
  host?: string;
  /** The images still missing; left out when not known. */
  images?: number;
  /** Why it waits now, in the research language (impersonal). */
  says: string;
  /** Returned before and waits again (the last return). */
  again?: { at: string };
  /** False: RETRY_MAX returns within RETRY_WINDOW_MS — not before `until` (none: never by a return, archive-refused). */
  can: boolean;
  until?: string;
}

/** What one look at What waits reads once for all its tasks (filled as needed). */
export interface RetryCache {
  shared?: string | undefined;
  saves?: SaveRecord[];
  holders?: Map<string, HeldByView>;
  agent?: string | undefined;
  now?: number;
  terms?: KnownTerms[];
  /** The hosts of the connectors whose images come through the browser. */
  hosts?: string[];
  state?: ReturnType<typeof browserState>;
  /** The files of the inbox set aside (K1.9). */
  aside?: AsideFile[];
}

const site = (h: string) =>
  h
    .toLowerCase()
    .replace(/^\*\./u, "")
    .replace(/^www\./u, "");

/** Whether a host belongs to one of the connectors whose images come through the browser. */
function viaConnector(tree: Tree, c: RetryCache, url: string | undefined): boolean {
  if (!url || !URL.canParse(url)) return false;
  c.hosts ??= browserConnectors(tree.env, c.shared).flatMap((x) => x.manifest.hosts.map(site));
  const host = site(new URL(url).hostname);
  return c.hosts.some((h) => host === h || host.endsWith(`.${h}`));
}

/**
 * The tasks whose images the agent's browser was to save and no open session holds any more (a run stopped by hand, a
 * time limit, a computer switched off; the browser held the files back): the agent's own work, nothing the person
 * decides or allows — back in the queue for the agent starting now, or put aside until their next try (core/saveagain.ts),
 * the person's only once every try saved nothing. Waits of an older strom too (its "to be allowed in the browser" of an
 * image never tried again), and what an older strom parked over its idle sessions with no time it comes back at, where
 * it recorded such images (core/idlesessions.ts). A download running now is waited for. At the start of a session, a run
 * and the bridge, and once strom was updated; between the sessions of a run (`taken`) files that lie there are left to
 * what takes them. Committed.
 */
export function resumeStoppedSaves(tree: Tree, now = Date.now(), o: { taken?: boolean } = {}): string[] {
  if (isArchive(tree) || tree.dryRun || !tree.key) return [];
  const mayBe = (t: Task) => t.state === "waiting" && !!t.awaits && !t.proposal && !t.awaitsCheck && !isHanded(t);
  const mayBeParked = (t: Task) => parkedIdle(t) && !t.proposal && !t.retracted && !isHanded(t);
  const tasks = tree.list<Task>("task");
  const waiting = tasks.filter(mayBe);
  const saves = waiting.length ? allSaves(tree.root) : [];
  let holders: Map<string, HeldByView> | undefined;
  const stopped = saves.length ? waiting.filter((t) => !!agentSaveWait(tree, t, saves) && !(holders ??= heldTasks(tree)).has(t.id)) : [];
  const parked = o.taken ? [] : tasks.filter((t) => mayBeParked(t) && !!stillUnsaved(tree, t));
  if (!stopped.length && !parked.length) return [];
  const settings = new Settings(tree.env, {});
  const shared = settings.shared()?.value;
  const back: string[] = [];
  const asks: { id: string; x: AfterUnsaved }[] = [];
  tree.atomically(() => {
    if (!writableUnasked(tree)) return;
    const at = new Date(now).toISOString();
    for (const id of stopped.map((t) => t.id)) {
      const t = tree.get<Task>(id);
      const own = t && mayBe(t) ? agentSaveWait(tree, t) : undefined;
      if (!t || !own) continue;
      const lie = savesLie(own, t, { shared, downloads: settings.downloads(), now });
      if (lie === "running" || (lie && o.taken)) continue;
      const x = afterUnsaved(tree, t, own, { steps: settings.saveAgainMinutes(), now, from: Math.max(...own.saves.map((r) => r.at)), uncounted: !!lie });
      const text = x.how === "open" ? phrase(tree.lang, "retry.note.resumed") : x.how === "later" ? x.task.parkedReason! : x.task.waitingOn!;
      tree.put({ ...x.task, ...(x.how === "open" ? { queueAt: { do: "next", at } } : {}), notes: [...t.notes, { text, at, by: tree.actor }], updated: at } as Task, {
        op: x.how === "open" ? "task.wake" : x.how === "later" ? "task.park" : "task.wait",
        targets: [id],
        summary: x.how === "open" ? `${id} back in the queue: saving its images through the agent's browser goes on (its session ended mid-way)` : x.how === "later" ? `${id} put aside until ${x.until}: its images not saved through the agent's browser (tries: ${x.tries})` : `${id} wait: its images not saved through the agent's browser in ${x.tries} tries`,
        reason: own.held.length ? "the browser held the files back" : "the agent's session ended while its browser was saving",
      });
      if (x.held) asks.push({ id, x });
      back.push(id);
    }
    for (const id of parked.map((t) => t.id)) {
      const t = tree.get<Task>(id);
      const images = t && mayBeParked(t) ? stillUnsaved(tree, t) : undefined;
      if (!t || !images) continue;
      const { parkedReason: _r, ...rest } = t;
      tree.put({ ...rest, state: "open", postponed: images, queueAt: { do: "next", at }, notes: [...t.notes, { text: phrase(tree.lang, "retry.note.resumed"), at, by: tree.actor }], updated: at } as Task, {
        op: "task.wake",
        targets: [id],
        summary: `${id} back in the queue: images ${images.images} of ${images.recordset} still to be saved through the agent's browser (it was parked with no time it comes back at)`,
        reason: "its images were not saved through the agent's browser",
      });
      back.push(id);
    }
    if (!back.length) return;
    // what the agent's browser was to save for them and never did: the next session saves it anew
    forgetUnsaved(tree, back);
    tree.commit(`Tasks back: saving through the agent's browser goes on (${back.join(", ")})`);
  });
  if (!back.length) return back;
  for (const a of asks) if (askHeld(tree, a.id, a.x, shared)) tree.commit(`Task waits: the browser holds the files back (${a.id})`);
  // a question of an older strom whose images are only put aside now: over
  settleDownloadsAsked(tree);
  return back.filter((id) => tree.get<Task>(id)?.state === "open");
}

/** The book a task works in: its images', the one its wait names, the one its --where names. */
function bookOf(t: Task): string | undefined {
  return t.awaits?.recordset ?? t.wait?.book ?? t.where.find((w) => /^B\d{4,}$/u.test(w));
}

/** The address a wait itself gives (its check's, its --url, one its words name) — never its book's nor its archive's. */
function ownUrlOf(t: Task): string | undefined {
  return webUrlOf(t.awaitsCheck?.url) ?? webUrlOf(t.wait?.url) ?? webUrlOf(firstUrlIn(t.waitingOn ?? ""));
}

/** The returns of a task within the window, the oldest first. */
function recent(t: Task, now: number): string[] {
  return (t.retried?.times ?? []).filter((x) => Number.isFinite(Date.parse(x)) && now - Date.parse(x) < RETRY_WINDOW_MS).sort();
}

/** Whether it may be returned now; when not, until when. */
export function retryLimit(t: Task, now = Date.now()): { can: boolean; until?: string } {
  const r = recent(t, now);
  if (r.length < RETRY_MAX) return { can: true };
  return { can: false, until: new Date(Date.parse(r[r.length - RETRY_MAX]!) + RETRY_WINDOW_MS).toISOString() };
}

/** A time of today as HH:MM, another day's with its day. */
function when(iso: string, lang: string, now: number): string {
  const d = new Date(iso);
  const n = new Date(now);
  const hm = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth() && d.getDate() === n.getDate() ? hm : humanWhen(iso, lang);
}

/** The images of the task still missing; undefined when not known. */
function missingImages(tree: Tree, c: RetryCache, t: Task): number | undefined {
  if (!t.awaits) return undefined;
  const inbox = inboxState(tree, c.shared, t);
  if (inbox && inbox.want > 0) return inbox.missing.length;
  const asked = parseImageList(t.awaits.images);
  if (!asked?.length) return undefined;
  return awaitedMissing(tree, t, asked).length;
}

/**
 * Whether a waiting task may be returned to the agent from What waits, and why it waits now — undefined where it is no
 * work the agent could manage alone (see the file's head). `group` and `url` as What waits has them, else found here.
 */
export function retryOf(tree: Tree, t: Task, c: RetryCache = {}, at?: { group?: WaitGroup; url?: string | undefined }): RetryView | undefined {
  if (t.state !== "waiting" || t.proposal || isHanded(t) || (t.awaitsPermission && !t.awaits)) return undefined;
  // only a person does it (a snapshot of a street panorama, spec 145 T15): never returned to the agent
  if (t.wait?.human) return undefined;
  if (waitPhaseOf(t) !== "todo") return undefined;
  const kind = waitKindOf(t);
  if (kind === "letter" || kind === "family" || kind === "permission") return undefined;
  if (actsAsArchive(tree)) return undefined;
  const now = c.now ?? Date.now();
  const lang = tree.lang;
  const agentName = () => {
    c.agent ??= new Settings(tree.env, {}).agent(tree.config).value;
    return c.agent;
  };
  const browser = () => (c.state ??= browserState(tree.env, agentName(), tree.root));
  const stateSays = (s: BrowserState, archive: string) =>
    s === "ready"
      ? phrase(lang, "retry.ready", { archive })
      : s === "no-extension"
        ? phrase(lang, "retry.noext")
        : phrase(lang, "retry.agent", { agent: PROFILES[agentName() as keyof typeof PROFILES]?.name ?? agentName() ?? "?" });

  if (t.awaits) {
    const book = webUrlOf(tree.get<RecordSet>(t.awaits.recordset)?.url);
    const a = book ? levelAt(tree, book, c.shared) : undefined;
    if (a?.paused && !signedImages(a)) {
      const images = missingImages(tree, c, t);
      return { why: "archive-refused", can: false, host: a.host, ...(images !== undefined ? { images } : {}), says: phrase(lang, "retry.refused", { archive: a.title ?? a.host }) };
    }
  }
  // an archive by hand only, for its own reason or the person's word: nothing the agent's browser began there goes on
  // (spec 206 K2.5) — the images are the person's to save, the task waits for them
  if ((t.awaits || t.awaitsBrowser) && byHandOnly(levelAt(tree, webUrlOf(tree.get<RecordSet>(t.awaits?.recordset ?? "")?.url) ?? (at && "url" in at ? at.url : taskUrlOf(tree, t, at?.group)), c.shared))) return undefined;
  let view: Omit<RetryView, "says" | "can" | "until" | "again"> & { says: string } | undefined;
  // the agent's browser saved them: held back by the browser, or its session ended mid-way
  c.saves ??= allSaves(tree.root);
  const own = agentSaveWait(tree, t, c.saves);
  if (own) {
    c.holders ??= heldTasks(tree);
    if (c.holders.has(t.id)) return undefined; // its session goes on with it
    if (own.held.length) view = { why: "held", host: own.held[0]!.host, images: own.missing.length, says: phrase(lang, "retry.held", { host: own.held[0]!.host }) };
    else {
      view = { why: "stopped", host: own.saves[0]?.host ?? "", images: own.missing.length, says: phrase(lang, "retry.stopped") };
      if (!view.host) delete view.host;
    }
  }
  // held back in every try there was (core/saveagain.ts): the site's downloads to be allowed is what it waits for
  const heldAt = !view && t.awaits && t.awaitsPermission ? loadArchives(tree.env).pending.find((q) => q.trouble?.kind === "downloads" && t.awaitsPermission!.hosts.includes(q.host ?? q.trouble.host))?.trouble?.host : undefined;
  if (heldAt) {
    const images = missingImages(tree, c, t);
    view = { why: "held", host: heldAt, ...(images !== undefined ? { images } : {}), says: phrase(lang, "retry.held", { host: heldAt }) };
  }
  // another wait (kind other): only by the address it gives itself — its book's archive says nothing of what it waits on
  const other = kind === "other" && !t.awaits && !t.awaitsBrowser;
  const url = other ? ownUrlOf(t) : at && "url" in at ? at.url : taskUrlOf(tree, t, at?.group);
  if (!view && other) {
    // files of its book set aside as another scan than the image of their number: the agent decides them itself (K1.9)
    const book = bookOf(t);
    const files = book ? (c.aside ??= asideFiles(tree, c.shared)).filter((a) => a.kind === "other" && a.recordset === book) : [];
    if (files.length) view = { why: "aside", says: phrase(lang, "retry.aside", { book: book!, n: String(files.length) }) };
  }
  if (!view && url && knownScreenOnly(url, (c.terms ??= knownTerms(tree.env)))) {
    // a viewer strom media save does not know: its images only read from the screen
    const a = bookBrowserArchive(tree, url, c.shared);
    if (!a?.permitted || a.imagesOnly) return undefined;
    const s = browser().state;
    const archive = a.title ?? a.host;
    const images = missingImages(tree, c, t);
    view = {
      why: s === "ready" ? "screen" : s,
      screen: true,
      host: a.host,
      ...(images !== undefined ? { images } : {}),
      says: s === "ready" ? phrase(lang, "retry.screen", { archive }) : `${stateSays(s, archive)}; ${phrase(lang, "retry.screen.note")}`,
    };
  }
  if (!view && t.awaits) {
    // images to be saved by hand of a book the agent's browser may go to
    const book = webUrlOf(tree.get<RecordSet>(t.awaits.recordset)?.url) ?? url;
    const a = bookBrowserArchive(tree, book, c.shared);
    const host = book && URL.canParse(book) ? new URL(book).hostname.toLowerCase() : undefined;
    if (!a?.permitted && !viaConnector(tree, c, book)) return undefined;
    const s = browser().state;
    const images = missingImages(tree, c, t);
    view = { why: s, ...(a?.host ?? host ? { host: (a?.host ?? host)! } : {}), ...(images !== undefined ? { images } : {}), says: stateSays(s, a?.title ?? a?.host ?? host ?? "") };
  }
  if (!view && !t.awaits && (kind === "web" || kind === "check" || other)) {
    // a site to look at or check, at an archive the agent's browser may go to: what a person would do there, it does (K1.6)
    const a = bookBrowserArchive(tree, url, c.shared);
    if (!a?.permitted || a.imagesOnly) return undefined;
    const s = browser().state;
    const archive = a.title ?? a.host;
    view = { why: s === "ready" ? "web" : s, host: a.host, says: s === "ready" ? phrase(lang, "retry.web", { archive }) : stateSays(s, archive) };
  }
  if (!view && t.awaitsBrowser) {
    // the agent's browser was not connected: the person returns it once it is (a choice of one waits for their answer)
    if (t.awaitsBrowser.names?.length) return undefined;
    view = { why: browser().state, says: phrase(lang, "retry.browser") };
  }
  if (!view) return undefined;
  const again = t.retried ? { at: t.retried.at } : undefined;
  const says = again ? `${view.says}; ${phrase(lang, view.why === "held" ? "retry.again.held" : "retry.again", { time: when(again.at, lang, now) })}` : view.says;
  return { ...view, says, ...(again ? { again } : {}), ...retryLimit(t, now) };
}

/** Whether an archive's images are by a person's hand only now — not one signed for (the browser saves them), nor one only without its browser here. */
const byHandOnly = (a: ArchiveLevel | undefined): boolean => !!a && !signedImages(a) && (a.level === "manual" || a.level === "forbidden" || (wayOf(a) === "manual" && (!!a.permission || a.auto?.why !== "no-browser")));

const webUrlOf = (u: string | undefined) => (u && /^https?:\/\//iu.test(u) && URL.canParse(u) ? u : undefined);
