// A result the agent decides at the terminal (spec 201 U19): what result-auto*.test.ts ask of it. Made-up names only.

import type { TestContext } from "node:test";
import { hasGit, type World } from "../helpers.ts";
import type { Person, Task } from "../../src/core/model.ts";
import { judged, type Judged, type Rule } from "./result-review.helpers.ts";

export const opts = { skip: !hasGit, timeout: 240_000 };
export const tty = { tty: true };
/** A change it is sure of, a person it is sure of, a new fact as the scan has it. */
export const SURE: Rule[] = [
  { has: '"kind":"change"', says: "choice: take\nreason: Zápis úmrtí říká 1911." },
  { has: '"kind":"same"', says: "choice: same\nreason: Shodné jméno a rok." },
  { has: '"kind":"conflict"', says: "choice: proposed\nreason: V křestním zápisu je mlynář." },
  { has: '"kind":"new"', says: "choice: take\nsource: 1\nscan: 12. 3. 1911\nmatch: yes\nreason: Na skenu stojí totéž." },
];
export const choose = async (w: World, source: "own" | "other", value = "agent") => w.ok(["config", "set", `handover.decide.${source}`, value, "--for-tree"], { ...tty, answers: ["a"] });
export const accept = async (x: Judged, ...more: string[]) => {
  const r = await x.w.run(["task", "accept", x.file, ...more, "--json"], tty);
  return { ...r, json: r.json as any };
};
export const person = (x: Judged, id: string): Person => x.tree().get<Person>(id)!;
export const katky = (x: Judged): Person[] => x.tree().list<Person>("person").filter((p) => !p.retracted && p.names.some((n) => n.given === "Kateřina"));
export const kinds = (p: Person): string[] => p.events.filter((e) => !e.retracted).map((e) => e.kind);
export const whys = (r: any): Record<string, number> => (r.held ?? []).reduce((all: Record<string, number>, h: any) => ({ ...all, [h.why]: (all[h.why] ?? 0) + 1 }), {});
export const results = (x: Judged) => x.tree().get<Task>("T0001")!.handovers!.at(-1)!.results ?? [];
export const head = (x: Judged): Promise<string> => x.w.ok(["history", "--json"]).then((r) => JSON.stringify(r.json));

export const made = async (t: TestContext, own: boolean, rules = SURE, chosen = true): Promise<Judged> => {
  const x = await judged(t, ["claude"], undefined, own);
  if (chosen) await choose(x.w, own ? "own" : "other");
  x.judge("reads", rules);
  return x;
};
