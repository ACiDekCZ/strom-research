// Where the agent's browser helps: an archive only a person's browser goes to (strom's list of archives' terms, or its
// robots.txt keeping automated tools off the whole site) lets its images through the agent's browser with the person's
// permission "through the browser" — and only where strom keeps that browser (its hook before each page: Claude Code
// with the Claude in Chrome extension; Codex's browser once the person confirmed strom's hooks of the tree in Codex,
// core/codexhook.ts). Another agent's browser or computer use strom does not see: there the person saves the images by
// hand (strom task wait --images), and the person is told that with Claude Code and Claude in Chrome the agent would
// save them itself (spec 048 story 5). Read only; derived each time, nothing written.

import path from "node:path";
import type { Env } from "./paths.ts";
import type { RecordSet, Repository, Source } from "./model.ts";
import type { Tree } from "./tree.ts";
import { coversWork } from "./signed.ts";
import { allows, archiveLevel, loadArchives, ownHandSaid, treeSites, wayOf, type ArchiveLevel } from "./terms.ts";
import { archiveOfPage, browserDisallow } from "./knownterms.ts";
import { toolRobotsVerdict } from "./net.ts";
import { claudeInChrome, CLAUDE_IN_CHROME_URL, SAVE_PAGES_MAX } from "./browser.ts";
import { codexBrowserSkill, codexHookState } from "./codexhook.ts";
import { BATCH_MAX } from "./browserbatch.ts";
import { whereToTalk } from "./apps.ts";
import { Settings } from "./config.ts";
import { browserInNext, browserNextSaid } from "./browsernext.ts";
import { IMAGE_SAVER } from "../agents/imagesaver.ts";
import { IMAGE_SAVER_FROM } from "../agents/profiles.ts";

/**
 * The agents whose browser strom keeps — its hook runs before each page and each tool on a page (count, pace, an
 * archive only a person's browser goes to, the bridge): Claude Code's Claude in Chrome; Codex's browser in the terminal
 * (its REPLs' js) only in a tree whose hooks the person confirmed in Codex (codexHookState "trusted", strom doc R12.5)
 * — else Codex does not run them — and with its browser plugin's skill (codexBrowserSkill "skill" — else Codex has no
 * browser there), not as a way to an archive's images in the ChatGPT app (codexInChatgptApp: its pages are watched, it saves none). Any other agent's browser, and every agent's computer use, goes unseen: strom does not
 * recommend it — never of the agent's own accord to such an archive; only the person's explicit request makes it the
 * person's choice (ON_REQUEST). Nothing of it is switched off.
 */
export const GUARDED_BROWSER_AGENTS: readonly string[] = ["claude", "codex"];

/**
 * The agents the person is told nothing of a way to the agent's own saving (spec 156, Milan 1 December 2026): Codex —
 * its browser in the terminal saves nothing yet (1130 V4b), and "switch to Claude Code" is no step for Codex's user;
 * the images are saved by hand, said as a fact only. Nothing of Claude Code recommended to it, to its agent nor in the app.
 */
export const NO_BROWSER_ADVICE: readonly string[] = ["codex"];

/** The agents whose browser strom keeps only once the person confirmed strom's hooks of the tree in the agent. */
const KEPT_WHEN_CONFIRMED: readonly string[] = ["codex"];

/**
 * The person talks with Codex in the ChatGPT app (agent.where app, or only its app here), and this is no agent strom
 * started itself (strom chat in a terminal, strom run: STROM_WORKER, STROM_SESSION — Codex's CLI, its hooks run). The
 * ChatGPT app working in the tree's folder on this computer calls strom's hooks once confirmed (found live 30 December
 * 2026, spec 213): its pages are watched as the terminal's. A conversation in ChatGPT's cloud calls none (8 November
 * 2026), and in neither does the browser save an image yet (213 P2) — so an archive's images there stay the person's.
 */
export function codexInChatgptApp(env: Env): boolean {
  if (env.STROM_WORKER || env.STROM_SESSION) return false;
  try {
    return whereToTalk("codex", new Settings(env, {}).agentWhere(), env) === "app";
  } catch {
    return false;
  }
}

/** Why strom does not keep an agent's browser as a way to an archive's images, in brackets after "does not keep …". */
const notKept = (agent: string | undefined, env: Env): string =>
  agent === "codex" && codexInChatgptApp(env) ? "in the ChatGPT app strom's hook only watches the pages your code names, and no image is saved through it" : "no hook of strom's before a page";

