// The second reader of the scans (spec 193): a reading made again blind goes to another agent or model than the first
// one — one that errs elsewhere. The person's choice alone, off by default: with it off every reader is started exactly
// as before.
//
// Where it is kept: strom's settings of this computer only (config.json: secondReader for every research, secondReaders
// by the research's folder). Nothing in a research's own folder is believed: an agent's sandbox writes there, and a
// reader starts outside every sandbox (1212). What is kept is checked again each time it is read: a known agent, a model
// that is no option of its command line, an effort the agent takes.
//
// Not able to read now (not here, its plan's limit, signed out): the first reader reads, as before, and it is said.

import path from "node:path";
import fs from "node:fs";
import type { SecondReaderValue, Settings } from "./config.ts";
import type { Tree } from "./tree.ts";
import type { Env } from "./paths.ts";
import { AGENTS, findAgent } from "./which.ts";
import { hasDesktopApp } from "./apps.ts";
import { claudeLoginSeen } from "./claudedir.ts";
import { readersSandbox } from "./sandbox.ts";
import { metricsDir } from "./metrics.ts";
import { readJournal } from "./readstats.ts";
import { modelName, offeredModels, readChoices, readerDefault, type ChoiceAgent } from "./readchoice.ts";
import { BUILTIN_MODELS } from "../agents/models.ts";
import { ui } from "../cli/ui.ts";
import { EFFORTS, hasEffort, offeredEfforts, RECOMMENDED_EFFORT } from "../agents/effort.ts";

export const SECOND_MODES = ["off", "smart", "always"] as const;
export type SecondMode = (typeof SECOND_MODES)[number];
export const SECOND_VERIFY = ["mode", "always"] as const;
export type SecondVerify = (typeof SECOND_VERIFY)[number];

/** Who reads: the agent, its model and effort ("": the agent's own). */
export interface ReaderChoice {
  agent: string;
  model: string;
  effort: string;
}

/** The second reader as it holds for a research: from the computer's value, or the research's own on this computer. */
export interface SecondReader {
  mode: SecondMode;
  verify: SecondVerify;
  reader?: ReaderChoice;
  from: "computer" | "tree";
}

/** Why the second reader cannot read now; model: its service refused the model (known once it was started with it). */
export type SecondHeldWhy = "limit" | "auth" | "missing" | "cli" | "sandbox" | "model";
export interface SecondHeld {
  why: SecondHeldWhy;
  /** why limit: when the agent says it resets. */
  resets?: string;
}

