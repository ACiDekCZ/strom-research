// The parents the person gave a child themselves by moving it in the Strom app (B091): an agent proposes others, it never
// takes the child out of them.

import type { Conflict, Family } from "./model.ts";
import type { SyncInput } from "./sync.ts";
import type { Tree } from "./tree.ts";

/**
 * The family a child stands in by the person's own move of it (the Strom app: a send, or the question of its parents
 * decided for theirs): an agent never takes the child out of it, it proposes (B091).
 */
export function parentsHeld(tree: Tree, child: string, family: string): boolean {
  if (!tree.get<Family>(family)?.children?.some((c) => c.person === child)) return false;
  if (tree.list<Conflict>("conflict").some((x) => x.state === "resolved" && !x.retracted && x.taken === "user" && x.parents?.child === child && x.parents.to === family)) return true;
  return tree.list<SyncInput>("input").some((i) => !i.sync?.undone && !!i.sync?.applied.some((a) => a.do === "child.move" && a.id === family && typeof a.before === "string" && (JSON.parse(a.before) as { child?: string }).child === child));
}
