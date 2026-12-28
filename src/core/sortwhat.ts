// What a sort of the family's material looks for (spec 199, features material.sort.what and batch.what): `data` — a
// title, a date, a kind and links; `regions` — frames of the people and houses on photos. Nobody said: data alone, as
// every sort before them.

import { UsageError } from "./errors.ts";

export const SORT_WHAT = ["data", "regions"] as const;
export type SortWhat = (typeof SORT_WHAT)[number];

/** As kept or given out: one order, each once; none said (or nothing known of it): data alone. */
export function whatOf(what: unknown): SortWhat[] {
  const out = Array.isArray(what) ? SORT_WHAT.filter((w) => what.includes(w)) : [];
  return out.length ? out : ["data"];
}

/** Whether frames of people and houses are looked for. */
export const withRegions = (what: unknown): boolean => whatOf(what).includes("regions");

/** What was asked (`what` of a request, --what split): undefined is data alone; anything else than SORT_WHAT refused. */
export function checkWhat(raw: unknown): SortWhat[] {
  if (raw === undefined) return ["data"];
  if (!Array.isArray(raw) || !raw.length || !raw.every((w) => (SORT_WHAT as readonly unknown[]).includes(w)))
    throw new UsageError(`what: one or both of ${SORT_WHAT.join(", ")} (data: a title, a date, a kind, links; regions: frames of people and houses on photos)`, { code: "material.body", params: { field: "what" }, hint: "strom help material sort" });
  return whatOf(raw);
}