/** Whether strom keeps this agent's browser (its hooks before each page) — in the tree at root (Codex: its hooks confirmed there, never in the ChatGPT app, where it saves no image). */
export function browserKept(agent: string | undefined, root?: string, env?: Env): boolean {
  if (!agent || !GUARDED_BROWSER_AGENTS.includes(agent)) return false;
  if (!KEPT_WHEN_CONFIRMED.includes(agent)) return true;
  if (!root || !env) return false;
  if (agent === "codex" && codexInChatgptApp(env)) return false;
  // a strom run without the person's add-ons: Codex goes without node_repl, its browser (runners/codex.ts CODEX_CLEAN)
  if (agent === "codex" && env.STROM_ADDONS === "off") return false;
  try {
    // its hooks confirmed, and its browser plugin with the skill that tells it how to start the browser (none: Codex
    // tries its js tool and gets no browser — the person saves the images, as without one)
    return codexHookState(root, env) === "trusted" && codexBrowserSkill(env) === "skill";
  } catch {
    return false;
  }
}

/**
 * The agent's browser here: ready (Claude Code, the extension in a browser; Codex, strom's hooks of the tree at root
 * confirmed in it), no extension (Claude Code without it: its address), or an agent whose browser strom does not keep.
 */
export type BrowserState = "ready" | "no-extension" | "agent-without-browser";

export function browserState(env: Env, agent: string | undefined, root?: string): { state: BrowserState; url?: string; browsers?: string[] } {
  if (!browserKept(agent, root, env)) return { state: "agent-without-browser" };
  if (agent !== "claude") return { state: "ready" };
  const found = claudeInChrome(env).extension;
  return found.length ? { state: "ready", browsers: found } : { state: "no-extension", url: CLAUDE_IN_CHROME_URL };
}

/** An archive of the tree only a person's browser goes to, where the agent's browser could fetch its images. */
export interface BrowserArchive {
  host: string;
  title?: string;
  /** The agent's browser may go there: the person allowed it "through the browser", or it is strom's default way. */
  permitted: boolean;
  /**
   * An archive by hand with the person's consent to its images (core/signed.ts): the agent's browser opens the images its
   * task needs there, one at a time, and nothing else — never a search, another book, a batch.
   */
  imagesOnly?: true;
  /**
   * …whose consent covers a person's whole work there (spec 211): the agent's browser searches, opens pages and sheets and
   * saves the image shown, for its task alone, one step at a time — never a batch.
   */
  forTask?: true;
}

/** The archive as its consent opens it: the images alone, or a person's whole work there for the task. */
export const signedArchive = (a: ArchiveLevel): BrowserArchive => ({ host: a.host, ...(a.title ? { title: a.title } : {}), permitted: true, ...(coversWork(a.signed) ? { forTask: true as const } : { imagesOnly: true as const }) });

/**
 * The archives the tree's records name (record sets, their archives, sources with an address) that only a person's
 * browser goes to and where the agent's browser would help: never one by hand only, forbidden, refused, nor one whose
 * pages strom's list keeps every automated tool off ("Disallow: /") — Claude in Chrome would not help there. One by
 * hand by default for a reason of its own (handOnly) neither, unless asked for: the person's own command may open it.
 */
export function treeBrowserArchives(tree: Tree, shared: string | undefined, o: { byHand?: boolean } = {}): BrowserArchive[] {
  const net = shared ? path.join(shared, "net") : undefined;
  const out = new Map<string, BrowserArchive>();
  const seen = new Set<string>();
  const urls: string[] = [];
  for (const r of [...tree.list<RecordSet>("recordset"), ...tree.list<Repository>("repository"), ...tree.list<Source>("source")])
    if (r.url && !r.retracted && URL.canParse(r.url)) urls.push(r.url);
  // (read once for all of them: asked at every /status, a long research names many hosts)
  const once = { tree, readOnly: true, sites: treeSites(tree), store: loadArchives(tree.env), ...(net ? { net } : {}) };
  for (const url of urls) {
    const host = archiveOfPage(url) ?? new URL(url).hostname.toLowerCase();
    if (seen.has(host)) continue;
    seen.add(host);
    try {
      const a = archiveLevel(tree.env, { ...once, url });
      if (!a.browserOnly || a.refused || out.has(a.host) || (a.handOnly && !o.byHand)) continue;
      // (one the person signed for is by hand to everybody who looks: nothing of it is told apart here)
      if (a.signed && !o.byHand) continue;
      // the person's "through the browser" would open it: else the agent's browser never helps there
      if (!allows({ ...a, permission: "browser" }, "images", "browser").ok) continue;
      if (browserDisallow(url).includes("/")) continue;
      out.set(a.host, { host: a.host, ...(a.title ? { title: a.title } : {}), permitted: wayOf(a) === "browser" });
    } catch {
      // what strom keeps of it cannot be read: nothing said
    }
  }
  return [...out.values()];
}

