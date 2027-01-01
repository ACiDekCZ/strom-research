// The questions about archives' terms that wait for the person (core/terms.ts keeps them in the user's settings, one
// per archive, shared by every tree of this computer) as the menu's What waits, the orientation and the Strom app's
// bridge show them: the images of an archive whose terms restrict automation (how to get them), the connectors taken
// over from an older strom (their levels confirmed once), a connector that says now an archive allows more (accepted
// or kept). Never in an archive: no agent works there, no question comes of it, none is shown.

import type { Tree } from "./tree.ts";
import type { Task } from "./model.ts";
import type { Env } from "./paths.ts";
import { actsAsArchive } from "./state.ts";
import { downloadsStand, quietUntil, waitsOnHost, type Woken } from "./archivewait.ts";
import { waitsForDecision } from "./queue.ts";
export { savedInInbox } from "./archivewait.ts";
import { claimOf, pendingQuestions, questionHosts, termsFor, type Claim, type PendingQuestion, type Trouble, type Way } from "./terms.ts";
import { bareHost, listConnectors, routesOf, type Connector } from "./connector.ts";
import { ui, type UIKey } from "../cli/ui.ts";
import { CLAUDE_IN_CHROME_URL } from "./browser.ts";
import { waysOf } from "./archivetrouble.ts";
import { humanDate, humanDay, humanWhen } from "../cli/human.ts";
import { floorItem, floorNotes, floorSince } from "./floor.ts";

const ORDER: Record<PendingQuestion["kind"], number> = { permission: 0, takeover: 1, milder: 2 };

/**
 * The questions shown with a research: the permissions first (they hold work up), then the takeover, then the rest. One
 * about a missing browser only once the tries for it are gone (core/archivewait.ts quietUntil).
 */
export function archiveQuestions(tree: Tree): PendingQuestion[] {
  if (actsAsArchive(tree)) return [];
  return pendingQuestions(tree.env).filter((q) => downloadsStand(tree, q) && quietUntil(tree.env, q) === undefined).sort((a, b) => ORDER[a.kind] - ORDER[b.kind] || a.at.localeCompare(b.at));
}

/** Only the archives whose images wait for the person's decision (the one line of the orientation). */
export function permissionsWaiting(tree: Tree): PendingQuestion[] {
  return archiveQuestions(tree).filter((q) => q.kind === "permission" && !!q.host);
}

/**
 * The lines above the menu (and in What waits for the agent's status): one per archive whose images wait for the
 * person's decision — since when, and how many tasks stand on it, once it waits long or holds up much; the others in
 * one line, as before. Empty: none.
 */
export function permissionWaitingLines(tree: Tree, lang: string, at: number = Date.now()): string[] {
  const asked = permissionsWaiting(tree);
  if (!asked.length) return [];
  const rows = asked.map((q) => {
    const n = tasksStanding(tree, q).length + tasksElsewhere(tree, q);
    return { q, n, long: waitsLong(q, n, at) };
  });
  const title = (q: PendingQuestion) => q.title ?? q.host!;
  const long = rows.filter((r) => r.long).slice(0, 3);
  const rest = rows.filter((r) => !long.includes(r));
  return [
    ...long.map((r) => `${ui(lang, "ui.archive.waiting.long", { date: humanDay(r.q.at, lang), title: title(r.q) })}${r.n ? ui(lang, "ui.archive.waiting.tasks", { n: r.n }) : ""}`),
    ...(rest.length === 1 ? [ui(lang, "ui.archive.waiting.one", { title: title(rest[0]!.q) })] : rest.length ? [ui(lang, "ui.archive.waiting.more", { n: rest.length })] : []),
  ];
}

/** The tasks of the research that wait for an archive's images: saved by hand from its site, or the person's decision. */
export function tasksWaitingOn(tree: Tree, host: string): Task[] {
  return tree.list<Task>("task").filter((t) => !!waitsOnHost(tree, t, host));
}

/**
 * Every task of the research that stands on an archive's question: those that wait for it (or for its images by hand),
 * those the queue holds back for it, and those a fetch needed it for (still to be done) — their IDs.
 */
