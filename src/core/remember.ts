// A research strom works on is one it knows (K074): its folder outside the trees' folder (or the trees' folder itself)
// remembered among the family trees (extraTrees) when its bridge or its menu starts there — so a link of the Strom app
// that names it finds it. Nothing else is chosen for the person: the tree worked on (currentTree) stays as it is.

import fs from "node:fs";
import path from "node:path";
import type { Settings } from "./config.ts";
import { isTreeDir, knownTreesIn } from "./tree.ts";

/** A folder as the system has it (its real path: a link followed, Windows' letters as on disk), else as given. */
function real(dir: string): string {
  try {
    return fs.realpathSync.native(dir);
  } catch {
    return path.resolve(dir);
  }
}

/** Is the research at `root` among the family trees strom knows (the trees' folder's, those remembered)? */
export function treeKnown(settings: Settings, root: string): boolean {
  const here = real(root);
  return knownTreesIn(settings.trees()?.value, settings.config.extraTrees ?? []).some((k) => real(k.root) === here);
}

/**
 * The research at `root` remembered among the family trees when strom does not know it yet; true when it was. Only
 * with strom set up here (a folder of its own); settings that cannot be written leave it as it was.
 */
export function rememberTree(settings: Settings, root: string): boolean {
  if (!settings.home() || !isTreeDir(root) || treeKnown(settings, root)) return false;
  try {
    settings.addExtraTree(path.resolve(root));
    return true;
  } catch {
    return false;
  }
}
