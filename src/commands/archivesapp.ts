// archives route | common — an archive's way and the common choice as the Strom app writes them (spec 206 K2, its
// bridge: POST archives/route, POST archives/common). The same as the terminal's strom allow archive --way and strom
// config set archive.way: the same records, the same tasks back in their queues, the same permissions of the agents.
//
// The app shows a row of several hosts and connectors (core/archivesview.ts): the decision goes to all of them. What is
// milder than now is the person's alone — the bridge says whether the one who asks may (--stricter: they may not) —
// and nothing opens an archive its own terms keep for a person's hand. No signature is ever written here.
//
// archives ask <key> keeps a request the person answers in the research's own window (core/archivesign.ts): it opens
// and asks nothing. archives revoke <key> takes back what was signed there, at once and unasked: only stricter.
//
// All of it in this process, the new row and its print too: the bridge's own thread reads no research for it.

import path from "node:path";
import { register } from "../cli/registry.ts";
import type { Context } from "../cli/context.ts";
import { revokeSigned, SIGN_ANSWER_MS, startAsk } from "../core/archivesign.ts";
import { ARCHIVE_WAYS, type ArchiveWaySetting } from "../core/config.ts";
import { archivesView, milder, type ArchivesView, type ViewRoute, type ViewRow, type ViewWay } from "../core/archivesview.ts";
import { troubleOf } from "../core/archivetrouble.ts";
import { StromError, UsageError } from "../core/errors.ts";
import { archiveEntries, signBasis } from "../core/signed.ts";
import { archivesFile, archivesMode, grantWay, KeptChanged, keptOf, knownTerms, loadArchives, netsOf, unsetWay, type Way } from "../core/terms.ts";
import { settingsTrust } from "../core/trust.ts";
import { isAgent } from "../core/which.ts";
import type { Tree } from "../core/tree.ts";
import { followSignedAll, type Moved } from "../core/signedwait.ts";
import { followArchiveWay, routeFollows, syncTrees, treesHere, wakeAfterDecision } from "./archives.ts";

const ROUTES = ["direct", "slow", "browser", "manual", "default"] as const;
type AskedRoute = (typeof ROUTES)[number];
const REASONS = ["device", "browser"];
/** Who chose a connector's way with it (strom connector show). */
const IN_APP = "in the Strom app";

function appOnly(ctx: Context): void {
  // the person's own, in the Strom app: its bridge runs this as theirs (never with an agent's marks)
  if (ctx.env.STROM_FOR_APP !== "1" || isAgent(ctx.env)) throw new UsageError("this is the Strom app's own; the person decides in the terminal: strom allow archive", { code: "archives.app" });
}

const viewOf = (ctx: Context, tree: Tree, person: boolean): ArchivesView => {
  const dir = ctx.settings.shared()?.value;
  return archivesView({ env: ctx.env, tree, person, ...(dir ? { shared: dir } : {}) });
};

/** The person's settings of archives, readable and theirs: else nothing is written over them. */
function settingsHeld(ctx: Context): void {
  if (loadArchives(ctx.env).broken || !settingsTrust(ctx.env).verified) throw unwritten(ctx);
}

const unwritten = (ctx: Context) => new StromError("the settings of archives cannot be read or written — nothing changed", { hint: "for the user: strom doctor says which file and what to do", code: "archives.settings", params: { file: archivesFile(ctx.env) } });

/** A file of the person's settings that cannot be written is the settings' trouble, not a failure of strom's. */
function writing<T>(ctx: Context, write: () => T): T {
  try {
    return write();
  } catch (e) {
    if (["EACCES", "EPERM", "EROFS"].includes((e as NodeJS.ErrnoException)?.code ?? "")) throw unwritten(ctx);
    throw e;
  }
}

const raised = (reason: string, command: string) => new UsageError(`a milder way only by the person, in the terminal or the Strom app on this computer: ${command}`, { code: "archives.raise", params: { reason, command } });

/** The tasks back in their queues, in every research: how many. */
const counted = (woken: { root: string; woken: string[] }[]) => new Set(woken.flatMap((r) => r.woken.map((id) => `${r.root}\n${id}`))).size;

/** The way as it would hold after the decision. */
const after = (row: ViewRow, route: AskedRoute): ViewRoute => (route === "default" || route === "direct" ? row.item.defaultRoute : route);

const optReason = (opts: Record<string, unknown>): string | undefined => {
  if (opts.stricter === undefined) return undefined;
  const reason = String(opts.stricter);
  if (!REASONS.includes(reason)) throw new UsageError(`--stricter ${REASONS.join("|")}`);
  return reason;
};

const STRICTER = { name: "stricter", type: "string", value: "<device|browser>", description: "the one who asks may only make it stricter, and why" } as const;

