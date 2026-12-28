// What a run of the agent may work with (spec 181, the app's ZADANI_VYZKUM_volba-agenta.md): every agent strom knows —
// the research's first — with the models the research offers for it, the efforts it takes, what it would work with by
// default, and why it cannot run here now (not on this computer, its desktop app alone, not signed in, its plan's limit
// a run here met); what a run works with when nothing is chosen (exactly what strom run does in this tree), and whether
// the tree has its own agent, model and effort. A choice for one run holds for that run alone: strom never keeps it in
// the settings, and never picks a cheaper model by itself. Read only.

import type { Tree } from "./tree.ts";
import { readStored, type Settings } from "./config.ts";
import type { Env } from "./paths.ts";
import { AGENTS } from "./which.ts";
import { agentsHere, type AgentHere } from "./apps.ts";
import { claudeLoginSeen } from "./claudedir.ts";
import { limitMark } from "./machine.ts";
import { loadAliases } from "./modelkey.ts";
import { aliasNow, BUILTIN_MODELS, codexCatalogNewer, modelTitle } from "../agents/models.ts";
import { EFFORTS, offeredEfforts, RECOMMENDED_EFFORT } from "../agents/effort.ts";
import { PROFILES } from "../agents/profiles.ts";
import { modelName, offeredModels, type ChoiceAgent } from "./readchoice.ts";
import { ofOne } from "./remembered.ts";

/** What a run works with ("": the agent's own model or effort, as its own settings say). */
export interface RunWith {
  agent: string;
  model: string;
  effort: string;
}

/** /status.work.choices (feature run.choose). */
export interface RunChoices {
  agents: ChoiceAgent[];
  /** What a run works with when nothing is chosen: strom run in this tree. */
  default: RunWith;
  /** Whether the tree has its own value (--for-tree) of the agent, and of the default agent's model and effort. */
  own: { agent: boolean; model: boolean; effort: boolean };
}

/** Why an agent cannot run here now. */
export type RunWhy = "missing" | "cli" | "auth" | "limit";

export { EFFORT_ID, MODEL_ID } from "./links.ts";

/** How long what is on this computer is kept (a /status every few seconds looks it up once in a while). */
const HERE_MS = 30_000;
let seenHere: { key: string; at: number; here: AgentHere[] } | undefined;
ofOne(() => (seenHere = undefined));

function here(env: Env): AgentHere[] {
  const key = [env.PATH, env.Path, env.HOME, env.USERPROFILE, env.LOCALAPPDATA, env.APPDATA].join("\u0000");
  if (seenHere && seenHere.key === key && Date.now() - seenHere.at < HERE_MS) return seenHere.here;
  const found = agentsHere(env);
  seenHere = { key, at: Date.now(), here: found };
  return found;
}

/** Forget what was found on this computer (a test that installs an agent). */
export function forgetAgentsHere(): void {
  seenHere = undefined;
}

/** Why an agent cannot run here now; none: it can. */
export function runHeld(id: string, settings: Settings, env: Env, found: AgentHere[] = here(env)): { why: RunWhy; resets?: string } | undefined {
  const at = found.find((a) => a.id === id);
  if (!at) return { why: "missing" };
  if (!at.cli) return { why: "cli" };
  // signed out, as strom last found Claude Code (doctor, a run, a reader): another agent's login strom does not know
  if (id === "claude" && claudeLoginSeen(env)?.loggedIn === false) return { why: "auth" };
  // the plan's limit another run of this computer met: no session of it begins before it resets
  const mark = limitMark(settings.shared()?.value, id, env);
  if (mark) return { why: "limit", resets: mark.until };
  return undefined;
}

/**
 * What a run of an agent works with when only the agent is chosen: the research's own agent exactly as its settings say
 * (its own model and effort where the person set none); another one never with its own default (it may be a fast one) —
 * the person's model for it, else strom's strongest, and the effort strom recommends where the person set none.
 */
export function runDefaultOf(tree: Tree, settings: Settings, id: string, research: string): { model: string; effort: string } {
  const lead = settings.models(id, tree.config).lead;
  const model = lead ?? (id === research ? "" : (BUILTIN_MODELS[id]?.[0]?.id ?? ""));
  const said = EFFORTS[id] ? settings.effort(id, tree.config)?.value : undefined;
  const effort = said ?? (id !== research && offeredEfforts(id).includes(RECOMMENDED_EFFORT) ? RECOMMENDED_EFFORT : "");
  return { model, effort };
}

/** What a run works with when nothing is chosen: the research's agent, its model.lead and model.effort for this tree. */
export function runDefault(tree: Tree, settings: Settings): RunWith {
  const agent = settings.agent(tree.config).value;
  return { agent, ...runDefaultOf(tree, settings, agent, agent) };
}

