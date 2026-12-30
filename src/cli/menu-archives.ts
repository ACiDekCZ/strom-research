// What a person decides about archives' terms, in the menu (What waits, Settings → Archives) and from a link of the
// Strom app: how an archive whose terms restrict automation gives its images — slowly, through the browser, by hand —
// the levels of the connectors taken over from an older strom, a connector that says now an archive allows more. The
// menu is the person's own terminal: each choice runs the ordinary command (strom allow archive …), 0 goes back with
// nothing changed, and the current state is the suggested answer. Tasks that waited for the archive's images go back
// to the queue once they may come — unless the images are in their folder already (saved by hand meanwhile).

import { addressTasks } from "../core/catalogs.ts";
import type { Context } from "./context.ts";
import { ui, type UIKey } from "./ui.ts";
import { secondsIn } from "./format.ts";
import { claudeHere, LABEL_MAX, pause, subMenu, translator, type Item, type Run } from "./menu-parts.ts";
import { saidLines, shortLabel } from "./screen.ts";
import { humanClock, humanDay, humanWhen } from "./human.ts";
import { Tree } from "../core/tree.ts";
import { isArchive } from "../core/mode.ts";
import { bareHost, listConnectors, routeOf, routesOf, unwritten, type Connector } from "../core/connector.ts";
import { archiveLevel, archivesMode, claimOf, closedToWay, knownTerms, loadArchives, pendingQuestions, questionHosts, rank, type ArchiveLevel, type AutoWay, type Claim, type PendingQuestion, type Way } from "../core/terms.ts";
import { connectorFor, levelWords, returnedLines, tasksStanding, tasksWaitingOn, termsText, troubleText, troubleWhat, waysOffered, wokenLines } from "../core/archiveasks.ts";
import { wakeForArchive } from "../core/archivewait.ts";
import { archivesOverview, bareArchive, capWords, levelsOf, paceFor } from "../commands/archives.ts";
import type { Pace } from "../core/net.ts";
import { ARCHIVE_WAYS } from "../core/config.ts";
import { archiveEntries, coversWork } from "../core/signed.ts";
import { floorBook, floorLine, floorQuestion, listWords } from "../core/floor.ts";

type T = ReturnType<typeof translator>;

/** A pace in the person's words: "one image at most every 10 s, at most 120 requests … an hour" — or no hourly cap. */
export function paceWords(lang: string, p: Pace | { minIntervalMs: number; perHour: number | null }): string {
  return ui(lang, "ui.archive.pace", { seconds: secondsIn(lang, p.minIntervalMs), cap: capWords(lang, p.perHour, true) });
}

function connectorsHere(ctx: Context): Connector[] {
  return listConnectors(ctx.settings.shared()?.value, ctx.env);
}

/** Every research on this computer, the one worked on first: a decision about an archive is the person's for all. */
export function rootsHere(ctx: Context, root: string | undefined): string[] {
  return [...new Set([...(root ? [root] : []), ...ctx.knownTrees().map((k) => k.root)])];
}

/** The level of an archive's host as it holds now, for the connector that reaches it. */
function levelHere(ctx: Context, c: Connector, host: string): ArchiveLevel | undefined {
  return levelsOf(ctx, c, true).find((a) => a.host === host);
}

/** Can a downloader give images at all — directly (fetch, part) or through the browser (locate)? Else they go only by hand. */
function givesImages(c: Connector): boolean {
  const can = c.manifest.can;
  const routes = routesOf(c);
  return (routes.includes("direct") && (can.includes("fetch") || can.includes("part"))) || (routes.includes("browser") && (can.includes("locate") || can.includes("fetch")));
}

/**
 * One archive: what its terms say and the ways to get its images — a question that waited (What waits, a link), or
 * the person's look at it in the settings (the current way suggested, its permission to be forgotten). True: decided.
 * `all`: the archive's hosts (its downloader's, the same state on each) — said once, decided for all of them. An archive
 * of strom's list only a person's browser goes to that no downloader here reaches (the Strom app's Permission… at what
 * waits for its images): "through the browser" or by hand, as strom allow archive takes it.
 */