/** Whether the person's consent opens this archive's images to the agent's browser now (core/signed.ts). */
export function signedImages(a: ArchiveLevel): boolean {
  return !!a.signed && !a.refused && allows(a, "images", "browser", a.signed).ok;
}

/** The same for one book's address (a waiting task's record set, the brief of a task). */
export function bookBrowserArchive(tree: Tree, url: string | undefined, shared: string | undefined): BrowserArchive | undefined {
  if (!url || !URL.canParse(url)) return undefined;
  const net = shared ? path.join(shared, "net") : undefined;
  try {
    const a = archiveLevel(tree.env, { url, tree, readOnly: true, ...(net ? { net } : {}) });
    if (signedImages(a)) return signedArchive(a);
    if (!a.browserOnly || a.refused || a.handOnly || !allows({ ...a, permission: "browser" }, "images", "browser").ok) return undefined;
    // a path strom's list keeps every automated tool off (the census of an archive whose registers it lets the
    // browser to): the agent's browser never goes there either (core/webgate.ts)
    const u = new URL(url);
    const known = browserDisallow(url);
    if (known.length && !toolRobotsVerdict({ at: 0, status: 200, groups: [{ agents: ["*"], allow: [], disallow: known }] }, `${u.pathname}${u.search}`, []).allowed) return undefined;
    return { host: a.host, ...(a.title ? { title: a.title } : {}), permitted: wayOf(a) === "browser" };
  } catch {
    return undefined;
  }
}

/**
 * For the agent (English): what its browser may do at an archive only a person's browser goes to — Claude Code with
 * the extension and the person's permission: its own browser, page by page; anything else: the person's hand.
 */
