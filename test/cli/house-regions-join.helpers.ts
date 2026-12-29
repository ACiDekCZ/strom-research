// Municipalities of one region under more keys, each with its list and task, as an older strom left them (spec 209 K4.4).
// Made-up data only.

import { Tree } from "../../src/core/tree.ts";
import { raiseHouseTasks } from "../../src/core/houseauto.ts";
import { EMPTY } from "../../src/core/houses.ts";
import type { House, HouseRegion, HouseRegionSource, Task } from "../../src/core/model.ts";
import { create, update } from "../../src/core/records.ts";
import type { World } from "../helpers.ts";

export const AGENT = { env: { CLAUDECODE: "1" } };
export const USER = { tty: true };
export const open = (w: World) => Tree.open(w.cwd, w.env);
export const TOWNS = ["Lhota", "Dolní Lhota", "Horní Lhota"];

/** Municipalities of the states given, each with a house; the houses are off, so nothing is raised yet. */
export async function towns(w: World, states: string[]) {
  await w.withTree("Lhotákovi");
  for (const [i, state] of states.entries()) {
    const id = (await w.ok(["place", "add", TOWNS[i]!, "--kind", "village", "--json"])).json.place.id as string;
    await w.ok(["place", "identify", id, "--lat", String(40 + i / 10), "--lon", "-3.7", "--jurisdiction", `state:${state}`, "--jurisdiction", "state:Polska", "--why", "podle matriky"], AGENT);
    await w.ok(["house", "add", id, "5"], USER);
  }
  const person = async (name: string) => (await w.ok(["person", "add", name, "--json"])).json.person.id as string;
  const [p1, p2, p3] = [await person("Kapradin /Lhoták/"), await person("Mlhoslav /Lhoták/"), await person("Ozubec /Lhoták/")];
  await w.ok(["family", "add", "--partner", p2!, "--child", p1!]);
  await w.ok(["family", "add", "--partner", p3!, "--child", p2!]);
  await w.ok(["config", "set", "main.person", p1!, "--for-tree"]);
  for (const at of TOWNS.slice(0, states.length)) for (const [who, date] of [[p2!, "1870"], [p3!, "1840"]] as const) await w.ok(["event", "add", who, "RESI", "--date", date, "--place", at, "--house", "5"]);
}
export const src = (id: string, o: Partial<HouseRegionSource>): HouseRegionSource => ({ id, origin: "research", at: "2026-11-01", ...o });
export const list = (key: string, name: string, o: Partial<HouseRegion> = {}): HouseRegion => ({ id: "g1", origin: "research", at: "2026-11-01", key, name, country: "PL", sources: [], ...o });
/** The lists of an older strom, each kept at its own municipality. */
export const lists = (w: World, of: Record<string, HouseRegion[]>) => {
  const t = open(w);
  t.withTreeLock(() => {
    for (const [place, regions] of Object.entries(of)) {
      const had = t.list<House>("house").find((h) => h.town && h.place === place);
      if (had) update<House>(t, had.id, "house", (h) => ({ ...h, regions }), { op: "house.region", summary: "x" });
      else create<House>(t, "house", { ...EMPTY(), place, house: "", town: true, regions } as never, (id) => `+${id}`);
    }
  });
};
export const seeded = (w: World, tasks: (Partial<Task> & { key: string })[]) => {
  const t = open(w);
  t.withTreeLock(() => {
    for (const { key, ...o } of tasks) create<Task>(t, "task", { level: "enrich", priority: 1, subject: [], state: "open", what: `Prameny: ${key}`, where: ["web"], why: "x", doneWhen: "x", origin: `house-region:${key}`, ...o } as never, (id) => `+${id}`);
  });
};
export const regionTasks = (w: World) => open(w).list<Task>("task").filter((t) => !t.retracted && t.origin.startsWith("house-region:"));
export const tasks = (w: World) => regionTasks(w).map((t) => `${t.origin.slice("house-region:".length)} ${t.state}`).sort();
export const raise = (w: World) => raiseHouseTasks(open(w));
/** The houses switched on: the first raise, as the update of strom meets it. */
export const on = (w: World) => w.ok(["config", "set", "houses", "on", "--for-tree"], USER);
/** What a raise writes: nothing, told by the records themselves. */
export const records = (w: World) => JSON.stringify([...open(w).list<House>("house"), ...open(w).list<Task>("task")]);
