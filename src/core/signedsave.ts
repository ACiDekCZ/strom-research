// What the agent's browser may do at an archive by hand whose images the person's consent opens (core/signed.ts): the
// pages of the task's images, each opened by its navigate at a person's pace (core/webgate.ts), and there nothing but
// strom's own save of the image shown and a look at the page — no click (a viewer pages by them), no script of the
// agent's, no form. Where the consent covers a person's whole work there (spec 211), the clicks, keys and forms of it
// too, each a step at a person's pace (core/chromehook.ts) — still no script and no request of the agent's own. Read by
// the hook before each tool call (core/chromehook.ts, core/codexhook.ts). And the saves given under a consent that holds no more (the archive refused, its words changed, the person took it back): their images are
// the person's to save by hand, the task waits for them — nothing asked, nothing given to the archive again.
//
// A save given under a consent is marked so (SaveRecord.consent): nothing here touches any other archive's.

import crypto from "node:crypto";
import type { Env } from "./paths.ts";
import type { RecordSet, Task } from "./model.ts";
import { now, type Tree } from "./tree.ts";
import { allSaves, loadPlans, loadSaves, storeSaves, type SaveRecord } from "./browser.ts";
import { levelAt } from "./archivetrouble.ts";
import { signedImages } from "./browserhelp.ts";
import { Settings } from "./config.ts";
import { isArchive } from "./mode.ts";
import { writableUnasked } from "./integrity.ts";
import { pauseSigned } from "./terms.ts";
import { phrase } from "./phrases.ts";
import { codexDoes, plainCode } from "./codexcode.ts";