export async function decideArchive(ctx: Context, run: Run, lang: string, root: string | undefined, host: string, q?: PendingQuestion, all?: string[]): Promise<boolean> {
  const t = translator(lang);
  const out = (line = "") => ctx.io.stdout(line + "\n");
  if (q?.trouble) return decideTrouble(ctx, run, lang, root, q);
  const signed = signedHere(ctx).find((x) => x.hosts.includes(host));
  if (signed) return takeSigned(ctx, lang, root, signed);
  const c = connectorFor(connectorsHere(ctx), host, q?.connector);
  const bare = c ? undefined : bareArchive(ctx, host);
  if (!c && !bare) {
    out(t("ui.archive.gone"));
    return false;
  }
  const a = c ? levelHere(ctx, c, host) : bare;
  const title = a?.title ?? q?.title ?? c?.manifest.title ?? host;
  const tree = root ? Tree.open(root, ctx.env) : undefined;
  const hosts = all && all.length > 1 ? all : [host];
  // the command's target: the downloader for all its hosts at once, else the host — with every host of its question
  // (strom allow archive decides a question of one archive for all its hosts)
  const target = c && hosts.length > 1 && hosts.some((h) => !q?.archiveHosts?.includes(h)) ? c.name : host;
  out("");
  out(` ${t("ui.archive.item", { title, host: hosts.join(", ") })}`);
  out(`    ${termsText(lang, ctx.env, { host, ...(a?.quote ? { quote: a.quote } : q?.quote ? { quote: q.quote } : {}), ...(a?.terms ?? q?.terms ? { terms: (a?.terms ?? q?.terms)! } : {}), ...(a?.quoteBy ? { quoteBy: a.quoteBy, ...(a.replied ? { replied: a.replied } : {}) } : q?.quoteBy ? { quoteBy: q.quoteBy, ...(q.replied ? { replied: q.replied } : {}) } : {}) })}`);
  const tasks = tree && !isArchive(tree) ? (q?.kind === "permission" ? tasksStanding(tree, q) : [...new Set(hosts.flatMap((h) => tasksWaitingOn(tree, h).map((x) => x.id)))]) : [];
  if (tasks.length) out(`    ${t("ui.archive.item.tasks", { ids: tasks.join(", ") })}`);
  // a question that waits: since when (the first time asked) and how many times a command needed it
  if (q?.kind === "permission") out(`    ${t("ui.archive.item.since", { date: humanDay(q.at, lang), tries: q.tries ?? 1 })}`);
  // a server that refused strom's client: its answer, not the archive's terms — only the person lifts it (--unblock)
  if (a?.level === "forbidden" && a.refused && !a.refused.unreadable) {
    const h = a.refused.host;
    out(`    ${a.refused.at ? t("ui.archive.refused", { title, host: h, date: humanDay(a.refused.at, lang) }) : t("ui.archive.refused.undated", { title, host: h })}`);
    await pause(ctx, lang);
    return false;
  }
  // a level no permission opens (by hand only, nothing at all): said, and who lifts it — only where lifting it would
  // open a way (its downloader gives images, the archive refuses strom nothing); else the images go by hand
  if (a && (a.level === "manual" || a.level === "forbidden")) {
    out(`    ${t(c && givesImages(c) && !a.refused ? "ui.archive.closed" : "ui.archive.closed.hand", { title, level: levelWords(lang, a.level, false, a.from), host: target })}`);
    await pause(ctx, lang);
    return false;
  }
  const slow = paceFor(ctx, host, c);
  // an archive that allows strom its images (strom's known terms, the connector confirmed): only stricter — by hand
  const allowed = a?.level === "allowed";
  if (allowed) {
    out(`    ${t("ui.archive.allowed.line", { level: levelWords(lang, "allowed") })}`);
    out(`    ${t("ui.archive.pace.service", { pace: paceWords(lang, archivesOverview(ctx).find((r) => r.host === host && r.connector === c?.name)?.pace ?? slow), host })}`);
  } else out(`    ${t("ui.archive.pace.line", { pace: paceWords(lang, slow), host })}`);
  // no downloader: its images through the agent's browser (Claude Code here) or by hand — never slowly through strom
  // one that keeps its images for a person's hand itself: no milder way than the person's own from before
  const offered: Way[] = allowed ? ["manual"] : c ? waysOffered(c, claudeHere(ctx, tree?.config), q?.way, a?.browserOnly ? a.browserOnly.by !== "check" : !!q?.browserOnly) : [...(claudeHere(ctx, tree?.config) ? (["browser"] as const) : []), "manual"];
  const ways = a ? offered.filter((w) => !closedToWay(a, w)) : offered;
  const now = a?.permission;
  // nobody decided: strom's default way holds now — said as that, never as a decision to be forgotten
  if (a?.auto && !allowed) out(`    ${t("ui.archive.default.line", { state: defaultWords(t, a.auto) })}`);
  const choices: { label: string; way?: Way }[] = ways.map((w) => ({
    way: w,
    label: t(w === "slow" ? "ui.archive.way.slow" : w === "browser" ? "ui.archive.way.browser" : "ui.archive.way.manual", { seconds: secondsIn(lang, slow.minIntervalMs), cap: capWords(lang, slow.perHour) }),
  }));
  if (now) choices.push({ label: t("ui.archive.way.revoke") });
  // what holds now is suggested (Enter keeps it); a question nobody answered yet: 0, nothing changes
  const kept = now ? choices.findIndex((x) => x.way === now) : -1;
  const i = await ctx.choose(t("ui.archive.choose", { title }), choices, kept >= 0 ? kept : choices.length, { back: t("ui.archive.way.back") });
  if (i === undefined || (now && choices[i]!.way === now)) return false;
  const chosen = choices[i]!.way;
  if (!chosen) {
    if ((await run(["allow", "archive", target, "--revoke"], true)) !== 0) return false;
    out(t("ui.archive.revoked", { title }));
    return true;
  }
  // what the decision does to the tasks that waited (the command wakes them, in every research here): said after it
  const plan = hosts.flatMap((h) => wakeForArchive(ctx.env, rootsHere(ctx, root), h, { ...(ctx.settings.shared()?.value ? { shared: ctx.settings.shared()!.value } : {}), way: chosen, dry: true }));
  if ((await run(["allow", "archive", target, "--way", chosen], true)) !== 0) return false;
  // the connector's route follows the way chosen: through the browser, or straight through strom
  const via = c ? routeOf(ctx.env, c).via : undefined;
  if (c && chosen === "browser" && via !== "browser") await run(["connector", "use", c.name, "--via", "browser"], true);
  if (c && chosen === "slow" && via === "browser") await run(["connector", "use", c.name, "--via", "direct"], true);
  out(t("ui.archive.chosen", { title, way: t(chosen === "slow" ? "ui.archive.is.slow" : chosen === "browser" ? "ui.archive.is.browser" : "ui.archive.is.manual") }));
  for (const line of wokenLines(lang, plan, root)) out(line);
  return true;
}