register({
  path: ["archives", "route"],
  summary: "The person's way for an archive, as the Strom app sends it (its bridge)",
  group: "setup",
  tree: true,
  hidden: true,
  description:
    "The way of an archive the Strom app shows, for all its hosts and its connectors: slow, browser or manual as strom\n" +
    "allow archive --way; direct and default take the decision back. Only the Strom app, through its bridge.",
  args: [
    { name: "key", description: "the archive's key, as the bridge gives it", required: true },
    { name: "route", description: ROUTES.join(" | "), required: true },
  ],
  options: [STRICTER],
  examples: ["strom archives route example-archive slow"],
  run(ctx, { args, opts }) {
    appOnly(ctx);
    const route = args[1] as AskedRoute;
    if (!ROUTES.includes(route)) throw new UsageError(`the route: ${ROUTES.join(", ")}`, { code: "archives.body" });
    const reason = optReason(opts);
    const tree = ctx.tree();
    return settled(() => decide(ctx, tree, args[0]!, route, reason));
  },
});

/** Decided again by what is kept now, when another command wrote of the archive meanwhile (three of them: said busy). */
function settled<T>(decide: () => T): T {
  for (let again = 0; ; again++) {
    try {
      return decide();
    } catch (e) {
      if (!(e instanceof KeptChanged)) throw e;
      if (again >= 3) throw new StromError("the settings of archives keep changing — ask again in a moment", { code: "archives.failed" });
    }
  }
}

const KEY = { name: "key", description: "the archive's key, as the bridge gives it", required: true } as const;
const rowOf = (view: ArchivesView, key: string): ViewRow => {
  const row = view.rows.find((r) => r.item.key === key);
  if (!row) throw new UsageError(`no archive ${key} here`, { code: "archives.unknown" });
  return row;
};

register({
  path: ["archives", "ask"],
  summary: "A request of the Strom app about an archive, kept for the person (its bridge)",
  group: "setup",
  tree: true,
  hidden: true,
  description: "Keeps one request of the Strom app for this computer; it decides nothing. Only the Strom app, through its bridge.",
  args: [KEY],
  examples: ["strom archives ask example-archive"],
  run(ctx, { args }) {
    appOnly(ctx);
    const tree = ctx.tree();
    const key = args[0]!;
    return settled(() => {
      settingsHeld(ctx);
      const store = loadArchives(ctx.env);
      const row = rowOf(viewOf(ctx, tree, true), key);
      const dir = ctx.settings.shared()?.value;
      const known = knownTerms(ctx.env);
      const host = row.hosts.find((h) => archiveEntries(known, h).length);
      const b = row.item.signable && host ? signBasis(known, host, netsOf(ctx.env, dir ? path.join(dir, "net") : undefined)) : undefined;
      if (!host || !b) throw new UsageError(`${row.item.name}: nothing to ask the person about it`, { code: "archives.sign.none", details: { item: row.item } });
      if (ctx.dryRun) return { text: `${key}: would ask`, data: {} };
      const a = startAsk(ctx.env, { key, host, tree: tree.config.id, terms: b.basis.terms, hosts: b.hosts, seen: keptOf(store, b.hosts) });
      if (!a) throw unwritten(ctx);
      return { text: `${key}: asked`, data: { req: a.req, host, until: new Date(Date.parse(a.asked) + SIGN_ANSWER_MS).toISOString() } };
    });
  },
});

register({
  path: ["archives", "revoke"],
  summary: "An archive back by hand only, as the Strom app sends it (its bridge)",
  group: "setup",
  tree: true,
  hidden: true,
  description: "Stricter alone, at once. Only the Strom app, through its bridge; the person's in the terminal: strom allow archive <host> --revoke.",
  args: [KEY],
  examples: ["strom archives revoke example-archive"],
  run(ctx, { args }) {
    appOnly(ctx);
    settingsHeld(ctx);
    const tree = ctx.tree();
    const key = args[0]!;
    const row = rowOf(viewOf(ctx, tree, true), key);
    const back = ctx.dryRun ? undefined : takeBack(ctx, row.hosts, key);
    const view = viewOf(ctx, tree, true);
    return { text: `${key}: by hand`, data: { item: rowOf(view, key).item, rev: view.rev, returned: (back?.returned ?? []).reduce((n, r) => n + r.ids.length, 0) } };
  },
});

/**
 * What was signed for the archive of these hosts taken back, with what became of it and a request that waits — its
 * tasks and the agents' permissions follow. Whether there was anything.
 */
export function takeBack(ctx: Context, hosts: string[], key?: string): { hosts: string[]; woken: ReturnType<typeof wakeAfterDecision>; returned: Moved[] } | undefined {
  const known = knownTerms(ctx.env);
  const all = [...new Set([...hosts, ...hosts.flatMap((h) => archiveEntries(known, h).map((k) => k.host))])];
  const kept = loadArchives(ctx.env).archives;
  const had = all.filter((h) => kept[h]?.signed || kept[h]?.paused || kept[h]?.lapsed);
  if (!writing(ctx, () => revokeSigned(ctx.env, all, key))) throw unwritten(ctx);
  if (!had.length) return undefined;
  // what the agent took over there first: waiting as it did before, the same task
  const returned = followSignedAll(ctx.env, treesHere(ctx), ctx.settings.shared()?.value, "back");
  const back = new Set(returned.flatMap((r) => r.ids.map((id) => `${r.root} ${id}`)));
  const woken = wakeAfterDecision(ctx, all, "manual").map((r) => ({ ...r, kept: r.kept.filter((id) => !back.has(`${r.root} ${id}`)) }));
  syncTrees(ctx);
  return { hosts: all, woken, returned };
}

