// Two facts of one number (K079): a strom before 1.46 could give a fact the number of one there already. Whatever names a
// fact by its number refuses such a one, both said, with the way to set it right (strom fixes: factnumberfix.ts).

import { UsageError } from "./errors.ts";
import type { Family, Person } from "./model.ts";
import type { Tree } from "./tree.ts";

/**
 * Two facts share the number (an older strom gave it twice: K079): never the first one taken for it — both said, with
 * the way to set it right.
 */
export function sharedNumber(tree: Tree, id: string, owners: string[]): UsageError {
  const facts = [...new Set(owners)].flatMap((o) =>
    (tree.get<Person | Family>(o)?.events ?? []).filter((e) => e.id === id).map((e) => ({ owner: o, said: `${o} ${e.kind}${e.date ? ` ${e.date}` : ""}${e.retracted ? " (retracted)" : ""}` })),
  );
  return new UsageError(`${id} is the number of ${facts.length} facts: ${facts.map((f) => f.said).join(" and ")} — nothing done`, {
    hint: "strom fixes show fact-numbers   (the user sets it right: strom fixes run fact-numbers gives one of them a new number)",
    code: "event.shared-number",
    params: { event: id, facts: facts.map((f) => f.said).join(", "), first: facts[0]?.owner ?? "", second: facts[1]?.owner ?? "" },
  });
}

/** Refused (sharedNumber) where two facts have the number; else nothing. */
export function refuseShared(tree: Tree, eventId: string | undefined): void {
  const owners = eventId ? tree.factOwners(eventId.toUpperCase()) : [];
  if (owners.length > 1) throw sharedNumber(tree, eventId!.toUpperCase(), owners);
}

/** Whether an error says two facts share the number (sharedNumber): told as it is, never as a fact that is not there. */
export const isSharedNumber = (e: unknown): boolean => e instanceof UsageError && e.code === "event.shared-number";