/**
 * An archive's default way that does not go on without the person: what happened, and what may be done — connected or
 * by hand; done there (a login, a check, the files let through) or by hand; after a refusal by hand or left as it is,
 * never another way of strom's. Its tasks come back with the answer.
 */
async function decideTrouble(ctx: Context, run: Run, lang: string, root: string | undefined, q: PendingQuestion): Promise<boolean> {
  const t = translator(lang);
  const out = (line = "") => ctx.io.stdout(line + "\n");
  const x = q.trouble!;
  const host = q.host!;
  const title = q.title ?? host;
  const tree = root ? Tree.open(root, ctx.env) : undefined;
  out("");
  out(` ${troubleWhat(lang, q)}`);
  // a refusal: since when, and who lifts it
  const c = connectorFor(connectorsHere(ctx), host, q.connector);
  const refused = x.kind === "refused" && c ? levelHere(ctx, c, host)?.refused : undefined;
  out(`    ${refused?.at ? t("ui.archive.refused", { title, host: refused.host, date: humanDay(refused.at, lang) }) : troubleText(lang, x, claudeHere(ctx, tree?.config))}`);
  const tasks = tree && !isArchive(tree) ? tasksStanding(tree, q) : [];
  if (tasks.length) out(`    ${t("ui.archive.item.tasks", { ids: tasks.join(", ") })}`);
  out(`    ${t("ui.archive.item.since", { date: humanDay(q.at, lang), tries: q.tries ?? 1 })}`);
  const byHand = { label: t("ui.archive.way.manual"), args: ["--way", "manual"] };
  const choices =
    x.kind === "browser"
      ? [{ label: t("ui.archive.trouble.way.browser"), args: ["--way", "browser"] }, byHand]
      : x.kind === "refused"
        ? [byHand, { label: t("ui.archive.trouble.way.leave", { title }), args: ["--done"] }]
        : [{ label: t("ui.archive.trouble.way.done", { title }), args: ["--done"] }, byHand];
  const i = await ctx.choose(t("ui.archive.choose", { title }), choices, choices.length, { back: t("ui.archive.way.back") });
  if (i === undefined) return false;
  const chosen = choices[i]!.args;
  // the command runs quietly here: what it does is said after it, as at any archive's decision
  const manual = chosen[1] === "manual";
  const plan = chosen[1] === "browser" ? [] : questionHosts(q).flatMap((h) => wakeForArchive(ctx.env, rootsHere(ctx, root), h, { ...(ctx.settings.shared()?.value ? { shared: ctx.settings.shared()!.value } : {}), way: manual || x.kind === "refused" ? "manual" : "browser", dry: true }));
  if ((await run(["allow", "archive", host, ...chosen], true)) !== 0) return false;
  if (chosen[0] === "--done") out(t(x.kind === "refused" ? "ui.archive.trouble.left" : "ui.archive.trouble.done", { title }));
  else out(t("ui.archive.chosen", { title, way: t(manual ? "ui.archive.is.manual" : "ui.archive.is.browser") }));
  if (chosen[1] === "browser") out(`  ${t("ui.archive.trouble.browser.still")}`);
  for (const line of wokenLines(lang, plan, root)) out(line);
  return true;
}