/** Every agent strom knows, the research's first, with what each may run with here (/status.work.choices). */
export function runChoices(tree: Tree, settings: Settings, env: Env): RunChoices {
  const research = settings.agent(tree.config).value;
  const found = here(env);
  const aliases = loadAliases(tree.root);
  const known: string[] = AGENTS.map((a) => a.id);
  const ids = [...(PROFILES[research] ? [research] : []), ...known.filter((a) => a !== research)];
  const agents = ids.map((id): ChoiceAgent => {
    const set = settings.models(id, tree.config);
    const { model, effort } = runDefaultOf(tree, settings, id, research);
    const offered = offeredModels(id, env);
    // Codex's kept catalog from a newer Codex than this one: its models offered with a note, never left out
    const newer = id === "codex" && offered.some((m) => m.kept) ? codexCatalogNewer(env) : undefined;
    // the model it would work with first, the person's own, then those the settings offer for it, and the agent's own ("")
    const models = [...new Set([...(model ? [model] : []), ...(set.lead ? [set.lead] : []), ...offered.map((m) => m.id), ""])].map((m) => {
      const now = aliasNow(id, m || undefined, aliases);
      return { id: m, name: m === "" ? "" : modelName(id, m, offered), ...(newer && offered.some((o) => o.id === m && o.kept) ? { unsure: true as const } : {}), ...(now ? { now, nowName: modelTitle(id, now) } : {}) };
    });
    const efforts = EFFORTS[id] ? [...new Set([...(effort ? [effort] : []), ...offeredEfforts(id), ""])] : [];
    const h = runHeld(id, settings, env, found);
    return { id, name: PROFILES[id]?.name ?? id, ready: !h, ...(h ? { why: h.why, ...(h.resets ? { resets: h.resets } : {}) } : {}), models, ...(newer ? { catalogNewer: newer } : {}), efforts, default: { model, effort } };
  });
  const dflt = runDefault(tree, settings);
  return {
    agents,
    default: dflt,
    own: {
      agent: typeof tree.config.agent === "string" && !!tree.config.agent,
      model: readStored(tree.config, "model.lead", research) !== undefined,
      effort: readStored(tree.config, "model.effort", research) !== undefined,
    },
  };
}

/** A choice of what a run works with refused: its field (agent, model, effort), why, and the agent's reason (not ready). */
export interface RunChoiceRefusal {
  field: "agent" | "model" | "effort";
  why: string;
  agent?: string;
  /** The agent cannot run now: why (missing, cli, auth, limit) and when its limit resets. */
  held?: { why: string; resets?: string };
}

/**
 * The choice asked (each field left out: as by default — an agent chosen alone works with its own default model and
 * effort) checked against what is offered: what the run works with, and whether it differs from the default (chosen),
 * or why not. `ready`: refuse an agent that cannot run now (a run; the settings take a limit, which passes).
 */
export function checkRunChoice(choices: RunChoices, asked: { agent?: string | undefined; model?: string | undefined; effort?: string | undefined }, held: (why: string) => boolean = () => true): { with: RunWith; chosen: boolean } | { refused: RunChoiceRefusal } {
  const dflt = choices.default;
  const agent = choices.agents.find((a) => a.id === (asked.agent ?? dflt.agent));
  if (!agent) return { refused: { field: "agent", why: `no agent "${String(asked.agent).slice(0, 40)}" here` } };
  const same = agent.id === dflt.agent;
  const model = asked.model ?? (same ? dflt.model : agent.default.model);
  if (!agent.models.some((m) => m.id === model)) return { refused: { field: "model", agent: agent.id, why: `${agent.name} offers no model "${model.slice(0, 60)}" here` } };
  const effort = asked.effort ?? (same ? dflt.effort : agent.default.effort);
  if (effort !== "" && !agent.efforts.includes(effort)) return { refused: { field: "effort", agent: agent.id, why: `${agent.name} takes no effort "${effort.slice(0, 20)}"` } };
  if (!agent.ready && held(agent.why ?? "")) return { refused: { field: "agent", agent: agent.id, why: `${agent.name} cannot run here now (${agent.why})`, held: { why: agent.why ?? "", ...(agent.resets ? { resets: agent.resets } : {}) } } };
  const w = { agent: agent.id, model, effort };
  return { with: w, chosen: w.agent !== dflt.agent || w.model !== dflt.model || w.effort !== dflt.effort };
}

/** A model as a person reads it beside a run: the model an alias last ran on ("Opus 5.5"), else its name. */
export function runModelName(root: string, agent: string, model: string): string {
  const now = aliasNow(agent, model, loadAliases(root));
  return now ? modelTitle(agent, now) : modelName(agent, model, BUILTIN_MODELS[agent] ?? []);
}