export function agentBrowserAdvice(env: Env, agent: string | undefined, a: BrowserArchive, task = "T…", book = "B…", withWait = true, root?: string): string {
  const wait = withWait ? `: strom task wait ${task} --images ${book}:<numbers> --on "<the book, its link, which images — impersonal, in the research language>"` : "";
  const s = browserState(env, agent, root);
  if (s.state === "agent-without-browser")
    return `strom does not keep your browser or computer use (${notKept(agent, env)}) and does not recommend them: not of your own accord for ${a.title ?? a.host} — the person saves the images by hand${wait}. ${ON_REQUEST}${tellClaudeFor(agent)}`;
  if (s.state === "no-extension")
    return `the Claude in Chrome extension is in no browser here — the person saves the images by hand${wait}. Tell the user once: with the extension (${s.url})${a.permitted ? "" : ' and the permission "through the browser"'} the agent would save them itself.`;
  if (!a.permitted)
    return `your browser goes there only with the person's permission "through the browser" (strom allow archive ${a.host} --way browser — the person's, never yours); until then the person saves the images by hand${wait}.`;
  // this session was started without the browser: the task's next one has it (core/browsernext.ts)
  const next = agent === "claude" ? browserInNext(env, root, a.host, task) : undefined;
  if (next) {
    const x = browserNextSaid(next, a.title ?? a.host, env, task);
    return `${x.said}: ${x.hint}.`;
  }
  // Codex: its js tool named, and that running strom's script there is work through strom — in a strom run (1130 V4b) Codex
  // took "Work ONLY through strom" and the ChatGPT app's unwatched browser for a ban on its own and saved nothing
  if (a.forTask) {
    const tool = agent === "claude" ? "Claude in Chrome" : 'your `js` tool, the page\'s address written out in tab.goto("<the page>")';
    return `through your browser (${tool}) you do there what this task needs, as a person would: its own search and filters, a page or a sheet opened (by its address or a click, a new tab too), the image just open saved — one step after another at a person's pace strom keeps (its hook paces each page and click and holds a pause; past it other work, else strom session close --continue). An image: strom media save ${task} --image <n> --recordset ${book} --at <its page> gives what saves it in your tab, then ${SAVED_TAKEN}. Only for this task: nothing ahead, never a whole book, no script of your own, no web fetch. A login, a payment, a check whether a person is there: never yours — stop, strom task wait ${task} --on "<what the person does there and why — impersonal, in the research language>". The page refuses you (access denied, blocked): stop there, never another way — strom media save ${task} --refused --at <that page>.`;
  }
  if (a.imagesOnly) {
    const tool = agent === "claude" ? "Claude in Chrome" : "your `js` tool";
    return `through your browser (${tool}), only the images this task needs, each on its own page, one after another at a person's pace strom keeps (its hook paces each page and holds a pause; past it other work): strom media save ${task} --image <n> --recordset ${book} --at <the archive's page of that image> gives what saves it in your tab, then ${SAVED_TAKEN}. Nothing else of the archive goes there: no search, no catalogue, no other book, no paging by clicks, no script of your own, no web fetch — a page's address not known: the person saves the image by hand${wait}. The page refuses you (access denied, blocked): stop there, never another way — strom media save ${task} --refused --at <that page>.`;
  }
  const yours = agent === "claude" ? "Claude in Chrome" : `your \`js\` tool — Codex's browser in the terminal, strom's hook before each page (the ChatGPT app's browser is another, unwatched); its address written out in your code, tab.goto("<the page>") — strom's hook sees only an address it can read`;
  return `through your browser (${yours}), the images the task needs — a range of them too — image after image at a person's pace strom keeps (its hook paces each page; past the archive's hour: other work, else strom session close --continue and on later — never the person's hand for it): strom media save ${task} --image <n> --at <the archive's page of that image> gives what saves it in your tab${agent === "claude" ? " (a short call the tree's hook gives its script, or the whole script where the hook may not — run what it prints; never a script of your own, nor clicks or a script to find the images' pages)" : " (its script — running it in your tab with your `js` tool is work through strom, never around it)"}, then ${SAVED_TAKEN}; several: --image 40-49 (or 40,41,45, ranges with a gap 1-5,62-66) with one --at with a mark where the number goes ({n} as it is, {n*10:5} times 10 in 5 digits, {n-1} one less) or one --at each, ${agent === "claude" ? `all the task needs in one call (at most ${BATCH_MAX}; strom decides batches or one at a time)` : `at most ${SAVE_PAGES_MAX} a call, the next call after it, each page opened in turn`}${agent === "claude" ? ` — more than ${IMAGE_SAVER_FROM}: this tree's subagent ${IMAGE_SAVER} saves them, straight away (it runs strom media save itself — never that command first yourself)` : ""}; never the whole book. By hand only when your browser cannot reach it (none connected, the archive stopped it)${wait}.`;
}

/**
 * What takes an image the agent's browser saved, and that it says what came: the agent never reads the downloads folder
 * itself (its permissions refuse it — found 14 November 2026: a turn lost each time).
 */
export const SAVED_TAKEN = "strom media add --inbox --waiting — it takes the file and says what came; never read the downloads folder yourself";

/**
 * A browser or computer use strom does not keep, at an archive only a person's browser goes to: never of the agent's own
 * accord — but nothing is switched off, and the person who asks for it explicitly chooses it (Milan, 5 November 2026).
 */
export const ON_REQUEST =
  "Only if the person explicitly asks you to use them there: the person's choice — say in one sentence that strom does not watch that way and what the archive's terms say; never a way round them, never a check whether a person is there.";

const tellClaude = "Tell the user once: with Claude Code and the Claude in Chrome extension the agent would save them itself (strom agents use claude).";

/** The sentence about Claude Code for an agent whose browser strom does not keep — none for Codex (NO_BROWSER_ADVICE). */
const tellClaudeFor = (agent: string | undefined): string => (agent && NO_BROWSER_ADVICE.includes(agent) ? "" : ` ${tellClaude}`);

/** Whether the agent's browser may be spoken of for this archive: it could go there, and the archive is not by hand for a reason of its own. */
export function browserHelps(a: ArchiveLevel): boolean {
  return !a.handOnly && browserCould(a);
}