/** The connectors taken over from an older strom: confirmed all at once, or gone through one by one. */
export async function decideTakeover(ctx: Context, run: Run, lang: string, q: PendingQuestion): Promise<void> {
  const t = translator(lang);
  const out = (line = "") => ctx.io.stdout(line + "\n");
  const all = connectorsHere(ctx).filter((c) => q.connectors?.includes(c.name));
  if (!all.length) {
    // nothing of them here any more: the question goes with the person's word
    out(t("ui.archive.gone"));
    return;
  }
  const line = (c: Connector) => `  • ${t("ui.archive.takeover.line", { title: c.manifest.title ?? c.name, hosts: [...new Set(c.manifest.hosts.map(bareHost))].join(", "), level: levelWords(lang, claimOf(c)) })}`;
  out("");
  out(t("ui.archive.takeover.about"));
  for (const c of all) out(line(c));
  const i = await ctx.choose("", [{ label: t("ui.archive.takeover.all") }, { label: t("ui.archive.takeover.each") }], 2, { back: t("ui.archive.way.back") });
  if (i === undefined) return;
  if (i === 0) {
    if ((await run(["allow", "archive", "--accept"], true)) === 0) out(t("ui.archive.takeover.done", { names: all.map((c) => c.manifest.title ?? c.name).join(", ") }));
    return;
  }
  for (const c of all) {
    const claim: Claim = claimOf(c);
    out("");
    out(line(c));
    if (c.manifest.policy.termsSummary) out(`    ${termsText(lang, ctx.env, { quote: c.manifest.policy.termsSummary, quoteBy: "connector", ...(c.manifest.policy.terms ? { terms: c.manifest.policy.terms } : {}) })}`);
    const choices: { label: string; level?: "restricted" | "manual" }[] = [{ label: t("ui.archive.takeover.confirm", { level: levelWords(lang, claim) }) }];
    if (rank(claim) < rank("restricted")) choices.push({ label: t("ui.archive.takeover.restricted"), level: "restricted" });
    if (rank(claim) < rank("manual")) choices.push({ label: t("ui.archive.takeover.manual"), level: "manual" });
    const k = await ctx.choose(t("ui.archive.takeover.one", { title: c.manifest.title ?? c.name }), choices, choices.length, { back: t("ui.archive.takeover.stop") });
    if (k === undefined) return;
    if ((await run(["allow", "archive", c.name, "--accept"], true)) !== 0) return;
    const level = choices[k]!.level;
    if (level && (await run(["allow", "archive", c.name, "--level", level], true)) !== 0) return;
    out(t("ui.archive.takeover.done", { names: `${c.manifest.title ?? c.name} (${levelWords(lang, level ?? claim)})` }));
  }
}

