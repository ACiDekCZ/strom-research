// Who decides the result of a task handed over (spec 201 U19): the person, or — where they said so before — the agent
// that looked at it (core/resultreview.ts), whose sure answers strom writes itself (commands/resultauto.ts). Said apart
// for a result of the person's own computer and for one of somebody else; the person decides both unless they chose
// otherwise in their own terminal or in the Strom app on this computer.
//
// Where it is kept: strom's settings of this computer only (config.json: handoverDecide for every research,
// handoverDecides for one by its folder), as the second reader's (core/secondreader.ts). Never in the research: its
// strom.json is written by an agent's sandbox too and goes with a pack to another computer, where nobody chose it.
// Anything but the very word "agent" is the person.

import type { Settings, UserConfig } from "./config.ts";
import { folderKey } from "./secondreader.ts";
import path from "node:path";

/** Whose result it is: of the person's own computer, or of somebody else (the hand-over kept in this research says, never the file). */
export const DECIDE_SOURCES = ["own", "other"] as const;
export type DecideSource = (typeof DECIDE_SOURCES)[number];
export const DECIDES = ["human", "agent"] as const;
export type Decides = (typeof DECIDES)[number];
export type HandoverDecides = Record<DecideSource, Decides>;

const KEY = "handover.decide.";
export const decideKey = (source: DecideSource): string => `${KEY}${source}`;
/** The source a setting is of; undefined: another setting. */
export const decideSource = (key: string): DecideSource | undefined => DECIDE_SOURCES.find((s) => decideKey(s) === key);

const said = (v: unknown, source: DecideSource): Decides | undefined => ((x) => (x === undefined ? undefined : x === "agent" ? "agent" : "human"))((v as Record<string, unknown> | undefined)?.[source]);

/** Who decides a result of `source` in the research at `root` (none: in any on this computer), and where that is said. */
export function decidesOf(config: UserConfig, source: DecideSource, root?: string): { value: Decides; source: "tree" | "config" | "default" } {
  const key = root === undefined ? undefined : folderKey(config.handoverDecides, root);
  const own = key === undefined ? undefined : said(config.handoverDecides![key], source);
  if (own) return { value: own, source: "tree" };
  const all = said(config.handoverDecide, source);
  return all ? { value: all, source: "config" } : { value: "human", source: "default" };
}

export const handoverDecides = (settings: Settings, root: string): HandoverDecides => ({ own: decidesOf(settings.config, "own", root).value, other: decidesOf(settings.config, "other", root).value });

/** The settings with one value said or taken away (undefined): of every research here, or of the one at `root`. Nothing is saved. */
export function withDecide(config: UserConfig, source: DecideSource, value: Decides | undefined, root?: string): UserConfig {
  const put = (v: Partial<HandoverDecides> | undefined): Partial<HandoverDecides> | undefined => {
    const { [source]: _was, ...rest } = v ?? {};
    const next = value === undefined ? rest : { ...rest, [source]: value };
    return Object.keys(next).length ? next : undefined;
  };
  const next: UserConfig = { ...config };
  if (root === undefined) {
    const v = put(config.handoverDecide);
    if (v) next.handoverDecide = v;
    else delete next.handoverDecide;
    return next;
  }
  const all = { ...config.handoverDecides };
  const had = folderKey(config.handoverDecides, root);
  const v = put(had === undefined ? undefined : all[had]);
  if (had !== undefined) delete all[had];
  if (v) all[path.resolve(root)] = v;
  if (Object.keys(all).length) next.handoverDecides = all;
  else delete next.handoverDecides;
  return next;
}

/** Keep it on this computer. */
export function keepDecide(settings: Settings, source: DecideSource, value: Decides | undefined, root?: string): void {
  const next = withDecide(settings.config, source, value, root);
  for (const k of ["handoverDecide", "handoverDecides"] as const)
    if (next[k]) Object.assign(settings.config, { [k]: next[k] });
    else delete settings.config[k];
  settings.save();
}

/**
 * Whether a change lets the agent decide where the person does now: the person's alone. Of every research here also one
 * whose own value was taken away.
 */
export const letsAgent = (config: UserConfig, source: DecideSource, value: Decides | undefined, root?: string): boolean =>
  decidesOf(config, source, root).value !== "agent" && decidesOf(withDecide(config, source, value, root), source, root).value === "agent";