export function tasksStanding(tree: Tree, q: PendingQuestion): string[] {
  const ids = new Set(questionHosts(q).flatMap((h) => tasksWaitingOn(tree, h).map((t) => t.id)));
  const held = waitsForDecision(tree, [q]);
  for (const t of tree.list<Task>("task")) if (t.state === "open" && held(t)) ids.add(t.id);
  for (const x of q.tasks ?? (q.tree && q.task ? [{ tree: q.tree, task: q.task }] : [])) {
    if (x.tree !== tree.config.id) continue;
    const t = tree.get<Task>(x.task);
    if (t?.type === "task" && !["done", "dropped"].includes(t.state)) ids.add(t.id);
  }
  return [...ids].sort();
}

/** How many tasks of other researches here a question holds up (as the fetches said; not opened to look). */
export function tasksElsewhere(tree: Tree, q: PendingQuestion): number {
  return (q.tasks ?? []).filter((x) => x.tree !== tree.config.id).length;
}

/** A question waits long (3 days and more) or holds up much (3 tasks and more): said more strongly above the menu. */
export const LONG_WAIT_DAYS = 3;
export const MANY_TASKS = 3;

export function waitsLong(q: PendingQuestion, tasks: number, at: number = Date.now()): boolean {
  const since = Date.parse(q.at);
  return tasks >= MANY_TASKS || (Number.isFinite(since) && at - since >= LONG_WAIT_DAYS * 86_400_000);
}

/**
 * What a decision did to the tasks that waited for the archive, in the person's words: back in the queue, their images
 * in their folder already (the research registers them), waiting for the images saved by hand — per research, the one
 * worked on without its name.
 */
export function wokenLines(lang: string, results: Woken[], root: string | undefined): string[] {
  const out: string[] = [];
  for (const r of results) {
    const name = r.root === root ? "" : `${r.name}: `;
    for (const x of r.inbox) out.push(`  ${name}${ui(lang, "ui.archive.inbox", { id: x.id, n: x.n })}`);
    if (r.woken.length) out.push(`  ${name}${ui(lang, "ui.archive.woken", { ids: r.woken.join(", ") })}`);
    if (r.kept.length) out.push(`  ${name}${ui(lang, "ui.archive.manual.tasks", { ids: r.kept.join(", ") })}`);
  }
  return out;
}

/** The tasks that wait for a person by hand again, their archive's signature taken back (core/signedwait.ts) — per research. */
export function returnedLines(lang: string, moved: { root: string; name: string; ids: string[] }[], root: string | undefined): string[] {
  return moved.map((r) => `  ${r.root === root ? "" : `${r.name}: `}${ui(lang, "ui.archives.returned", { ids: r.ids.join(", ") })}`);
}

/** The connector a question or an archive's host is about: the one named, else any that reaches the host. */
export function connectorFor(connectors: Connector[], host: string, name?: string): Connector | undefined {
  const reaches = (c: Connector) => c.manifest.hosts.map(bareHost).includes(host);
  return connectors.find((c) => c.name === name && reaches(c)) ?? connectors.find(reaches);
}

/**
 * The ways the person may choose for an archive's images: slowly through strom (a connector that goes directly, no
 * bot check, an archive that lets tools in other than through a browser), through the browser (a connector with that
 * route, only while Claude Code does the research and is here — no other agent has browser tools), by hand. The way
 * the connector asked for first. `browserOnly`: the archive lets automated tools in only through a person's browser
 * (its robots.txt, strom's known terms) — never slowly.
 */
export function waysOffered(c: Connector | undefined, claude: boolean, asked?: "slow" | "browser", browserOnly = false): Way[] {
  const routes = c ? routesOf(c) : ["direct"];
  const ways: Way[] = [];
  if (!browserOnly && !c?.manifest.browser?.pages && routes.includes("direct")) ways.push("slow");
  if (routes.includes("browser") && claude) ways.push("browser");
  if (asked === "browser") ways.sort((a, b) => Number(b === "browser") - Number(a === "browser"));
  return [...ways, "manual"];
}