/**
 * A level strom keeps stricter than strom's list of the archive's terms (core/floor.ts): what strom keeps since when
 * and why, what the list says; kept as it is (the person's then, not asked again) or as the terms say — each the
 * ordinary command (strom allow archive <host> --keep | --level <the list's>), the person's alone. 0 goes back. True:
 * decided. The tasks of this research that the decision brought back are said after it.
 */
export async function decideFloor(ctx: Context, run: Run, lang: string, root: string | undefined, host: string): Promise<boolean> {
  const t = translator(lang);
  const out = (line = "") => ctx.io.stdout(line + "\n");
  const tree = root ? Tree.open(root, ctx.env) : undefined;
  const shared = ctx.settings.shared()?.value;
  const n = floorQuestion(ctx.env, host, { ...(tree ? { tree } : {}), ...(shared ? { shared } : {}) });
  if (!n) {
    out(t("ui.archive.floor.gone"));
    return false;
  }
  const level = levelWords(lang, n.floor, false, ["floor"]);
  out("");
  out(` ${floorLine(lang, n)}`);
  const book = floorBook(lang, n);
  if (book) out(`    ${book}`);
  const waiting = tree && !isArchive(tree) ? tasksWaitingOn(tree, host).map((x) => x.id) : [];
  if (waiting.length) out(`    ${t("ui.archive.item.tasks", { ids: waiting.join(", ") })}`);
  // the site certainly only a catalogue: the addresses of its books at their archive first; where that is not certain
  // the person may say it, as the last choice (the first two as for any such site)
  const sure = !!n.books?.catalog;
  if (sure) out(`    ${t("ui.archive.floor.catalog.what")}`);
  const answers: { is: "find" | "keep" | "terms"; label: string }[] = [
    ...(sure ? [{ is: "find" as const, label: t("ui.archive.floor.catalog.find") }] : []),
    { is: "keep", label: t("ui.archive.floor.keep", { level }) },
    { is: "terms", label: t(sure ? "ui.archive.floor.catalog.images" : n.unknown ? "ui.archive.floor.unknown.back" : "ui.archive.floor.terms", { list: listWords(lang, n) }) },
    ...(n.books && !sure ? [{ is: "find" as const, label: t("ui.archive.floor.catalog.only") }] : []),
  ];
  const chosen = await ctx.choose(t("ui.archive.floor.choose", { title: n.title }), answers.map(({ label }) => ({ label })), sure ? 1 : 2, { back: t("ui.archive.way.back") });
  if (chosen === undefined) return false;
  const answer = answers[chosen]!.is;
  if (answer === "find") {
    if ((await run(["recordset", "catalog", host], true)) !== 0) return false;
    const task = root ? floorBooksTask(ctx, root, host) : undefined;
    out(t("ui.archive.floor.catalog.asked", { task: task ?? "–" }));
    return true;
  }
  const i = answer === "keep" ? 0 : 1;
  if ((await run(["allow", "archive", host, ...(i === 0 ? ["--keep"] : ["--level", n.list])], true)) !== 0) return false;
  out(i === 0 ? t("ui.archive.floor.kept", { title: n.title, level }) : t(n.unknown ? "ui.archive.floor.unknown.taken" : "ui.archive.floor.taken", { title: n.title, list: listWords(lang, n) }));
  // what came back to the queue in this research (the command woke what the new level opens, in every research here)
  if (i === 1 && root) {
    const still = new Set(tasksWaitingOn(Tree.open(root, ctx.env), host).map((x) => x.id));
    const woken = waiting.filter((id) => !still.has(id));
    if (woken.length) out(t("ui.archive.woken", { ids: woken.join(", ") }));
  }
  return true;
}