/** Whether the agent's browser could ever fetch images of this archive (the person's "through the browser" would open it). */
export function browserCould(a: ArchiveLevel): boolean {
  if (!a.browserOnly || a.refused || !allows({ ...a, permission: "browser" }, "images", "browser").ok) return false;
  return !browserDisallow(`https://${a.host}/`).includes("/");
}

/**
 * For an agent running strom at an archive only a person's browser goes to (strom fetch's refusal, net web --check): what
 * its own browser may do there — never anything for an agent whose browser strom does not keep (nor its computer use);
 * none for a person (no agent known).
 */
export function browserAdviceFor(env: Env, agent: string | undefined, a: ArchiveLevel, task?: string, book?: string, root?: string): string | undefined {
  if (!agent) return undefined;
  // the person's consent to its images: said only where it holds, an archive without one never hears of it
  if (signedImages(a)) return agentBrowserAdvice(env, agent, signedArchive(a), task, book, false, root);
  if (!a.browserOnly) return undefined;
  // by hand for a reason of the archive's own: nothing of a browser said, the refusal beside it says by hand
  if (ownHandSaid(a)) return undefined;
  if (!browserHelps(a)) return browserKept(agent, root, env) ? undefined : `strom does not keep your browser or computer use and does not recommend them: not of your own accord there. ${ON_REQUEST}`;
  return agentBrowserAdvice(env, agent, { host: a.host, ...(a.title ? { title: a.title } : {}), permitted: wayOf(a) === "browser" }, task, book, false, root);
}

/**
 * The refusal an agent whose browser strom does not keep gets at an archive only a person's browser goes to — its web
 * fetch and its browser alike, whatever the person allowed: the person saves the images by hand.
 */
export function withoutBrowserReason(a: ArchiveLevel, name: string, task: string | undefined, book: string, otherWay: string, agent: string | undefined, env: Env): string {
  const hand = ownHandSaid(a);
  if (hand) return handOnlyReason(hand, name, task, book, otherWay);
  return (
    `strom: ${name} lets automated tools in only through a person's browser, and strom does not keep your browser or computer use (${notKept(agent, env)}) and does not recommend them: not of your own accord for it, nor your web fetch. ${ON_REQUEST} ` +
    `The person saves what is needed by hand: strom task wait ${task ?? "T…"} --images ${book}:<numbers> --on "<the book, its link, which images — impersonal, in the research language>" (strom makes the inbox folder they go into; saved there, they bring the task back by themselves). ` +
    `${browserHelps(a) && tellClaudeFor(agent) ? `${tellClaude} ` : ""}${otherWay}`
  );
}

/** The refusal of every tool at an archive by hand for a reason of its own (terms.ts ownHandSaid): no other way named. */
export function handOnlyReason(why: string, name: string, task: string | undefined, book: string, otherWay: string): string {
  return (
    `strom: ${name} — what is needed there only by a person's hand (${why}): not through your web tools nor a browser. ` +
    `The person saves what is needed by hand: strom task wait ${task ?? "T…"} --images ${book}:<numbers> --on "<the book, its link, which images — impersonal, in the research language>" (strom makes the inbox folder they go into; saved there, they bring the task back by themselves). ${otherWay}`
  );
}

/**
 * What the person is told beside images of such an archive saved by hand (strom's menu, the bridge's waiting): a
 * catalogue key and its words — nothing where the agent would save them itself now.
 */
export function personBrowserNote(env: Env, agent: string | undefined, a: BrowserArchive, root?: string): { key: "ui.waiting.browser.agent" | "ui.waiting.browser.noext" | "ui.waiting.browser.permission"; params: Record<string, string> } | undefined {
  // Codex: no step said for now (spec 156, 1 December 2026) — the images saved by hand, as What waits says anyway
  if (agent && NO_BROWSER_ADVICE.includes(agent)) return undefined;
  const s = browserState(env, agent, root);
  if (s.state === "agent-without-browser") return { key: "ui.waiting.browser.agent", params: { agent: agent ?? "" } };
  if (s.state === "no-extension") return { key: "ui.waiting.browser.noext", params: { url: s.url ?? CLAUDE_IN_CHROME_URL } };
  if (!a.permitted) return { key: "ui.waiting.browser.permission", params: { archive: a.title ?? a.host } };
  return undefined;
}
