// An archive's default way that does not go on without the person (spec 205 K2.2, K2.3): no browser where only a browser
// goes, a login or a check whether a person is there in it, the site's files held back by it, a refusal of the archive.
// One question for the archive (core/terms.ts PendingQuestion.trouble, the same key as its permission), whatever number
// of tasks met it; they wait for it and come back once it is decided or over. Nothing here asks the archive anything.

import path from "node:path";
import type { Env } from "./paths.ts";
import type { Session } from "./model.ts";
import type { Tree } from "./tree.ts";
import { archiveLevel, archivesMode, askLater, loadArchives, pendingQuestions, questionHosts, troubleStands, type ArchiveLevel, type PendingQuestion, type Trouble, type Way } from "./terms.ts";
import { noteSessionWait } from "./archivewait.ts";
import { bareHost, listConnectors } from "./connector.ts";
import { hostState } from "./net.ts";
import { isArchive } from "./mode.ts";

/** The ways a trouble's question offers: after a refusal by hand alone — never another way of strom's. */
export function troubleWays(x: Trouble): Way[] {
  return x.kind === "refused" ? ["manual"] : ["browser", "manual"];
}

/** Those of a question kept: fewer where the archive takes no milder way than by hand (its question says which). */
export function waysOf(q: PendingQuestion): Way[] {
  return troubleWays(q.trouble!).filter((w) => !q.choices?.length || q.choices.includes(w));
}

/** The question about an archive's trouble that waits for the person now, of a host (or of its archive). */
export function troubleOf(env: Env, host: string): PendingQuestion | undefined {
  try {
    return pendingQuestions(env).find((q) => q.kind === "permission" && !!q.trouble && questionHosts(q).includes(host));
  } catch {
    return undefined;
  }
}

/**
 * Keep the question about an archive's trouble for the person, with the task that met it; the session's task waits for
 * it when the session ends unfinished. False: nothing asked — the person decided already (by hand, the refusal left as
 * it is), every archive is by hand here (archive.way manual), an archive or a dry run.
 */
export function askTrouble(env: Env, tree: Tree | undefined, a: ArchiveLevel, trouble: Trouble, o: { connector?: string; task?: string; session?: Pick<Session, "id" | "task"> } = {}): boolean {
  if (tree && (tree.dryRun || isArchive(tree))) return false;
  // the archive refused at work and the person's consent to its images stopped with it: by hand, nobody asked a way
  if (a.paused && trouble.kind === "refused") return false;
  // one whose images the person let the browser save: a login, a check, the site's files held back are theirs to do there
  const signed = !!a.signed;
  if (archivesMode(env) === "manual" && !signed) return false;
  // by hand already: its terms, the person's word — nothing to decide
  if ((a.permission === "manual" && !signed) || (a.level === "manual" && !signed && trouble.kind !== "refused") || (a.level === "forbidden" && !a.refused)) return false;
  // the person left this refusal as it is, a browser is there: nothing to ask
  if (!troubleStands(env, loadArchives(env), { key: "", kind: "permission", at: "", host: a.host, trouble } as PendingQuestion)) return false;
  const task = o.task ?? o.session?.task;
  askLater(env, a, { ...(o.connector ? { connector: o.connector } : {}), way: "browser", choices: signed ? ["manual"] : troubleWays(trouble), ...(tree ? { tree: tree.config.id } : {}), ...(task ? { task } : {}), trouble });
  if (!troubleOf(env, a.host)) return false;
  if (tree && o.session?.task) noteSessionWait(tree.root, o.session.id, o.session.task, [{ host: a.host, ...(a.title ? { title: a.title } : {}) }]);
  return true;
}

/** No browser where only a browser goes by strom's default way: the research whose agent has none. */
export function browserMissing(a: ArchiveLevel, root: string | undefined): Trouble | undefined {
  return !a.permission && a.auto?.why === "no-browser" ? { kind: "browser", host: a.host, ...(root ? { root } : {}) } : undefined;
}

/** The refusal of a host as strom keeps it now (401/403, a refusal of its client) — not a login of a connector run out, nor "slow down". */
export function refusalOf(netDir: string | undefined, host: string, now = Date.now()): Trouble | undefined {
  if (!netDir) return undefined;
  try {
    const s = hostState(netDir, host);
    if (!s.refusedKind || s.refusedKind === "login" || !s.blockedUntil || s.blockedUntil <= now) return undefined;
    return { kind: "refused", host, until: s.blockedUntil };
  } catch {
    return undefined;
  }
}

/** What the person is asked to do about it, for an agent's eyes. */
export function troubleAsks(x: Trouble): string {
  return {
    browser: "to connect a browser for the agent, or to save the images by hand",
    login: "to log in there in the browser the agent works in, or to save the images by hand",
    check: "to answer the site's check in the browser the agent works in (a person's alone, never yours), or to save the images by hand",
    downloads: "to let the browser save the site's files, or to save the images by hand",
    refused: "to save the images by hand, or to leave the archive as it is",
  }[x.kind];
}

/** What strom says an agent of the question it kept: whose it is, and that its task waits for it. */
export function troubleSaid(x: Trouble, title: string, task?: string): string {
  // no browser for the agent: mostly there in a while — the person is asked only after the tries of more than a day
  if (x.kind === "browser")
    return `${title} lets its images out only through the agent's browser, and it has none now: nothing for the user yet — strom looks for it by itself and asks them only if none is there after the tries of browser.again (more than a day). ${task ?? "The task"} is put aside when the session ends unfinished (strom session close) and comes back by itself; go on with other work — no wait of its own for it`;
  return `one question for ${title} waits for the person in What waits: ${troubleAsks(x)}. ${task ?? "The task"} waits for it when the session ends unfinished (strom session close) and comes back by itself; go on with other work — no wait of its own for it`;
}

/** The same for a book's address: the level of its archive in a research, read only. */
export function levelAt(tree: Tree, url: string | undefined, shared: string | undefined): ArchiveLevel | undefined {
  if (!url || !URL.canParse(url)) return undefined;
  try {
    const host = new URL(url).hostname.toLowerCase();
    const connector = listConnectors(shared, tree.env).find((c) => c.manifest.hosts.map(bareHost).includes(host));
    return archiveLevel(tree.env, { url, tree, ...(connector ? { connector } : {}), readOnly: true, ...(shared ? { net: path.join(shared, "net") } : {}) });
  } catch {
    return undefined;
  }
}