/** The task that looks for the addresses of a site's books (strom recordset catalog). */
function floorBooksTask(ctx: Context, root: string, host: string): string | undefined {
  return addressTasks(Tree.open(root, ctx.env), host).at(-1)?.id;
}

/** A connector that says now an archive allows more than strom keeps: accepted, or kept as it is. */
export async function decideMilder(ctx: Context, run: Run, lang: string, q: PendingQuestion, title: string): Promise<void> {
  const t = translator(lang);
  const out = (line = "") => ctx.io.stdout(line + "\n");
  const c = connectorsHere(ctx).find((x) => x.name === q.connector);
  if (!c) return void out(t("ui.archive.gone"));
  out("");
  out(` ${t("ui.archive.milder.item", { title, host: q.host!, to: levelWords(lang, q.to ?? "allowed"), from: levelWords(lang, q.from ?? "restricted") })}`);
  if (c.manifest.policy.termsSummary) out(`    ${termsText(lang, ctx.env, { quote: c.manifest.policy.termsSummary, quoteBy: "connector", ...(c.manifest.policy.terms ? { terms: c.manifest.policy.terms } : {}) })}`);
  const i = await ctx.choose("", [{ label: t("ui.archive.milder.accept") }, { label: t("ui.archive.milder.keep") }], 2, { back: t("ui.archive.way.back") });
  if (i === undefined) return;
  if ((await run(["allow", "archive", c.name, i === 0 ? "--accept" : "--keep"], true)) === 0) out(t(i === 0 ? "ui.archive.milder.accepted" : "ui.archive.milder.kept", { title }));
}

/** An archive only a person's browser goes to, in the person's words: through the browser, or by hand where the downloader cannot. */
function onlyBrowser(t: T, c: Connector, robots: boolean): string {
  const browser = routesOf(c).includes("browser");
  return t(robots ? (browser ? "ui.archive.level.robots" : "ui.archive.level.robots.manual") : browser ? "ui.archive.level.browserOnly" : "ui.archive.level.browserOnly.manual");
}

/** Does only a person's browser go to an archive of this downloader (its robots.txt, strom's known terms)? Its line says how. */
export function browserOnlyHere(ctx: Context, c: Connector): boolean {
  return archivesOverview(ctx).some((r) => r.connector === c.name && r.browserOnly && r.level !== "manual" && r.level !== "forbidden");
}

/**
 * What holds for a downloader's archive, on its line in the settings: its level, the person's way and since when, the
 * pace — once for all its hosts where they are the same (`host`: that host alone).
 */
export function archiveState(ctx: Context, lang: string, c: Connector, host?: string): string {
  const t = translator(lang);
  const rows = archivesOverview(ctx).filter((r) => r.connector === c.name && (!host || r.host === host));
  const store = loadArchives(ctx.env).archives;
  const said = rows.map((r) => {
    const rec = store[r.host];
    const level = r.level as Claim;
    const closed = level === "manual" || level === "forbidden";
    // only a person's browser goes to the archive (its robots.txt, strom's known terms): said so — through the browser
    // where the downloader can go that way, else by hand only; never "directly" (that is not the way here)
    const only = !closed && !r.way && r.browserOnly ? onlyBrowser(t, c, !!r.robots) : undefined;
    const way = !closed && r.auto && (!only || r.auto.way === "browser") ? defaultWords(t, r.auto) : only ?? (!closed && r.way ? t("ui.archives.state.way", { way: t(`ui.archive.is.${r.way}` as UIKey), date: rec?.at ? humanDay(rec.at, lang) : "–" }) : levelWords(lang, level, !!r.robots, r.from));
    const pace = !closed && (r.way ?? r.auto?.way) !== "manual" && (level === "allowed" || r.way || r.auto) ? `; ${paceWords(lang, r.pace)}` : "";
    return { host: r.host, text: `${way}${pace}` };
  });
  // a downloader started and never written downloads nothing: no way is said of it, only what shuts the archive
  if (unwritten(c)) {
    const shut = rows.length > 0 && rows.every((r) => r.level === "manual" || r.level === "forbidden");
    return [t("ui.archives.state.unfinished"), ...(shut ? [said[0]!.text] : [])].join("; ");
  }
  // said once where every host of the archive is the same, per host only where they differ
  return said.every((x) => x.text === said[0]!.text) ? (said[0]?.text ?? "") : said.map((x) => `${x.host}: ${x.text}`).join(" · ");
}