/** A model as it may go on an agent's command line: one word, never an option of it. */
const MODEL = /^(?!-)[^\s"'`$\\]{1,120}$/u;
/** An agent out of its limit that does not say until when is tried again after this; one signed out sooner. */
const LIMIT_MS = 3600_000;
const AUTH_MS = 15 * 60_000;
/** A reset said further ahead than this is no plan's limit (the longest are a week): not believed. */
const RESETS_MAX_MS = 8 * 86_400_000;

/** A reader chosen, checked: a known agent, a model that is no option, an effort it takes; else none. */
export function readerChoice(v: { agent?: unknown; model?: unknown; effort?: unknown } | undefined): ReaderChoice | undefined {
  if (!v || typeof v.agent !== "string" || !AGENTS.some((a) => a.id === v.agent)) return undefined;
  const model = v.model ?? "";
  const effort = v.effort ?? "";
  if (typeof model !== "string" || (model !== "" && !MODEL.test(model))) return undefined;
  if (typeof effort !== "string" || (effort !== "" && !(hasEffort(v.agent) && EFFORTS[v.agent]!.includes(effort)))) return undefined;
  return { agent: v.agent, model, effort };
}

/** A value kept, checked; anything else is off (a reader that does not hold: never another in its place). */
function checked(v: SecondReaderValue | undefined, from: SecondReader["from"]): SecondReader | undefined {
  if (!v || typeof v !== "object") return undefined;
  const reader = readerChoice(v);
  const mode = SECOND_MODES.includes(v.mode) && reader ? v.mode : "off";
  return { mode, verify: v.verify === "always" ? "always" : "mode", ...(reader ? { reader } : {}), from };
}

const real = (p: string): string => {
  try {
    return fs.realpathSync.native(p);
  } catch {
    return path.resolve(p);
  }
};

/** The research's own value among the kept ones: by its folder (as written, else the folder it really is). */
const keyFor = (settings: Settings, root: string): string | undefined => folderKey(settings.config.secondReaders, root);

/** The key of a research among what this computer keeps by folders. */
export function folderKey(all: Readonly<Record<string, unknown>> | undefined, root: string): string | undefined {
  if (!all || typeof all !== "object") return undefined;
  const key = path.resolve(root);
  if (Object.hasOwn(all, key)) return key;
  const at = real(root);
  return Object.keys(all).find((k) => real(k) === at);
}

/** The second reader that holds for the research at `root` (none: this computer's): the research's own here, else the computer's, else off. */
export function secondReader(settings: Settings, root?: string): SecondReader {
  const key = root === undefined ? undefined : keyFor(settings, root);
  return (key !== undefined ? checked(settings.config.secondReaders![key], "tree") : undefined) ?? checked(settings.config.secondReader, "computer") ?? { mode: "off", verify: "mode", from: "computer" };
}

/** What a change says of the second reader: what is left out stays. */
export interface SecondChange {
  mode?: SecondMode;
  verify?: SecondVerify;
  agent?: string;
  model?: string;
  effort?: string;
}

/**
 * What an agent reads with as the second reader when only the agent is named: the person's model for it on this computer
 * (never a research's own value: anyone writes its folder), else strom's strongest — never a fast one the agent has by
 * itself.
 */
export function secondDefault(settings: Settings, agent: string): ReaderChoice {
  const set = settings.models(agent);
  const said = hasEffort(agent) ? settings.effort(agent)?.value : undefined;
  return { agent, model: set.vision ?? BUILTIN_MODELS[agent]?.[0]?.id ?? "", effort: said ?? (offeredEfforts(agent).includes(RECOMMENDED_EFFORT) ? RECOMMENDED_EFFORT : "") };
}

/** The value after a change: another agent alone comes with its own model and effort (secondDefault). */
export function changeSecond(settings: Settings, now: SecondReader, c: SecondChange): SecondReader {
  const agent = c.agent ?? now.reader?.agent;
  const base = agent === undefined ? undefined : agent === now.reader?.agent ? now.reader : secondDefault(settings, agent);
  const reader = base ? { agent: base.agent, model: c.model ?? base.model, effort: c.effort ?? base.effort } : undefined;
  return { mode: c.mode ?? now.mode, verify: c.verify ?? now.verify, ...(reader ? { reader } : {}), from: now.from };
}

export const sameReader = (a: ReaderChoice | undefined, b: ReaderChoice | undefined): boolean => a?.agent === b?.agent && a?.model === b?.model && a?.effort === b?.effort;
export const sameSecond = (a: SecondReader, b: SecondReader): boolean => a.mode === b.mode && a.verify === b.verify && sameReader(a.reader, b.reader);

/**
 * Whether a change is anyone's: the second reader off, nothing else of it changed (it spends less). Turned on, another
 * reader, more read by it: the person's alone.
 */
export const onlyTurnsOff = (was: SecondReader, next: SecondReader): boolean => sameSecond(was, next) || (next.mode === "off" && next.verify === was.verify && sameReader(was.reader, next.reader));

const kept = (s: SecondReader): SecondReaderValue => ({ mode: s.mode, verify: s.verify, ...(s.reader ?? {}) });

/** Keep it: for every research on this computer (`clear`: the value of the research at that folder taken away), or for one research. */
export function keepSecond(settings: Settings, value: SecondReader, scope: { tree: string } | { clear?: string }): void {
  const cfg = settings.config;
  const root = "tree" in scope ? scope.tree : scope.clear;
  const had = root === undefined ? undefined : keyFor(settings, root);
  const all = { ...(cfg.secondReaders ?? {}) };
  if (had !== undefined) delete all[had];
  if ("tree" in scope) all[path.resolve(scope.tree)] = kept(value);
  else cfg.secondReader = kept(value);
  if (Object.keys(all).length) cfg.secondReaders = all;
  else delete cfg.secondReaders;
  settings.save();
}

/** What is kept by a research's folder (its second reader, who decides its results) after it moved, or was forgotten (to undefined): none left of a folder gone. */
export function repointKept(cfg: Settings["config"], to: (root: string) => string | undefined): void {
  for (const field of ["secondReaders", "handoverDecides"] as const) {
    if (!cfg[field]) continue;
    const all = Object.fromEntries(Object.entries(cfg[field]).flatMap(([k, v]) => ((at) => (at === undefined ? [] : [[at, v] as const]))(to(k))));
    if (Object.keys(all).length) Object.assign(cfg, { [field]: all });
    else delete cfg[field];
  }
}

/** The first reader of the scans of a research: its agent with exactly what its settings say. */
export function firstReader(tree: Tree, settings: Settings): ReaderChoice {
  const agent = settings.agent(tree.config).value;
  return { agent, ...readerDefault(tree, settings, agent, agent) };
}

/**
 * Why this agent's readers cannot read now, as far as it is known without starting any: not here (its desktop app
 * alone: cli), a sandbox no reader starts from, its limit used up (until it resets, else an hour) or signed out at its
 * last reader here — until another of its readers reads. Asked of a model too ("": the agent's own): its service refused
 * it at the last reader here with it, for as long as a limit that says no end — another model is not held.
 */
export function secondHeld(root: string, env: Env, { agent, model }: { agent: string; model?: string }, now = Date.now()): SecondHeld | undefined {
  if (readersSandbox(env)) return { why: "sandbox" };
  const known = AGENTS.find((a) => a.id === agent);
  if (!known || !findAgent(known.command, env)) return { why: known && hasDesktopApp(agent, env) ? "cli" : "missing" };
  const login = agent === "claude" ? claudeLoginSeen(env) : undefined;
  if (login && !login.loggedIn && Date.parse(login.at) + AUTH_MS > now) return { why: "auth" };
  let last: Record<string, unknown> | undefined;
  let withModel: Record<string, unknown> | undefined;
  for (const r of readJournal(path.join(metricsDir(root), "readers.jsonl")))
    if (r.agent === agent && typeof r.outcome === "string") {
      last = r;
      if (model !== undefined && (r.model ?? "") === model) withModel = r;
    }
  const when = (r: Record<string, unknown> | undefined) => (typeof r?.at === "string" ? Date.parse(r.at) : NaN);
  const refused: SecondHeld | undefined = withModel?.modelRejected === true && when(withModel) + LIMIT_MS > now ? { why: "model" } : undefined;
  const at = when(last);
  if (!last || !Number.isFinite(at)) return refused;
  if (last.outcome === "auth" && at + AUTH_MS > now) return { why: "auth" };
  if (last.outcome !== "limit") return refused;
  const until = typeof last.resets === "string" ? Date.parse(last.resets) : NaN;
  if (Number.isFinite(until) && until <= at + RESETS_MAX_MS) return until > now ? { why: "limit", resets: new Date(until).toISOString() } : refused;
  return at + LIMIT_MS > now ? { why: "limit" } : refused;
}

/** A reader as a person reads it: "Codex · gpt-6-astra · medium" (a model or an effort of the agent's own: left out). */
export function readerSaid(r: ReaderChoice, env: Env): string {
  return [AGENTS.find((a) => a.id === r.agent)?.name ?? r.agent, r.model ? modelName(r.agent, r.model, offeredModels(r.agent, env)) : undefined, r.effort || undefined].filter(Boolean).join(" · ");
}

/** The mode and the reader as the person's settings say them: "always — Codex · gpt-6-astra · medium". */
export function secondState(lang: string, s: SecondReader, env: Env): string {
  return s.mode === "off" || !s.reader ? ui(lang, "ui.second.mode.off") : ui(lang, `ui.second.mode.${s.mode}`, { reader: readerSaid(s.reader, env) });
}

/** Why the second reader does not read now, in words (its limit with the time it ends, when known). */
export function heldSaid(lang: string, h: SecondHeld): string {
  if (h.why === "limit" && h.resets) return ui(lang, "ui.second.held.limit.until", { until: clockSaid(h.resets) });
  return ui(lang, `ui.second.held.${h.why}`);
}

/** A time to come as strom's lines say it: today its clock, else its day too. */
function clockSaid(iso: string): string {
  const t = Date.parse(iso);
  const d = new Date(t);
  const two = (n: number) => String(n).padStart(2, "0");
  const clock = `${two(d.getHours())}:${two(d.getMinutes())}`;
  return new Date().toDateString() === d.toDateString() ? clock : `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${clock}`;
}

/** What a change comes to: the value it is changed from, the one it makes, whether that holds already and whether it is anyone's. */
export interface SecondPlan {
  /** What holds here now. */
  here: SecondReader;
  next: SecondReader;
  /** As it is already: nothing to write. */
  asIs: boolean;
  /** It only turns off (less is read): anyone's. Else the person's alone. */
  free: boolean;
}

/** A change planned: for the research alone (`tree`), for every one with this research's own value taken away (`all`), or the computer's. */
export function planSecond(settings: Settings, root: string | undefined, c: SecondChange, scope: "tree" | "all" | "computer"): SecondPlan {
  const here = secondReader(settings, root);
  const computer = secondReader(settings);
  // the computer's value is changed from itself; for this tree, or for all with its own taken away, from what holds here
  // (all of it off: the computer's, whatever reader the research had of its own)
  const alone = c.mode === "off" && [c.agent, c.model, c.effort, c.verify].every((x) => x === undefined);
  const base = scope === "tree" || (scope === "all" && !alone) ? here : computer;
  const next: SecondReader = { ...changeSecond(settings, base, c), from: scope === "tree" ? "tree" : "computer" };
  return {
    here,
    next,
    asIs: scope === "tree" ? here.from === "tree" && sameSecond(here, next) : sameSecond(computer, next) && !(scope === "all" && here.from === "tree"),
    free: onlyTurnsOff(base, next) && (scope === "tree" || onlyTurnsOff(computer, next)),
  };
}

/** /status work.secondReader (feature settings.secondReader): what holds here, the first reader beside it, why the second cannot read now. */
export interface SecondStatus extends SecondReader {
  first: ReaderChoice;
  held?: SecondHeld;
  /** The readers to choose from, only when accepts.read.choices does not say them. */
  agents?: ChoiceAgent[];
}

export function secondStatus(tree: Tree, settings: Settings, env: Env, offered: boolean): SecondStatus {
  const s = secondReader(settings, tree.root);
  const held = s.reader && s.mode !== "off" ? secondHeld(tree.root, env, s.reader) : undefined;
  return { ...s, first: firstReader(tree, settings), ...(held ? { held } : {}), ...(offered ? {} : { agents: secondChoices(tree, settings, env) }) };
}

/** The readers the person may choose from: the same as a document's (accepts.read.choices), as each can read now. */
export function secondChoices(tree: Tree, settings: Settings, env: Env): ChoiceAgent[] {
  return readChoices(tree, settings, env, settings.agent(tree.config).value, (agent) => secondHeld(tree.root, env, { agent })).agents;
}