/** The looks at a page that change nothing on it: Claude in Chrome's page tools, and the actions of its computer tool. */
const LOOKS: readonly string[] = ["read_page", "get_page_text", "find", "read_console_messages", "read_network_requests"];
const LOOK_ACTIONS: readonly string[] = ["screenshot", "zoom", "wait"];
/** Of a browser driven by code (Codex): what acts on a page, or asks the archive for more than the page shown. */
const ACTS = /\.\s*(?:click|double_click|dblclick|tap|press|keypress|pressKey|pressSequentially|type|typeText|fill|clear|paste|setValue|performSecondaryAction|check|uncheck|setChecked|hover|move|drag\w*|selectOption|setInputFiles|dispatchEvent|submit|requestSubmit|downloadMedia|route|scroll\w*|wheel|reload|goBack|goForward|back|forward)\s*(?:\(|\.\s*(?:call|apply|bind)\s*\()|\b(?:cdp|capabilities|newCDPSession)\b|\bfetch\s*\(|XMLHttpRequest|WebSocket|\bimport\s*\(/u;
const RUNS = /\bevaluate\w*\s*\(/u;

/** …of those, what a consent to a person's whole work there never covers either: a request, a file, an answer changed. */
const REQUESTS = /\.\s*(?:setInputFiles|route|downloadMedia)\s*(?:\(|\.\s*(?:call|apply|bind)\s*\()|\b(?:cdp|capabilities|newCDPSession)\b|\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|\bimport\s*\(/u;
/** What a computer tool does without leading on from the page shown: a look, a scroll, the mouse over it, letters written. */
const STILL_ACTIONS: readonly string[] = [...LOOK_ACTIONS, "scroll", "scroll_to", "hover", "type"];

/** Whether a page tool's call only looks at the page shown. */
export const isLook = (o: { name: string; action?: string; code?: string }): boolean => o.code === undefined && (LOOKS.includes(o.name) || (o.name === "computer" && !!o.action && LOOK_ACTIONS.includes(o.action)));

/** Whether a page tool's call may lead on from the page shown (a click, a key, a choice in a form, a line sent): a step at a person's pace. */
export function isStep(o: { name: string; action?: string; sends?: boolean; code?: string }): boolean {
  // (code that goes on from a page, of itself or by an address strom cannot read: core/codexcode.ts)
  if (o.code !== undefined) return codexDoes(o.code).leads;
  return o.name === "form_input" || (o.name === "computer" && (!!o.sends || !o.action || !STILL_ACTIONS.includes(o.action)));
}

/** A script without its mark, its line breaks and what quoting adds (Codex gives it as a string), its leading await. */
const bare = (script: string): string =>
  script
    .replace(/\/\*\s*strom-save[^*]*\*\//u, "")
    .replace(/\\[nrt]/gu, "")
    .replace(/[\s\\]+/gu, "")
    .replace(/^(?:return)?(?:await)?/u, "")
    .replace(/;+$/u, "");

/** The print of a script strom gave, whatever its line breaks (an agent writes them its way). */
export function scriptPrint(script: string): string {
  return crypto.createHash("sha256").update(bare(script)).digest("hex");
}

/** The prints of the scripts strom gave under the consent for a task's images still to come. */
function given(root: string, task: string | undefined): Set<string> {
  return new Set(loadSaves(root).filter((r) => r.consent && r.taken === undefined && (!task || r.task === task) && typeof r.script === "string").map((r) => r.script!));
}

/**
 * The prints of every script strom gave for the agent's browser and still waits for: the images of its tasks, at any
 * archive (strom media save), and a connector's plans through the browser (strom fetch).
 */
function everGiven(root: string): Set<string> {
  const saves = loadSaves(root).filter((r) => r.taken === undefined);
  return new Set([...saves, ...loadPlans(root)].map((r) => r.script).filter((s): s is string => typeof s === "string"));
}

/** Code around strom's script (Codex): what is left of it without a script strom gave; undefined: none of them in it. */
function around(code: string, prints: Set<string>): string | undefined {
  const at = code.search(/\(\s*async\s*\(\s*\)\s*=>\s*\{(?:\s|\\[nrt])*const\s/u);
  if (at < 0) return undefined;
  for (const m of code.slice(at).matchAll(/\}\s*\)\s*\(\s*\)/gu)) {
    const end = at + m.index + m[0].length;
    if (prints.has(scriptPrint(code.slice(at, end)))) return code.slice(0, at) + code.slice(end);
  }
  return undefined;
}

/**
 * Code without the script strom gave (the same text, line breaks aside; one changed by a character stays): the
 * addresses in that one are of the page it runs on, or of images strom itself paces — never pages the code opens.
 */
export function withoutGiven(root: string, code: string): string {
  try {
    return around(code, everGiven(root)) ?? code;
  } catch {
    return code;
  }
}

/**
 * Why a page tool of the agent's browser does not run at such an archive — undefined: a look, or strom's own save.
 * `script`: the JavaScript tool's text; `code`: a call of a browser driven by code (Codex), its page's address in it or not.
 */
export function signedToolRefused(root: string, o: { name: string; action?: string; script?: string; code?: string; task?: string; title: string; /** The consent covers a person's whole work there for the task (core/signed.ts coversWork). */ work?: boolean; /** The code opens a page itself. */ opens?: boolean }): string | undefined {
  if (o.work) return workRefused(root, o);
  const only = `strom: ${o.title} — there your browser only opens the page of an image this task needs and saves it as strom media save prints it`;
  const how = `the next image: strom media save ${o.task ?? "T…"} --image <n> --at <its page>, then navigate to that page. What a person must do there (a login, a check, a button): tell the user`;
  if (o.code !== undefined) {
    const rest = around(o.code, given(root, o.task));
    const left = plainCode(rest === undefined ? o.code : rest.replace(RUNS, ""));
    if (!RUNS.test(left) && !ACTS.test(left)) return undefined;
    return `${only}: no click, no request and no script of your own (strom's script exactly as given). ${how}.`;
  }
  if (LOOKS.includes(o.name)) return undefined;
  if (o.name === "computer") return o.action && LOOK_ACTIONS.includes(o.action) ? undefined : `${only}: no click, key or scroll there (a viewer pages by them) — a screenshot is fine. ${how}.`;
  if (o.name === "javascript_tool") return o.script && given(root, o.task).has(scriptPrint(o.script)) ? undefined : `${only}: no script of your own — the call or the script strom media save printed, exactly as it is, once. ${how}.`;
  return `${only}: not ${o.name}. ${how}.`;
}

/** The same where the consent covers a person's whole work there: a click, a key, a form are the task's — no script, no request. */
function workRefused(root: string, o: { name: string; script?: string; code?: string; task?: string; title: string; opens?: boolean }): string | undefined {
  const only = `strom: ${o.title} — there your browser works as a person would for this task (search, open a page or a sheet, save the image it shows)`;
  const how = `an image: strom media save ${o.task ?? "T…"} --image <n> --at <its page>, then what it prints`;
  if (o.code !== undefined) {
    // (the one evaluate that runs strom's script goes with it)
    const saved = around(o.code, given(root, o.task));
    const rest = plainCode(saved === undefined ? o.code : saved.replace(RUNS, ""));
    if (RUNS.test(rest) || REQUESTS.test(rest)) return `${only}: no request and no script of your own on the page (strom's script exactly as given). ${how}.`;
    const { steps, opens, loop } = codexDoes(rest);
    if (steps + Math.max(opens, o.opens ? 1 : 0) > 1 || loop) return `${only}: one page opened, click, key or choice a call, never in a loop — the next in a call of its own (a person's pace).`;
    return undefined;
  }
  if (LOOKS.includes(o.name) || o.name === "computer" || o.name === "form_input") return undefined;
  if (o.name === "javascript_tool") return o.script && given(root, o.task).has(scriptPrint(o.script)) ? undefined : `${only}: no script of your own — read the page (read_page, get_page_text, a screenshot) and click; ${how}, exactly as it is, once.`;
  return `${only}: not ${o.name}.`;
}

/** A save given under a consent that holds no more, its image not saved yet: the person's to save by hand. */
export function consentOver(tree: Tree, r: SaveRecord): boolean {
  if (!r.consent || r.taken !== undefined || r.answer?.saved) return false;
  const a = levelAt(tree, r.url, new Settings(tree.env, {}).shared()?.value);
  return !a || !signedImages(a);
}

/**
 * The tasks whose images the agent's browser was to save under a consent that holds no more: they wait for the images
 * saved by hand, said so in the research language, the agent's saves of them gone (one saved already is still taken).
 * Under the tree's lock, committed. Nothing where nothing can be written unasked now: the next session's start does it.
 */
export function settleConsentSaves(tree: Tree): string[] {
  if (isArchive(tree) || tree.dryRun || !tree.key) return [];
  if (!allSaves(tree.root).some((r) => consentOver(tree, r))) return [];
  let back: string[] = [];
  tree.atomically(() => {
    if (!writableUnasked(tree)) return;
    back = consentSavesByHand(tree);
    if (back.length) tree.commit(`Tasks wait for images saved by hand (${back.join(", ")})`);
  });
  return back;
}

/** The writes of settleConsentSaves alone, for a command at work (its lock, its commit). */
export function consentSavesByHand(tree: Tree): string[] {
  const back: string[] = [];
  const saves = allSaves(tree.root);
  const over = saves.filter((r) => consentOver(tree, r));
  if (!over.length || tree.dryRun) return back;
  for (const id of new Set(over.map((r) => r.task))) {
    const t = tree.get<Task>(id);
    const mine = over.filter((r) => r.task === id && r.recordset === t?.awaits?.recordset);
    if (t?.state !== "waiting" || !t.awaits || !mine.length) continue;
    const b = tree.get<RecordSet>(t.awaits.recordset);
    const waitingOn = phrase(tree.lang, "browser.wait.hand", { images: t.awaits.images, book: b ? `${b.id} ${b.title}` : t.awaits.recordset, url: b?.url ?? mine[0]!.url });
    tree.put({ ...t, waitingOn, updated: now() } as Task, { op: "task.wait", targets: [id], summary: `${id} wait: images ${t.awaits.images} of ${t.awaits.recordset} saved by hand` });
    back.push(id);
  }
  storeSaves(tree.root, saves.filter((r) => !over.includes(r)));
  return back;
}

/**
 * The archive refused the agent's browser (401, 403, a page that says no): the consent to its images stops at once, its
 * tasks wait for the images saved by hand. False: the archive has none — nothing done, the refusal goes as anywhere.
 */
export function refusedUnderConsent(tree: Tree, env: Env, host: string, answer: string): boolean {
  if (!pauseSigned(env, host, answer)) return false;
  try {
    settleConsentSaves(tree);
  } catch {
    // the tree busy now: its saves count no more all the same (consentOver), the next session's start writes it
  }
  return true;
}