/** strom's default way for an archive nobody decided for, with why where it is by hand — never read as the person's decision. */
function defaultWords(t: T, d: AutoWay): string {
  const way = t(`ui.archive.is.${d.way}` as UIKey);
  return d.why === "default" ? t("ui.archives.state.default", { way }) : t("ui.archives.state.default.why", { way, why: t(`ui.archive.why.${d.why}` as UIKey) });
}

/** How strom goes to every archive nobody decided for: by itself, asking for each first, or by hand only (archive.way). */
async function decideForAll(ctx: Context, run: Run, lang: string): Promise<void> {
  const t = translator(lang);
  const now = archivesMode(ctx.env);
  ctx.io.stdout(`${saidLines(t("ui.archives.all.about"), ctx.style).join("\n")}\n\n`);
  const at = ARCHIVE_WAYS.indexOf(now);
  const i = await ctx.choose(t("ui.archives.all.choose"), ARCHIVE_WAYS.map((w) => ({ label: t(`ui.archives.all.${w}` as UIKey) })), at, { back: t("ui.archive.way.back") });
  if (i === undefined || i === at) return;
  await run(["config", "set", "archive.way", ARCHIVE_WAYS[i]!], true);
}

/** Each host of a downloader with what holds for it. */
function hostStates(ctx: Context, lang: string, c: Connector): { host: string; text: string }[] {
  return [...new Set(archivesOverview(ctx).filter((r) => r.connector === c.name).map((r) => r.host))].map((host) => ({ host, text: archiveState(ctx, lang, c, host) }));
}

export interface SignedArchive {
  title: string;
  hosts: string[];
  at: string;
  /** Whether it covers a person's whole work there, not the images alone (core/signed.ts). */
  work: boolean;
}

/** The archives whose images the person signed for and that signature holds (core/signed.ts), a downloader here or not. */
export function signedHere(ctx: Context): SignedArchive[] {
  const store = loadArchives(ctx.env);
  const known = knownTerms(ctx.env);
  const out: SignedArchive[] = [];
  for (const [host, r] of Object.entries(store.archives)) {
    if (!r.signed || out.some((x) => x.hosts.includes(host))) continue;
    const now = archiveLevel(ctx.env, { url: `https://${host}/`, readOnly: true }).signed;
    const all = archiveEntries(known, host);
    if (now) out.push({ title: all.find((k) => k.host === host)?.name ?? host, hosts: [...new Set([host, ...all.map((k) => k.host)])], at: now.at, work: coversWork(now) });
  }
  return out;
}

/** What a signature says it covers: the work there, or the images alone (one of before). */
const sinceKey = (a: SignedArchive): UIKey => (a.work ? "ui.sign.since.work" : "ui.sign.since");

/** A signed archive in the terminal: since when, and one choice — taken back at once, nothing more asked. */
async function takeSigned(ctx: Context, lang: string, root: string | undefined, a: SignedArchive): Promise<boolean> {
  const t = translator(lang);
  const out = (line = "") => ctx.io.stdout(line + "\n");
  out("");
  out(` ${t("ui.archive.item", { title: a.title, host: a.hosts.join(", ") })}`);
  out(`    ${t(sinceKey(a), { when: humanWhen(a.at, lang) })}`);
  const i = await ctx.choose(t("ui.archive.choose", { title: a.title }), [{ label: t("ui.sign.take") }], 1, { back: t("ui.archive.way.back") });
  if (i === undefined) return false;
  const { takeBack } = await import("../commands/archivesapp.ts");
  const back = takeBack(ctx, a.hosts);
  out(t("ui.sign.taken", { when: humanWhen(new Date((humanClock.now ?? Date.now)()).toISOString(), lang), title: a.title }));
  for (const line of [...returnedLines(lang, back?.returned ?? [], root), ...wokenLines(lang, back?.woken ?? [], root)]) out(line);
  return true;
}