function decide(ctx: Context, tree: Tree, key: string, route: AskedRoute, reason: string | undefined) {
  settingsHeld(ctx);
  const person = reason === undefined;
  const store = loadArchives(ctx.env);
  const view = viewOf(ctx, tree, person);
  const row = rowOf(view, key);
  const { item, hosts, connectors } = row;

  const seen = keptOf(store, hosts);
  const goes = after(row, route);
  const taken = route === "default" || route === "direct";
  const eases = milder(item.route, goes);
  const answer = (v: ArchivesView, requeued: number, wrote = false) => {
    const now = v.rows.find((r) => r.item.key === key)?.item ?? item;
    return { text: `${key}: ${now.route}`, data: { item: now, requeued, rev: v.rev, ...(wrote && eases ? { eased: { name: item.name, host: hosts[0], way: now.route } } : {}) } };
  };
  // (never said here: that another way there is, by a signature)
  if (route !== "default" && !item.allowed.includes(route as ViewWay)) throw new UsageError(`${item.name}: ${route} is not a way its images may go now (${item.allowed.join(", ") || "none"})`, { code: "archives.not-allowed", details: { item } });
  // as it is already: nothing written
  if (hosts.every((h) => (taken ? !store.archives[h]?.way : store.archives[h]?.way === route))) return answer(view, 0);
  if (!person && eases) throw raised(reason, `strom allow archive ${hosts[0]} --way ${item.archiveAllows.includes("slow") ? "slow" : "browser"}`);
  if (ctx.dryRun) return answer(view, 0);
  // "through the browser" while the agent has none connected: the question stays, its tasks wait until it is
  const waits = goes === "browser" && item.browser === "not-connected";
  const keep = waits ? hosts.map((h) => troubleOf(ctx.env, h)).find((q) => q?.trouble?.kind === "browser") : undefined;
  const connector = connectors.length === 1 ? connectors[0] : undefined;
  const wrote = writing(ctx, () => (taken ? unsetWay(ctx.env, hosts, { seen, ...(keep ? { keep } : {}) }) : grantWay(ctx.env, hosts, route as Way, { by: "app", seen, ...(connector ? { connector } : {}), ...(keep ? { keep } : {}) })));
  if (!wrote) throw unwritten(ctx);
  // the connectors go the way chosen; the choice taken back: theirs again where it was the app's
  if (taken) {
    const routes = ctx.settings.config.connectorRoutes;
    const mine = connectors.filter((c) => routes?.[c.name]?.by === IN_APP);
    if (mine.length) {
      for (const c of mine) delete routes![c.name];
      writing(ctx, () => ctx.settings.save());
    }
  } else for (const c of connectors) writing(ctx, () => routeFollows(ctx, c, route as Way, IN_APP));
  const woken = waits ? [] : wakeAfterDecision(ctx, hosts, goes === "direct" || goes === "slow" ? "slow" : goes === "browser" ? "browser" : "manual");
  if (goes === "browser" || item.route === "browser") syncTrees(ctx);
  return answer(viewOf(ctx, tree, person), counted(woken), true);
}

register({
  path: ["archives", "common"],
  summary: "How strom goes to archives nothing was decided for, as the Strom app sends it (its bridge)",
  group: "setup",
  tree: true,
  hidden: true,
  description: "The setting archive.way, as strom config set archive.way. Only the Strom app, through its bridge.",
  args: [{ name: "value", description: ARCHIVE_WAYS.join(" | "), required: true }],
  options: [STRICTER],
  examples: ["strom archives common ask"],
  run(ctx, { args, opts }) {
    appOnly(ctx);
    const value = args[0] as ArchiveWaySetting;
    if (!ARCHIVE_WAYS.includes(value)) throw new UsageError(`the common choice: ${ARCHIVE_WAYS.join(", ")}`, { code: "archives.body" });
    const reason = optReason(opts);
    settingsHeld(ctx);
    const tree = ctx.tree();
    const now = archivesMode(ctx.env);
    const eases = ARCHIVE_WAYS.indexOf(value) < ARCHIVE_WAYS.indexOf(now);
    if (reason !== undefined && eases) throw raised(reason, `strom config set archive.way ${value}`);
    let requeued = 0;
    if (value !== now && !ctx.dryRun) {
      const s = ctx.settings;
      s.config.archiveWay = value;
      writing(ctx, () => s.save());
      requeued = counted(followArchiveWay(ctx));
    }
    const view = viewOf(ctx, tree, reason === undefined);
    return { text: `archive.way ${view.common}`, data: { common: view.common, affected: view.commonAffected, requeued, rev: view.rev, ...(eases && !ctx.dryRun ? { eased: true } : {}) } };
  },
});