/** The item of an archive's trouble (no browser, a login, a check, files held back, a refusal) in the person's words; none: a question of its terms. */
export function troubleWhat(lang: string, q: PendingQuestion): string | undefined {
  return q.trouble && ui(lang, `ui.archive.trouble.what.${q.trouble.kind}` as UIKey, { title: q.title ?? q.host!, host: q.trouble.host });
}

/** What happened there, and what the person does about it (where to log in, where to let the browser save the files). */
export function troubleText(lang: string, x: Trouble, claude: boolean): string {
  if (x.kind === "browser") return claude ? ui(lang, "ui.archive.trouble.on.browser", { url: CLAUDE_IN_CHROME_URL }) : ui(lang, "ui.archive.trouble.on.browser.agent");
  const on = ui(lang, `ui.archive.trouble.on.${x.kind}` as UIKey, { host: x.host });
  // held back in every try there was (core/saveagain.ts): how many, and since when
  return x.tries && x.since ? `${on} ${ui(lang, "ui.archive.trouble.tried", { n: x.tries, since: humanWhen(x.since, lang) })}` : on;
}

/** What the person reads of the archive's terms: strom's quote with its address, else the connector's reading (said so). */
export function termsText(lang: string, env: Env, q: { host?: string; quote?: string; terms?: string; quoteBy?: "strom" | "connector" | "robots" | "reply"; replied?: string }): string {
  const known = q.host && !q.quoteBy ? termsFor(env, q.host) : undefined;
  // the archive's written reply strom's list quotes: said as its reply (with its day), never as its terms nor with an address
  if (q.quote && (q.quoteBy === "reply" || (known?.quoteFrom === "reply" && known.quote === q.quote))) return replyText(lang, q.quote, q.replied ?? known?.replied);
  // the site's robots.txt (strom's list quotes it, or strom read it): said as robots.txt, never as its terms of use
  const robots = q.quoteBy === "robots" || known?.quoteFrom === "robots";
  if (robots) {
    const text = ui(lang, q.quote ? "ui.archive.terms.robots" : "ui.archive.terms.robots.none", { quote: q.quote ?? "", terms: q.terms ?? "" });
    return q.terms ? text : text.replace(/\s*\(\)/u, "");
  }
  if (!q.quote) return ui(lang, "ui.archive.terms.none");
  const by = q.quoteBy ?? (q.host && termsFor(env, q.host)?.quote === q.quote ? "strom" : "connector");
  const text = ui(lang, by === "strom" ? "ui.archive.terms.known" : "ui.archive.terms.connector", { quote: q.quote, terms: q.terms ?? "" });
  return q.terms ? text : text.replace(/\s*\(\)/u, "");
}

/** The archive's written reply as the person reads it: "The archive's written reply (12. 11. 2026): “…”". */
export function replyText(lang: string, quote: string, replied?: string): string {
  const m = replied ? /^(\d{4})-(\d\d)-(\d\d)$/u.exec(replied) : null;
  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  // with its year always (a day of a source, not of the research)
  const date = m && months[Number(m[2]) - 1] ? humanDate(`${Number(m[3])} ${months[Number(m[2]) - 1]} ${m[1]}`, lang) : "";
  const text = ui(lang, "ui.archive.terms.reply", { quote, date });
  return date ? text : text.replace(/\s*\(\)/u, "");
}

/** What gives a level from the archive's terms (strom's known terms, a connector's reading of them). */
const FROM_TERMS = ["terms", "connector", "kept"];

/**
 * A level in the person's words. `from` (core/terms.ts LevelSource): what gives it — a refusal of strom's client said
 * as the server's answer, never as the terms; by hand or no access a person, the tree or strom set without the terms
 * saying so: without "(its terms)".
 */
export function levelWords(lang: string, l: Claim, robots = false, from?: readonly string[]): string {
  // a level the site's robots.txt gives (automated tools only through a person's browser): said so, not as its terms
  if (from?.includes("check") && (l === "restricted" || l === "unknown")) return ui(lang, "ui.archive.level.check");
  if (robots && (l === "restricted" || l === "unknown")) return ui(lang, "ui.archive.level.robots");
  if (l === "forbidden" && from?.includes("refused")) return ui(lang, "ui.archive.level.refused");
  if ((l === "manual" || l === "forbidden") && from && !from.some((f) => FROM_TERMS.includes(f))) return ui(lang, `ui.archive.level.${l}.set`);
  return ui(lang, `ui.archive.level.${l}`);
}