/** Settings → Archives → permissions: each archive of a downloader here, then the same choices as in What waits. */
export async function archivePermissions(ctx: Context, run: Run, lang: string, root: string | undefined): Promise<void> {
  const t = translator(lang);
  const pending = (hosts: string[]) => pendingQuestions(ctx.env).find((p) => p.kind === "permission" && questionHosts(p).some((h) => hosts.includes(h)));
  await subMenu(ctx, lang, () => {
    const rows = archivesOverview(ctx);
    const connectors = connectorsHere(ctx);
    // one line per archive (its downloader) with its hosts inside it — a host two downloaders reach under the first
    const seen = new Set<string>();
    const archives: { c: Connector; hosts: string[] }[] = [];
    for (const name of [...new Set(rows.map((r) => r.connector))]) {
      const c = connectors.find((x) => x.name === name);
      const hosts = [...new Set(rows.filter((r) => r.connector === name && !seen.has(r.host)).map((r) => r.host))];
      if (!c || !hosts.length) continue;
      for (const h of hosts) seen.add(h);
      archives.push({ c, hosts });
    }
    // one the person signed for without a downloader here: after them, to be taken back
    const signed = signedHere(ctx);
    const bare = signed.filter((x) => !x.hosts.some((h) => seen.has(h))).slice(0, 8);
    const items: Item[] = archives.slice(0, 8 - bare.length).map(({ c, hosts }, k) => {
      const own = signed.find((x) => x.hosts.some((h) => hosts.includes(h)));
      if (own) return { key: String(k + 1), label: shortLabel(c.manifest.title ?? c.name, LABEL_MAX), value: t(sinceKey(own), { when: humanWhen(own.at, lang) }), extra: own.hosts.join(", "), act: async () => void (await takeSigned(ctx, lang, root, own)) };
      const states = hostStates(ctx, lang, c).filter((x) => hosts.includes(x.host));
      const same = states.every((x) => x.text === states[0]?.text);
      const title = c.manifest.title ?? c.name;
      return {
        key: String(k + 1),
        // the archive's name in its column, what holds for its images as its value, its hosts faintly after it
        label: shortLabel(title, LABEL_MAX),
        value: same ? (states[0]?.text ?? "") : states.map((x) => `${x.host}: ${x.text}`).join(" · "),
        extra: same ? hosts.join(", ") : undefined,
        act: async () => {
          // the same on every host: decided for the archive at once; else for the host the person picks
          if (same || hosts.length === 1) {
            const q = pending(hosts);
            return void (await decideArchive(ctx, run, lang, root, q?.host ?? hosts[0]!, q, hosts));
          }
          const i = await ctx.choose(title, states.map((x) => ({ label: `${x.host} – ${x.text}` })), states.length, { back: t("ui.browse.back") });
          if (i === undefined) return;
          await decideArchive(ctx, run, lang, root, states[i]!.host, pending([states[i]!.host]));
        },
      };
    });
    for (const x of bare) items.push({ key: String(items.length + 1), label: shortLabel(x.title, LABEL_MAX), value: t(sinceKey(x), { when: humanWhen(x.at, lang) }), extra: x.hosts.join(", "), act: async () => void (await takeSigned(ctx, lang, root, x)) });
    // the choice for every archive nobody decided for: always 9, so that no archive's number moves
    const all: Item = { key: "9", label: t("ui.archives.all"), value: t(`ui.archives.all.now.${archivesMode(ctx.env)}` as UIKey), act: async () => void (await decideForAll(ctx, run, lang)) };
    return { title: t(items.length ? "ui.archives.permissions.title" : "ui.archives.empty"), items: [...items, all] };
  }, { fixed: true });
}