/**
 * The questions as items of the bridge's `waiting` (the Strom app shows them; the person decides in the terminal a
 * link opens — the answer is never the app's): an archive's images, the connectors taken over.
 */
export function archiveWaitingItems(tree: Tree, shared: string | undefined, claude: () => boolean): Record<string, unknown>[] {
  const qs = archiveQuestions(tree).filter((q) => q.kind !== "milder");
  const floors = floorItems(tree, shared, qs);
  if (!qs.length) return floors;
  const lang = tree.lang;
  const connectors = listConnectors(shared, tree.env);
  let isClaude: boolean | undefined;
  return qs.flatMap((q): Record<string, unknown>[] => {
    if (q.kind === "permission" && q.host) {
      const title = q.title ?? q.host;
      const c = connectorFor(connectors, q.host, q.connector);
      isClaude ??= claude();
      return [
        {
          kind: "permission",
          id: q.key,
          what: troubleWhat(lang, q) ?? ui(lang, "ui.archive.item", { title, host: questionHosts(q).join(", ") }),
          on: q.trouble ? troubleText(lang, q.trouble, isClaude) : termsText(lang, tree.env, q),
          at: q.at,
          since: q.at,
          tries: q.tries ?? 1,
          host: q.host,
          ...(q.archiveHosts ? { hosts: q.archiveHosts } : {}),
          title,
          ...(q.terms ? { terms: q.terms } : {}),
          ...(q.quote ? { quote: q.quote } : {}),
          tasks: tasksStanding(tree, q),
          choices: q.trouble ? waysOf(q) : waysOffered(c, isClaude, q.way, !!q.browserOnly),
        },
      ];
    }
    if (q.kind === "takeover" && q.connectors?.length) {
      const items = q.connectors.map((name) => {
        const c = connectors.find((x) => x.name === name);
        return { name, title: c?.manifest.title ?? name, level: c ? claimOf(c) : ("unknown" as Claim), hosts: c ? [...new Set(c.manifest.hosts.map(bareHost))] : [] };
      });
      return [
        {
          kind: "takeover",
          id: q.key,
          what: ui(lang, "ui.archive.takeover.item", { n: items.length, names: items.map((i) => i.title).join(", ") }),
          on: "",
          at: q.at,
          connectors: items,
        },
      ];
    }
    return [];
  }).concat(floors);
}

/**
 * The floors strom keeps stricter than strom's list of the archive's terms, computed each time (core/floor.ts — nothing
 * written, an older strom shows nothing of them): a question for the person as an archive's item the Strom app shows
 * (kind permission with its host: "Answer" opens archive&host= in the person's terminal, where it is decided), one per
 * host none of whose questions waits already. Never in an archive.
 */
export function floorItems(tree: Tree, shared: string | undefined, qs: PendingQuestion[] = archiveQuestions(tree)): Record<string, unknown>[] {
  if (actsAsArchive(tree)) return [];
  const lang = tree.lang;
  const asked = new Set(qs.filter((q) => q.kind === "permission").flatMap((q) => questionHosts(q)));
  let notes: ReturnType<typeof floorNotes>;
  try {
    notes = floorNotes(tree.env, { tree, ...(shared ? { shared } : {}) }).filter((n) => n.ask && !asked.has(n.host));
  } catch {
    return [];
  }
  return notes.map((n) => ({
    kind: "permission",
    id: `floor:${n.host}`,
    what: floorItem(lang, n),
    on: floorSince(lang, n),
    at: n.at ?? "",
    ...(n.at ? { since: n.at } : {}),
    host: n.host,
    title: n.title,
    tasks: tasksWaitingOn(tree, n.host).map((t) => t.id),
    floor: { level: n.floor, list: n.list, ...(n.unknown ? { unknown: true } : {}), ...(n.connector ? { connector: n.connector } : {}), ...(n.books?.catalog ? { catalog: true, books: n.books.books } : {}) },
  }));
}
